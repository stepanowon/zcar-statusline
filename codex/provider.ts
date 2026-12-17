import { execFile } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

import {
  type ColorPair,
  DEFAULT_COLORS,
  type Paint,
  paint,
  parseColors,
} from '../shared/colors'
import {
  type Facts,
  type ItemId,
  type Part,
  drawItem,
  parseShortstat,
  shortPath,
} from '../shared/items'
import { SUGGESTED, parseLines } from '../shared/layout'
import { TRACK_CELLS, WINDOW_MS, color, glow, shade } from '../shared/scanner'
import { type Usage, formatTokens, totalTokens } from '../shared/usage'

/** The parts read here of the snapshot Codex sends; any may be absent. */
type Window = {
  used_percent: number
  window_minutes: number | null
  resets_at: number | null
}
export type State = {
  account?: {
    rate_limits?: {
      limit_id: string
      primary_limit: Window | null
      secondary_limit: Window | null
    }[]
  }
  app?: { cli_version?: string }
  thread?: {
    id?: string
    agent?: { state?: string }
    model?: { display_name?: string; reasoning_level?: string }
    workspace?: { cwd?: string }
    usage?: {
      context?: {
        context_window_size?: number
        used_tokens?: number
        used_percentage?: number
      }
      total?: {
        cache_read_input_tokens: number
        cache_write_input_tokens: number
        other_input_tokens: number
        output_tokens: number
      }
      cost?: { total_cost_usd?: number }
    }
  }
}

type Props = Record<string, unknown>
export type Node = string | { type: string; props?: Props; children: Node[] }

const GIT_MS = 5000
/**
 * Codex reads once a second and offers no way to draw more often, so each step
 * is this many cells: few enough that the light overlaps where it just was.
 */
const CELLS_PER_SECOND = 4
/** The speed whose afterglow the light has: long enough to bridge a step. */
const GLOW = 20
/** Limits are told apart by their length, in minutes. */
const KINDS: Record<number, string> = { 300: 'five_hour', 10080: 'seven_day' }
/** What Codex does not report, or does not have. */
const UNSUPPORTED: ItemId[] = ['week-opus', 'week-sonnet', 'week-fable', 'turns']

const RED = '#f0443a'
const TONES = { success: 'green', warning: 'yellow', error: 'red' }

const text = (props: Props, ...children: Node[]): Node => ({
  type: 'text',
  props,
  children,
})

/** Reads the settings file's `items` and `colors`, as `/zcar` takes them. */
export function readConfig(json: string | undefined): {
  lines: ItemId[][]
  colors: ColorPair | undefined
  error?: string
} {
  const fallback = { lines: SUGGESTED, colors: DEFAULT_COLORS }
  if (json === undefined) return fallback

  let saved: { items?: unknown; colors?: unknown } | null
  try {
    saved = JSON.parse(json)
  } catch {
    return { ...fallback, error: 'zcar.json is not valid JSON' }
  }
  const { items, colors } = saved ?? {}
  const lines =
    items === undefined ? SUGGESTED : items === 'off' ? [] : parseLines(String(items))
  if ('error' in lines) return { ...fallback, error: lines.error.split('\n')[0]! }
  const missing = lines.flat().filter(id => UNSUPPORTED.includes(id))
  if (missing.length > 0) {
    return { ...fallback, error: `Not available in Codex: ${missing.join(', ')}` }
  }
  const pair =
    colors === undefined ? { colors: DEFAULT_COLORS } : parseColors(String(colors))
  if ('error' in pair) return { ...fallback, lines, error: pair.error.split('\n')[0]! }

  return { lines, colors: pair.colors }
}

/** Moves the light along the track at one speed for as long as tokens are used. */
export function createLight() {
  let last: number | undefined
  let distance = 0

  return (isActive: boolean, now: number): number[] => {
    if (!isActive) {
      last = undefined
      return Array<number>(TRACK_CELLS).fill(0)
    }
    if (last !== undefined) {
      distance += (CELLS_PER_SECOND * Math.min(2000, now - last)) / 1000
    }
    last = now

    return glow(distance, GLOW)
  }
}

/** A version 7 UUID, which thread ids are, opens with its time of creation. */
export function createdAt(id: string | undefined): number | undefined {
  const [, high, low] = /^([\da-f]{8})-([\da-f]{4})-7/i.exec(id ?? '') ?? []

  return high && low ? parseInt(high + low, 16) : undefined
}

export function readUsage(state: State): Usage | undefined {
  const total = state.thread?.usage?.total

  return (
    total && {
      input_tokens: total.other_input_tokens,
      cache_creation_input_tokens: total.cache_write_input_tokens,
      cache_read_input_tokens: total.cache_read_input_tokens,
      output_tokens: total.output_tokens,
    }
  )
}

function readLimits(state: State): Facts['limits'] {
  const all = state.account?.rate_limits ?? []
  // Single models may have limits of their own next to the account's.
  const own = all.find(one => one.limit_id === 'codex') ?? all[0]

  return [own?.primary_limit, own?.secondary_limit].flatMap(window => {
    const kind = KINDS[window?.window_minutes ?? 0]
    if (!window || !kind) return []

    return {
      kind,
      percentUsed: window.used_percent,
      resetsAt:
        window.resets_at === null
          ? undefined
          : new Date(window.resets_at * 1000).toISOString(),
    }
  })
}

/** An item, or one of the gauge's figures. */
function block(parts: Part[], painted: Paint | undefined, place: number): Node {
  const words = parts.flatMap(({ label, value, tone }, i): Node[] => [
    ...(i > 0 ? [' '] : []),
    ...(label ? [`${label} `] : []),
    text(
      {
        weight: painted ? 'bold' : 'normal',
        color: tone && (painted ? painted.tones[tone] : TONES[tone]),
      },
      value,
    ),
  ])
  if (!painted) {
    return text({ preserveWhitespace: true }, ...(place > 0 ? [' | '] : []), ...words)
  }

  return {
    type: 'row',
    props: { gap: 0, background: painted.back },
    children: [
      text({ color: painted.text, preserveWhitespace: true }, ' ', ...words, ' '),
    ],
  }
}

const line = (children: Node[]): Node => ({
  type: 'row',
  props: { gap: 0, rowGap: 0, wrap: 'wrap' },
  children,
})

export function render(
  facts: Facts,
  figures: { rate: number; isBusy: boolean; lit: number[]; costUsd?: number },
  { lines, colors, error }: ReturnType<typeof readConfig>,
): Node {
  const rows = lines
    .map(ids => ids.map(id => drawItem(id, facts)).filter(parts => parts !== undefined))
    .filter(row => row.length > 0)
  const { rate, isBusy, lit, costUsd } = figures
  const last: Part[][] = [
    [{ value: isBusy || rate > 0 ? `${formatTokens(rate)} tok/s`.padStart(12) : 'idle'.padStart(12) }],
    [{ label: 'total', value: `${formatTokens(totalTokens(facts.tokens))} tok` }],
    // Marked as an estimate: it is not the bill.
    ...(costUsd === undefined ? [] : [[{ value: `~$${costUsd.toFixed(2)}` }]]),
  ]
  const lamps = text(
    {},
    '[',
    // Told apart by shape too, for a terminal without color. Unlit lamps are
    // raised to a red that can be seen on black.
    ...lit.map(level => text({ color: color(Math.max(0.3, level)) }, shade(level))),
    ']',
  )

  return {
    type: 'col',
    props: { gap: 0 },
    children: [
      ...rows.map((row, at) =>
        line(row.map((parts, i) => block(parts, paint(colors, at, i), i))),
      ),
      line([
        lamps,
        ...last.map((parts, i) => block(parts, paint(colors, rows.length, i), i)),
      ]),
      ...(error ? [text({ color: RED }, `zcar: ${error}`)] : []),
    ],
  }
}

/** Counts each thread's recent tokens from how its totals grow between reads. */
export function createMeter() {
  const threads = new Map<string, { seen: number; samples: { at: number; tokens: number }[] }>()

  return (
    id: string,
    usage: Usage | undefined,
    now: number,
    isBusy: boolean,
  ): number => {
    // Cache reads are left out: each request reads the whole conversation again.
    const seen = usage && totalTokens({ ...usage, cache_read_input_tokens: 0 })
    const before = threads.get(id)
    if (seen === undefined) {
      // A new thread has no totals until its first response, which counts whole.
      if (isBusy && !before) threads.set(id, { seen: 0, samples: [] })
      return 0
    }
    if (!before) {
      // What was used before the first read says nothing about speed.
      threads.set(id, { seen, samples: [] })
      return 0
    }
    if (seen > before.seen) before.samples.push({ at: now, tokens: seen - before.seen })
    before.seen = seen
    before.samples = before.samples.filter(sample => now - sample.at < WINDOW_MS)

    return before.samples.reduce((sum, one) => sum + one.tokens, 0) / (WINDOW_MS / 1000)
  }
}

/** Git runs behind the reads, which show what it last said. */
function createGit() {
  const known = new Map<string, Pick<Facts, 'branch' | 'diff'> & { at: number }>()
  const run = (cwd: string, args: string[]) =>
    new Promise<string | undefined>(resolve => {
      execFile(
        'git',
        ['--no-optional-locks', ...args],
        { cwd, timeout: GIT_MS, windowsHide: true },
        (error, stdout) => resolve(error ? undefined : stdout.trim()),
      )
    })

  return (cwd: string, now: number): Pick<Facts, 'branch' | 'diff'> => {
    const last = known.get(cwd)
    if (!last || now - last.at >= GIT_MS) {
      known.set(cwd, { ...last, at: now })
      void (async () => {
        const [branch, shortstat] = await Promise.all([
          run(cwd, ['branch', '--show-current']).then(
            // A detached head has no branch.
            name => name || run(cwd, ['rev-parse', '--short', 'HEAD']),
          ),
          run(cwd, ['diff', '--no-ext-diff', '--shortstat', 'HEAD']),
        ])
        known.set(cwd, {
          at: now,
          branch,
          diff: shortstat === undefined ? undefined : parseShortstat(shortstat),
        })
      })()
    }

    return { branch: last?.branch, diff: last?.diff }
  }
}

function readConfigFile(): string | undefined {
  try {
    return readFileSync(
      join(process.env.CODEX_HOME || join(homedir(), '.codex'), 'zcar.json'),
      'utf8',
    )
  } catch {
    return undefined
  }
}

export function createProvider() {
  const measure = createMeter()
  const light = createLight()
  // Codex passes this on only when the server's `env_vars` names it.
  const isColorless = Boolean(process.env.NO_COLOR)
  const git = createGit()

  return (state: State): Node => {
    const now = Date.now()
    // Read every time, so that a change shows within a second.
    const config = readConfig(readConfigFile())
    if (isColorless) config.colors = undefined
    const { id = '', agent, model, workspace, usage } = state.thread ?? {}
    const cwd = workspace?.cwd
    const tokens = readUsage(state)
    const isBusy = agent?.state === 'working' || agent?.state === 'thinking'
    const wantsGit = config.lines.flat().some(one => one === 'branch' || one === 'diff')
    const rate = measure(id, tokens, now, isBusy)
    const { context_window_size: window, used_tokens, used_percentage } =
      usage?.context ?? {}

    return render(
      {
        now,
        model: model?.display_name,
        effort: model?.reasoning_level,
        context: window
          ? { tokens: used_tokens, window, percent: used_percentage }
          : undefined,
        limits: readLimits(state),
        ...(cwd && wantsGit ? git(cwd, now) : {}),
        cwd: cwd && shortPath(cwd, homedir()),
        tokens: tokens ?? {},
        startedAt: createdAt(id),
        version: state.app?.cli_version,
      },
      {
        rate,
        isBusy,
        lit: light(isBusy || rate > 0, now),
        costUsd: usage?.cost?.total_cost_usd,
      },
      config,
    )
  }
}
