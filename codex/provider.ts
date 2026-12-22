import { execFile } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

import {
  type ColorPair,
  DEFAULT_COLORS,
  type Paint,
  type Tones,
  paint,
  parseColors,
} from '../shared/colors'
import {
  ALERT_COLOR,
  type Figure,
  RATE_COLUMNS,
  SEPARATOR,
  drawFigures,
  drawLines,
  figureValue,
  placeLines,
  toneColor,
} from '../shared/display'
import { GIT_ENV, GIT_MS, type RunGit, readBranch, readDiff } from '../shared/git'
import {
  CLAUDE_ONLY_IDS,
  type Facts,
  type ItemId,
  type Part,
  drawState,
  isContextFull,
  shortPath,
} from '../shared/items'
import {
  DEFAULT_LIGHT,
  LIGHTS,
  type Light,
  SCENES,
  OWN_LINES,
  SUGGESTED,
  parseLines,
  readLight,
} from '../shared/layout'
import { createRate } from '../shared/rate'
import { TRACK_CELLS, color, glow, shade } from '../shared/scanner'
import { type Burning, burn } from '../shared/scene'
import { SIGN_COLUMNS, type Sign, drawSign, readSign } from '../shared/sign'
import { type Tint, tintFor } from '../shared/tint'
import { type Usage, freshTokens, totalTokens } from '../shared/usage'
import { countNodes, drawFire, drawRows } from './fire'

/** The parts read here of the snapshot Codex sends; any may be absent. */
type Window = {
  used_percent?: number | null
  window_minutes?: number | null
  resets_at?: number | null
}
export type State = {
  account?: {
    rate_limits?: {
      limit_id: string
      primary_limit?: Window | null
      secondary_limit?: Window | null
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

/** How often git is asked again. */
const GIT_EVERY_MS = 5000
/**
 * Codex reads once a second and offers no way to draw more often, so each step
 * is this many cells: few enough that the light overlaps where it just was.
 */
const CELLS_PER_SECOND = 4
/** The speed whose afterglow the light has: long enough to bridge a step. */
const GLOW = 20
/** Codex cuts a status line below its third row, however tall the window. */
const MAX_ROWS = 3
/** Codex refuses a larger tree. */
const MAX_NODES = 256
/** The longest step between two reads: one after a pause moves on no further. */
const MAX_STEP_MS = 2000
/** The time from one read to the next; none if the clock was set back. */
const stepFrom = (last: number, now: number) =>
  Math.min(MAX_STEP_MS, Math.max(0, now - last))
/** Limits are told apart by their length, in minutes. */
const KINDS: Record<number, string> = { 300: 'five_hour', 10080: 'seven_day' }
const TONES: Tones = { success: 'green', warning: 'yellow', error: 'red' }

const text = (props: Props, ...children: Node[]): Node => ({
  type: 'text',
  props,
  children,
})

export type Config = {
  lines: ItemId[][]
  colors: ColorPair | undefined
  light: Light
  /** The words on the sign, if the file has some. */
  sign?: Sign
  /** What could not be used, in place of which the suggested is. */
  error?: string
}

/** What is drawn without a settings file, or in place of a setting it cannot use. */
const SUGGESTED_CONFIG: Config = {
  lines: SUGGESTED,
  colors: DEFAULT_COLORS,
  light: DEFAULT_LIGHT,
}

/** Shown until the person writes a sign: how to. */
const SAMPLE_SIGN = ['Your words here', '"sign" in zcar.json']

/** An error's first line: the status line has room for no more. */
const firstLine = (error: string) => error.split('\n')[0]!

/** Reads the settings file's `items`, `colors`, `light` and `sign`, as `/zcar` takes them. */
export function readConfig(json: string | undefined): Config {
  if (json === undefined) return SUGGESTED_CONFIG

  let saved: Partial<Record<'items' | 'colors' | 'light' | 'sign', unknown>> | null
  try {
    // Some Windows editors open a file with a byte order mark.
    saved = JSON.parse(json.replace(/^\uFEFF/, ''))
  } catch {
    return { ...SUGGESTED_CONFIG, error: 'zcar.json is not valid JSON' }
  }
  const { items, colors, light: named = DEFAULT_LIGHT, sign: written } = saved ?? {}
  const light = readLight(named)
  if (!light) {
    return {
      ...SUGGESTED_CONFIG,
      error: `Unknown light: ${String(named)} (${LIGHTS.join(', ')})`,
    }
  }
  // From here on the light is kept, whatever else cannot be used.
  const fallback: Config = { ...SUGGESTED_CONFIG, light, sign: readSign(written) }
  const lines =
    items === undefined ? SUGGESTED : items === 'off' ? [] : parseLines(String(items))
  if ('error' in lines) return { ...fallback, error: firstLine(lines.error) }
  const missing = lines.flat().filter(id => CLAUDE_ONLY_IDS.includes(id))
  if (missing.length > 0) {
    return { ...fallback, error: `Not available in Codex: ${missing.join(', ')}` }
  }
  const pair =
    colors === undefined ? { colors: DEFAULT_COLORS } : parseColors(String(colors))
  if ('error' in pair) return { ...fallback, lines, error: firstLine(pair.error) }

  if (written !== undefined && !fallback.sign) {
    return {
      ...fallback,
      lines,
      colors: pair.colors,
      error: `The sign takes 1 or 2 lines of up to ${SIGN_COLUMNS} columns`,
    }
  }

  return { ...fallback, lines, colors: pair.colors }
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
      distance += (CELLS_PER_SECOND * stepFrom(last, now)) / 1000
    }
    last = now

    return glow(distance, GLOW)
  }
}

/** Keeps the fire burning from one read to the next. */
export function createFire() {
  let last: number | undefined
  let fire: Burning = { heat: 0, burnt: 0, swept: 0 }

  return (isActive: boolean, rate: number, now: number): Burning => {
    const step = stepFrom(last ?? now, now)
    fire = {
      ...burn(fire, isActive, rate, step),
      // At one speed, as the scanner: a faster light would seem to hop about.
      swept: fire.swept + (CELLS_PER_SECOND * step) / 1000,
    }
    last = now

    return fire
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
    if (typeof window?.used_percent !== 'number' || !kind) return []

    return {
      kind,
      percentUsed: window.used_percent,
      resetsAt:
        typeof window.resets_at === 'number'
          ? new Date(window.resets_at * 1000).toISOString()
          : undefined,
    }
  })
}

/** One of the light's figures, as an item's part. */
const asPart = (figure: Figure, at: number): Part => ({
  label: figure.label,
  value: figureValue(figure).padStart(at === 0 ? RATE_COLUMNS : 0),
})

/** An item, or one of the light's figures. */
function block(parts: Part[], painted: Paint | undefined, place: number): Node {
  const words = parts.flatMap(({ label, value, tone }, i): Node[] => [
    ...(i > 0 ? [' '] : []),
    ...(label ? [`${label} `] : []),
    text(
      {
        weight: painted ? 'bold' : 'normal',
        color: toneColor(tone, painted, TONES),
      },
      value,
    ),
  ])
  if (!painted) {
    return text({ preserveWhitespace: true }, ...(place > 0 ? [SEPARATOR] : []), ...words)
  }

  return {
    type: 'row',
    props: { gap: 0, background: painted.back },
    children: [
      text({ color: painted.text, preserveWhitespace: true }, ' ', ...words, ' '),
    ],
  }
}

const line = (children: Node[], wrap = 'wrap'): Node => ({
  type: 'row',
  props: { gap: 0, rowGap: 0, wrap },
  children,
})

export function render(
  facts: Facts,
  {
    rate,
    lit,
    fire,
    isColorless,
    costUsd,
    tint,
  }: {
    rate?: number
    lit: number[]
    fire: Burning
    isColorless: boolean
    costUsd?: number
    /** The light's colors, while the context is full. */
    tint?: Tint
  },
  { lines, colors, light, sign = SAMPLE_SIGN, error }: Config,
): Node {
  const scene = SCENES[light]
  const isBeside = light !== 'scanner'
  // Beside a fire each line stands in its own row, and the figures in the last.
  const drawn = isBeside
    ? placeLines(
        Array.from({ length: MAX_ROWS }, (_, at) => lines[at] ?? []),
        facts,
      )
    : drawLines(lines.slice(0, OWN_LINES), facts)
  const rows = drawn.slice(0, MAX_ROWS - 1)
  // A line with no row of its own goes on after the figures, as the last does.
  const rest = [
    ...drawn.slice(MAX_ROWS - 1),
    ...placeLines(lines.slice(OWN_LINES), facts),
  ].flat()
  const figures = drawFigures(rate, totalTokens(facts.tokens), costUsd)
  const lamps = text(
    { preserveWhitespace: true },
    '[',
    // Told apart by shape too, for a terminal without color. Unlit lamps are
    // raised to a red that can be seen on black.
    ...lit.map(level => text({ color: color(Math.max(0.3, level), tint) }, shade(level))),
    // A background is padded already.
    colors ? ']' : '] ',
  )

  const body: Node = {
    type: 'col',
    props: { gap: 0 },
    children: [
      ...rows.slice(0, error ? 1 : undefined).map((row, at) =>
        row.length === 0
          ? text({ preserveWhitespace: true }, ' ')
          : line(
              row.map((parts, i) => block(parts, paint(colors, at, i), i)),
              // A second row of it would push the figures out of sight.
              isBeside ? 'nowrap' : undefined,
            ),
      ),
      // Takes the second line's row, as there is none below the figures.
      ...(error ? [text({ color: ALERT_COLOR, maxLines: 1 }, `zcar: ${error}`)] : []),
      line([
        ...(isBeside ? [] : [lamps]),
        ...[
          drawState(facts),
          ...figures.map((figure, i) => [asPart(figure, i)]),
          ...rest,
        ].map(
          (parts, i) => block(parts, paint(colors, rows.length, i), i),
        ),
      ]),
    ],
  }
  if (light === 'sign') {
    const board = drawSign(sign, colors, fire.burnt, fire.heat, MAX_ROWS)

    return { type: 'row', props: { gap: 1 }, children: [drawRows(board), body] }
  }
  if (!scene) return body

  // The row that holds both takes one node itself.
  const room = MAX_NODES - 1 - countNodes(body)

  return {
    type: 'row',
    props: { gap: 1 },
    children: [drawFire(scene, fire, MAX_ROWS, room, isColorless, tint), body],
  }
}

/** Counts each thread's recent tokens from how its totals grow between reads. */
export function createMeter() {
  const threads = new Map<
    string,
    { seen: number; recent: ReturnType<typeof createRate> }
  >()

  return (
    id: string,
    usage: Usage | undefined,
    now: number,
    isBusy: boolean,
  ): number => {
    const seen = usage && freshTokens(usage)
    const before = threads.get(id)
    if (seen === undefined) {
      // A new thread has no totals until its first response, which counts whole.
      if (isBusy && !before) threads.set(id, { seen: 0, recent: createRate() })
      return 0
    }
    if (!before) {
      // What was used before the first read says nothing about speed.
      threads.set(id, { seen, recent: createRate() })
      return 0
    }
    if (seen > before.seen) before.recent.add(now, seen - before.seen)
    before.seen = seen

    return before.recent.read(now) ?? 0
  }
}

/**
 * Windows looks for a program in the folder it is to run in before the PATH,
 * so a workspace's own `git.exe` would run in git's place. This turns that off
 * for this process, and for git and what it runs. Other systems ignore it.
 */
process.env.NoDefaultCurrentDirectoryInExePath = '1'

/** Git runs behind the reads, which show what it last said. */
function createGit() {
  const known = new Map<string, Pick<Facts, 'branch' | 'diff'> & { at: number }>()
  const runIn =
    (cwd: string): RunGit =>
    args =>
      new Promise(resolve => {
        execFile(
          'git',
          args,
          {
            cwd,
            env: { ...process.env, ...GIT_ENV },
            timeout: GIT_MS,
            windowsHide: true,
          },
          (error, stdout) => resolve(error ? undefined : stdout.trim()),
        )
      })

  return (cwd: string, now: number): Pick<Facts, 'branch' | 'diff'> => {
    const last = known.get(cwd)
    // Either way, or a clock set back would hold it up until it caught up.
    if (!last || Math.abs(now - last.at) >= GIT_EVERY_MS) {
      known.set(cwd, { ...last, at: now })
      void (async () => {
        const run = runIn(cwd)
        const [branch, diff] = await Promise.all([readBranch(run), readDiff(run)])
        known.set(cwd, { at: now, branch, diff })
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

export function createProvider(clock: () => number = Date.now) {
  const measure = createMeter()
  const light = createLight()
  const fire = createFire()
  // Codex passes this on only when the server's `env_vars` names it.
  const isColorless = Boolean(process.env.NO_COLOR)
  const git = createGit()

  return (state: State): Node => {
    const now = clock()
    // Read every time, so that a change shows within a second.
    const read = readConfig(readConfigFile())
    const config = isColorless ? { ...read, colors: undefined } : read
    const { id = '', agent, model, workspace, usage } = state.thread ?? {}
    const cwd = workspace?.cwd
    const tokens = readUsage(state)
    const isBusy = agent?.state === 'working' || agent?.state === 'thinking'
    const wantsGit = config.lines.flat().some(one => one === 'branch' || one === 'diff')
    const rate = measure(id, tokens, now, isBusy)
    const isActive = isBusy || rate > 0
    const { context_window_size: window, used_tokens, used_percentage } =
      usage?.context ?? {}

    const facts: Facts = {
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
    }

    // Codex tells no point where it compacts, so a full context is 85%.
    const isFull = isContextFull(facts)
    facts.state = isFull ? 'context' : isBusy ? 'working' : 'idle'

    return render(
      facts,
      {
        rate: isActive ? rate : undefined,
        lit: light(isActive, now),
        fire: fire(isActive, rate, now),
        isColorless,
        costUsd: usage?.cost?.total_cost_usd,
        tint: isFull ? tintFor('context', now) : undefined,
      },
      config,
    )
  }
}
