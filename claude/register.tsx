import type {
  EngineInterface,
  Register,
  RenderChildren,
  Timer,
} from 'claude-code'

import {
  DEFAULT_COLORS,
  type Paint,
  nextPair,
  paint,
  parseColors,
} from '../shared/colors'
import {
  type Facts,
  ITEMS,
  ITEM_IDS,
  type ItemId,
  drawItem,
  modelName,
  parseShortstat,
  plain,
  shortPath,
} from '../shared/items'
import {
  EMPTY,
  type Layout,
  SUGGESTED,
  cycle,
  parseLines,
  readLayout,
} from '../shared/layout'
import { drawBand } from './band'
import {
  ASK_MS,
  STALE_MS,
  type SavedLimits,
  modelLimits,
} from './limits'
import {
  WINDOW_MS,
  color,
  estimateTokens,
  glow,
  halo,
  shade,
  speedFor,
} from '../shared/scanner'
import {
  type Usage,
  addUsage,
  formatTokens,
  noteUsage,
  totalTokens,
} from '../shared/usage'

/** The engine redraws a status line ten times a second at most. */
const FRAME_MS = 100
/** One read may answer 4 MiB at most. */
const READ_BYTES = 2 * 1024 * 1024

/** How often the items are read again while nothing happens. */
const POLL_MS = 10_000
const USAGE_URL = 'https://api.anthropic.com/api/oauth/usage'
const MODEL_LIMITS: ItemId[] = ['week-opus', 'week-sonnet', 'week-fable']
const PANE = 'zcar-items'
const REPOSITORY_URL = 'https://github.com/stepanowon/zcar-statusline'
const SEPARATOR = ' | '
/** The pane's buttons from top to bottom, the order the arrows walk. */
const STOPS: string[] = ['suggested', 'clear', 'own', 'colors', ...ITEM_IDS]

/** The pane's rows: its stops, two of help, the star link and a warning. */
const PANE_ROWS = STOPS.length + 5

/** A red that reads on dark and light terminals alike. */
const RATE_COLOR = '#f0443a'

let timer: Timer | undefined
let lastTick: number | undefined
let samples: { at: number; tokens: number }[] = []
let pending = 0
let openSteps = 0
let isWorking = false
let rate = 0
let speed = 0
let distance = 0
/** The transcript `sessionTokens` was counted from; another means a new session. */
let countedPath: string | undefined
let sessionUsage: Usage = {}
let costUsd: number | undefined
let isColorless: boolean | undefined

let layout: Layout | undefined
/** Counts the layout's writes, so a read that one overtook is dropped. */
let edits = 0
let facts: Facts = { now: 0, limits: [], tokens: {} }
/** The main conversation's effort: its last request's, or a later `/effort`. */
let effort: string | undefined
let poll: Timer | undefined
let isGathering = false
/** Asked for while a gathering ran: what it read may be out of date. */
let isGatheringDue = false
/** The settings pane previews every item, so all are read while it shows. */
let isPaneDrawn = false
/** The pane's button that Space presses. */
let focused: string | undefined
/** Lines that found no room when the status line was last drawn. */
let hiddenLines = 0

async function tick($: EngineInterface) {
  const now = await $.clock.now()
  const elapsed = lastTick === undefined ? 0 : Math.max(0, now - lastTick)
  lastTick = now

  if (pending !== 0) {
    samples.push({ at: now, tokens: pending })
    pending = 0
  }
  samples = samples.filter(sample => now - sample.at < WINDOW_MS)

  const used = samples.reduce((sum, sample) => sum + sample.tokens, 0)
  rate = Math.max(0, used) / (WINDOW_MS / 1000)

  const isBusy = isWorking || openSteps > 0 || samples.length > 0
  const target = isBusy ? speedFor(rate) : 0
  // Ease toward the target, so the scanner speeds up and coasts down.
  speed += (target - speed) * (1 - Math.exp(-elapsed / 300))
  distance += (speed * elapsed) / 1000

  if (!isBusy && speed < 0.5) {
    speed = 0
    timer?.cancel()
    timer = undefined
    lastTick = undefined
  }
  $.ui.invalidate('ui.render')
}

function run($: EngineInterface) {
  timer ??= $.clock.every(FRAME_MS, () => void tick($))
}

async function countFile(
  $: EngineInterface,
  path: string,
  byResponse: Map<string, Usage>,
) {
  const { size } = await $.fs.stat(path)
  let rest = ''

  for (let offset = 0; offset < size; offset += READ_BYTES) {
    const lines = (
      rest + (await $.fs.read(path, { offset, length: READ_BYTES }))
    ).split('\n')
    rest = lines.pop() ?? ''
    for (const line of lines) noteUsage(line, byResponse)
  }
  noteUsage(rest, byResponse)
}

/** What the session used before this module loaded, its subagents included. */
async function countTranscripts($: EngineInterface, path: string) {
  const byResponse = new Map<string, Usage>()

  if (path !== '' && (await $.fs.exists(path))) {
    await countFile($, path, byResponse)

    const folder = `${path.replace(/\.jsonl$/, '')}/subagents`
    if (await $.fs.exists(folder)) {
      for (const { name } of await $.fs.list(folder)) {
        if (name.endsWith('.jsonl')) {
          await countFile($, `${folder}/${name}`, byResponse)
        }
      }
    }
  }

  return [...byResponse.values()].reduce(addUsage, {})
}

async function refreshTotals($: EngineInterface) {
  const { transcriptPath } = await $.session.info()

  if (transcriptPath !== countedPath) {
    countedPath = transcriptPath
    sessionUsage = {}
    const earlier = await countTranscripts($, transcriptPath).catch(() => ({}))
    // Added, not assigned: a response may finish while the files are read.
    sessionUsage = addUsage(sessionUsage, earlier)
  }
  costUsd = (await $.session.usage()).cost?.usd
  $.ui.invalidate('ui.render')
  await gather($)
}

async function loadLayout($: EngineInterface): Promise<Layout> {
  const before = edits
  const saved = await $.store.get('layout').catch(() => undefined)
  // Until the person chooses: the suggested items, unless a status line of
  // their own already shows what they want.
  const own =
    saved === undefined &&
    (await $.settings.read({ key: 'statusLine' }).catch(() => undefined))
  const stored = readLayout(
    // A saved layout without colors had them off, and keeps them off.
    saved ?? { lines: own ? undefined : SUGGESTED, colors: DEFAULT_COLORS },
  )
  if (edits === before || layout === undefined) layout = stored

  return layout
}

async function saveLayout($: EngineInterface, next: Layout) {
  edits++
  layout = next
  $.ui.invalidate('ui.render')
  await $.store.set('layout', next)
  edits++
  await gather($)
}

/** Presses one of the pane's buttons. */
async function choose($: EngineInterface, stop: string) {
  const shown = layout ?? (await loadLayout($))

  if (stop === 'suggested') {
    await saveLayout($, { ...shown, lines: SUGGESTED })
  } else if (stop === 'clear') {
    await saveLayout($, { ...shown, lines: EMPTY.lines })
  } else if (stop === 'own') {
    await saveLayout($, { ...shown, isOwnHidden: !shown.isOwnHidden })
  } else if (stop === 'colors') {
    await saveLayout($, { ...shown, colors: nextPair(shown.colors) })
  } else {
    const lines = cycle(shown.lines, stop as ItemId)
    await saveLayout($, { ...shown, lines })
  }
}

async function git($: EngineInterface, args: string[]) {
  const ran = await $.process.run(['git', '--no-optional-locks', ...args], {
    timeoutMs: 5000,
  })

  return ran.exitCode === 0 ? ran.stdout.trim() : undefined
}

/**
 * The weekly limits of single models. The engine reports only the overall
 * ones, so the account's usage is asked for, with the session's own sign-in:
 * the engine adds the credential, which this module never sees.
 */
async function readModelLimits($: EngineInterface, now: number) {
  const saved = (await $.store.get('modelLimits')) as SavedLimits | undefined
  const standing =
    saved && now - saved.readAt < STALE_MS ? saved.limits : undefined
  if (saved && now - saved.triedAt < ASK_MS) return standing

  // Noted before asking, so that other sessions do not ask as well.
  const tried = { limits: [], readAt: 0, ...saved, triedAt: now }
  await $.store.set('modelLimits', tried)
  const auth = await $.session.authorize()
  // Only a claude.ai sign-in has weekly limits.
  if (auth?.kind !== 'bearer') return undefined

  const { ok, text } = await $.http.fetch(USAGE_URL, {
    auth: auth.handle,
    headers: { 'anthropic-beta': 'oauth-2025-04-20' },
    timeoutMs: 10_000,
  })
  if (!ok) return standing

  const limits = modelLimits(text)
  await $.store.set('modelLimits', { limits, readAt: now, triedAt: now })

  return limits
}

/** Reads what the chosen items show; each is left out alone when it fails. */
async function gather($: EngineInterface) {
  if (isGathering) {
    isGatheringDue = true
    return
  }
  isGathering = true

  try {
    do {
      isGatheringDue = false
      await readFacts($)
    } while (isGatheringDue)
  } finally {
    isGathering = false
  }
}

async function readFacts($: EngineInterface) {
  const isPreviewing = isPaneDrawn
  const { lines } = await loadLayout($)
  const wanted = new Set(isPreviewing ? ITEM_IDS : lines.flat())
  if (wanted.size === 0) return

  const when = async <T,>(ids: ItemId[], read: () => Promise<T>) =>
    ids.some(id => wanted.has(id)) ? read().catch(() => undefined) : undefined

  const now = await $.clock.now()
  const home =
    (await $.env.get('HOME').catch(() => undefined)) ||
    (await $.env.get('USERPROFILE').catch(() => undefined))
  const usage = await $.session.usage().catch(() => undefined)
  const [model, level, branch, shortstat, saved, cwd, turns, version] =
    await Promise.all([
      when(['model'], () => $.session.model()),
      when(['effort'], async () => effort ?? (await configuredEffort($))),
      when(
        ['branch'],
        async () =>
          (await git($, ['branch', '--show-current'])) ||
          // A detached head has no branch.
          (await git($, ['rev-parse', '--short', 'HEAD'])),
      ),
      when(['diff'], () =>
        git($, ['diff', '--no-ext-diff', '--shortstat', 'HEAD']),
      ),
      // A request goes out only for an item that was chosen, not for a preview.
      lines.flat().some(id => MODEL_LIMITS.includes(id))
        ? readModelLimits($, now).catch(() => undefined)
        : undefined,
      when(['cwd'], () => $.session.cwd()),
      when(['turns'], () => $.session.turns()),
      when(['version'], async () => (await $.session.version()).version),
    ])

  facts = {
    now,
    model,
    effort: level,
    context: usage?.context,
    // The engine's own figures come first, should it report these one day.
    limits: [...(usage?.rateLimits ?? []), ...(saved ?? [])],
    branch,
    diff: shortstat === undefined ? undefined : parseShortstat(shortstat),
    cwd: cwd && shortPath(cwd, home),
    tokens: {},
    startedAt: usage?.startedAt,
    turns,
    version,
  }
  $.ui.invalidate('ui.render')
}

/**
 * The effort until a request says what it carried: the one set, else the one
 * this model last ran at, since the engine tells a module no model's default.
 */
async function configuredEffort($: EngineInterface) {
  const level =
    (await $.env.get('CLAUDE_CODE_EFFORT_LEVEL')) ||
    (await $.settings.read({ key: 'effortLevel' })) ||
    (await lastEfforts($))[modelName(await $.session.model())]

  return typeof level === 'string' ? level : undefined
}

async function lastEfforts($: EngineInterface) {
  return ((await $.store.get('efforts')) ?? {}) as Record<string, string>
}

async function rememberEffort($: EngineInterface, model: string, level: string) {
  const efforts = await lastEfforts($)
  const name = modelName(model)
  if (efforts[name] !== level) {
    await $.store.set('efforts', { ...efforts, [name]: level })
  }
}

/** The items' facts, with the token counts as they stand now. */
const current = (): Facts => ({ ...facts, tokens: sessionUsage })

/** The chosen lines, without the items and lines that have no value. */
function drawLines(lines: ItemId[][]) {
  const now = current()

  return lines
    .map(line =>
      line.map(id => drawItem(id, now)).filter(parts => parts !== undefined),
    )
    .filter(line => line.length > 0)
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const result = await next(e)
    void refreshTotals($)
    // Resets count down and files change while no turn runs.
    poll ??= $.clock.every(POLL_MS, () => {
      void gather($)
      // Drawing the pane again, if it is still open, sets this anew.
      isPaneDrawn = false
    })
    await $.command.register({
      name: 'zcar',
      description: 'Choose what the status line shows',
      argumentHint: '[model effort / context 5h | default | off | color amber blue]',
    })

    return result
  })

  // After each turn, once its cost is settled.
  on('session.measure', async ($, e, next) => {
    void refreshTotals($)

    return next(e)
  })

  // Every model request, the subagents' too.
  on('turn.step', async function* ($, e, next) {
    let estimated = 0
    const count = (text: string) => {
      const tokens = estimateTokens(text)
      estimated += tokens
      pending += tokens
    }

    if (e.agentId === undefined && e.effort !== undefined) {
      effort = String(e.effort)
      void rememberEffort($, e.model, effort).catch(() => undefined)
    }
    openSteps++
    run($)
    void refreshTotals($)

    try {
      for await (const chunk of next(e)) {
        if (chunk.kind === 'text' || chunk.kind === 'thinking') {
          count(chunk.text)
        } else if (chunk.kind === 'input') {
          count(chunk.json)
        } else if (chunk.kind === 'stop' && chunk.usage) {
          // Cache reads are left out: the whole conversation is read again on
          // each request, which would hold the scanner at full speed.
          const { input_tokens, cache_creation_input_tokens, output_tokens } =
            chunk.usage
          pending +=
            input_tokens +
            cache_creation_input_tokens +
            (output_tokens - estimated)
          estimated = output_tokens
          sessionUsage = addUsage(sessionUsage, chunk.usage)
        }
        yield chunk
      }
    } finally {
      openSteps--
      void refreshTotals($)
    }
  })

  on('ui.render', { component: 'StatusLine' }, async ($, e, next) => {
    isWorking = e.props.isWorking
    if (isWorking) run($)

    const { text, maxRows } = e.props
    const { lines, isOwnHidden, colors } = layout ?? (await loadLayout($))
    const rows =
      text && !isOwnHidden ? text.trimEnd().split('\n').length : 0

    // No room without cutting the person's own status line.
    if (maxRows < 1 || rows > maxRows) return next(e)

    // By convention, any value but an empty one turns color off.
    isColorless ??= Boolean(await $.env.get('NO_COLOR'))

    const { Box, Text } = $.ui.resolve(e)
    const lit = glow(distance, speed)
    const behind = halo(lit)
    const lamps = isColorless ? (
      <Text>[{lit.map(shade).join('')}]</Text>
    ) : (
      // Half blocks: a slim light strip, its glow on the housing above it.
      <Text>
        <Text dimColor>[</Text>
        {lit.map((level, i) => (
          <Text color={color(level)} backgroundColor={behind[i]}>
            ▄
          </Text>
        ))}
        <Text dimColor>]</Text>
      </Text>
    )

    const chosen = drawLines(lines)
    const info = chosen.slice(0, Math.max(0, maxRows - rows - 1))
    hiddenLines = chosen.length - info.length

    const pair = isColorless ? undefined : colors
    /** Sets an item apart: by its background, or else by a separator. */
    const frame = (
      painted: Paint | undefined,
      place: number,
      words: RenderChildren,
    ) =>
      // Backgrounds that meet need no separator.
      painted ? (
        <Text color={painted.text} backgroundColor={painted.back}>
          {' '}
          {words}{' '}
        </Text>
      ) : (
        <Text>
          {place > 0 && <Text dimColor>{SEPARATOR}</Text>}
          {words}
        </Text>
      )

    // The scanner's figures take their turn as the line below the items.
    const [first, second, third] = [0, 1, 2].map(i =>
      paint(pair, info.length, i),
    )
    const isPlain = pair === undefined
    const scanner = (
      <Box flexShrink={0}>
        <Text>
          {lamps}
          {frame(
            first,
            0,
            timer ? (
              <Text>
                <Text bold color={first?.text ?? RATE_COLOR}>
                  {formatTokens(rate).padStart(6)}
                </Text>
                <Text dimColor={isPlain}> tok/s</Text>
              </Text>
            ) : (
              // As wide as a rate, so the totals stay put.
              <Text dimColor={isPlain}>{'idle'.padStart(12)}</Text>
            ),
          )}
          {frame(
            second,
            1,
            <Text>
              <Text dimColor={isPlain}>total </Text>
              <Text bold={!isPlain}>
                {formatTokens(totalTokens(sessionUsage))}
              </Text>
              <Text dimColor={isPlain}> tok</Text>
            </Text>,
          )}
          {costUsd !== undefined &&
            // Marked as an estimate: priced locally, it is not the bill.
            frame(
              third,
              2,
              <Text>
                <Text dimColor={isPlain}>~</Text>
                <Text bold={!isPlain}>${costUsd.toFixed(2)}</Text>
              </Text>,
            )}
        </Text>
      </Box>
    )
    const own = rows === 0 ? undefined : await next(e)

    return rows < maxRows ? (
      <Box flexDirection="column">
        {own}
        {info.map((line, at) => (
          <Text wrap="truncate-end">
            {line.map((parts, i) => {
              const painted = paint(pair, at, i)
              const words = parts.map(({ label, value, tone }, j) => (
                <Text>
                  {j > 0 && ' '}
                  {label && (
                    <Text dimColor={!painted} color={painted?.text}>
                      {label}{' '}
                    </Text>
                  )}
                  {/* A tone warns, so it goes before the chosen colors. */}
                  <Text
                    bold={painted !== undefined}
                    color={
                      painted && tone
                        ? painted.tones[tone]
                        : (painted?.text ?? tone)
                    }
                  >
                    {value}
                  </Text>
                </Text>
              ))

              return frame(painted, i, words)
            })}
          </Text>
        ))}
        {scanner}
      </Box>
    ) : (
      <Box gap={1}>
        {scanner}
        {own}
      </Box>
    )
  })

  // The desktop app and VS Code raise no StatusLine, so it goes above the prompt.
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'vscode') return next(e)

    isWorking = e.props.isWorking
    if (isWorking) run($)
    if (e.props.hasSurvey || e.props.maxRows < 1) return next(e)

    const { lines, colors } = layout ?? (await loadLayout($))

    return drawBand($.ui.resolve(e), {
      lit: glow(distance, speed),
      colors,
      lines: drawLines(lines).slice(0, e.props.maxRows - 1),
      rate: timer ? rate : undefined,
      total: totalTokens(sessionUsage),
      costUsd,
    })
  })

  on('command.run', { command: 'effort' }, async ($, e, next) => {
    const result = await next(e)
    // Named in the arguments, or by the answer where it was picked in a menu.
    const level = /\b(low|medium|high|xhigh|max)\b/
    const named = level.exec(e.args) ?? level.exec(result.text ?? '')
    effort = named?.[1] ?? effort
    void gather($)

    return result
  })

  on('command.run', { command: 'zcar' }, async ($, e) => {
    const args = e.args.trim()
    if (args === '') {
      await $.ui.open({
        id: PANE,
        title: 'Status line',
        focus: true,
        closeOnEscape: true,
        rows: PANE_ROWS,
      })
      isPaneDrawn = true
      void gather($)

      return { text: 'Choose the status line items in the pane.' }
    }

    const color = /^colors?(?:\s+(.*))?$/s.exec(args)
    if (color) {
      const read = parseColors(color[1] ?? '')
      if ('error' in read) return { text: read.error }
      await saveLayout($, { ...(await loadLayout($)), ...read })

      return { text: 'Status line colors updated.' }
    }

    const lines =
      args === 'off'
        ? EMPTY.lines
        : args === 'default'
          ? SUGGESTED
          : parseLines(args)
    if ('error' in lines) return { text: lines.error }
    await saveLayout($, { ...(await loadLayout($)), lines })

    return { text: 'Status line updated.' }
  })

  on('ui.focus', { requestId: PANE }, async (_, e, next) => {
    const moved = await next(e)
    if (moved.deny === undefined) focused = e.element

    return moved
  })

  // Space chooses and only Escape leaves: a key the pane has no use for would
  // otherwise go to the prompt and take the keyboard with it. Nothing here is
  // awaited, as a key not answered within 50 ms goes on.
  on('ui.key', { component: 'Pane', requestId: PANE }, ($, e, next) => {
    if (e.ctrl || e.meta || e.key === 'escape') return next(e)

    const at = focused === undefined ? -1 : STOPS.indexOf(focused)
    const step =
      e.key === 'up' || e.key === 'left' || (e.key === 'tab' && e.shift)
        ? -1
        : e.key === 'down' || e.key === 'right' || e.key === 'tab'
          ? 1
          : 0

    if (step !== 0) {
      const to = at < 0 ? 0 : (at + step + STOPS.length) % STOPS.length
      // Set at once, so that a quick second key moves on from here.
      focused = STOPS[to]!
      void $.ui.focus({ requestId: PANE, key: focused })
    } else if ((e.key === 'space' || e.key === ' ') && at >= 0) {
      void choose($, STOPS[at]!)
    }

    return {}
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Button, Link, Text } = $.ui.resolve(e)
    isPaneDrawn = true
    const shown = layout ?? (await loadLayout($))
    const now = current()
    isColorless ??= Boolean(await $.env.get('NO_COLOR'))

    return (
      <Box flexDirection="column">
        <Text dimColor>
          Space: change line · Up/Down: move · Esc: close
        </Text>
        <Text dimColor>
          {'[ ] off → [1] 1st line → [2] 2nd line → [3] 3rd line → off'}
        </Text>
        {/* Above the items: a low pane cuts the list, not the buttons. */}
        {hiddenLines > 0 && (
          <Text color="warning">
            {`No room for ${hiddenLines} line(s): hide your own status line or use fewer lines.`}
          </Text>
        )}
        <Box gap={1} flexWrap="wrap">
          <Button key="suggested" onPress={() => choose($, 'suggested')}>
            Suggested
          </Button>
          <Button key="clear" onPress={() => choose($, 'clear')}>
            Clear
          </Button>
          <Button key="own" onPress={() => choose($, 'own')}>
            {shown.isOwnHidden ? 'Show own status line' : 'Hide own status line'}
          </Button>
          <Button key="colors" onPress={() => choose($, 'colors')}>
            {`Colors: ${shown.colors?.join(' + ') ?? 'off'}`}
          </Button>
          {shown.colors && !isColorless && (
            <Text>
              {[0, 1].map(i => {
                const sample = paint(shown.colors, 0, i)

                return (
                  <Text bold color={sample?.text} backgroundColor={sample?.back}>
                    {' Aa '}
                  </Text>
                )
              })}
            </Text>
          )}
        </Box>
        <Text>
          <Text color="warning">★ </Text>
          <Text dimColor>Like it? </Text>
          <Link href={REPOSITORY_URL}>Star zcar-statusline on GitHub</Link>
        </Text>
        {ITEM_IDS.map(id => {
          const line = shown.lines.findIndex(one => one.includes(id)) + 1
          const parts = drawItem(id, now)

          return (
            <Box gap={1}>
              <Button
                key={id}
                plain
                autoFocus={id === ITEM_IDS[0] ? true : undefined}
                onPress={() => choose($, id)}
              >
                {`[${line || ' '}] ${ITEMS[id].name.padEnd(24)}`}
              </Button>
              <Text dimColor={line === 0} wrap="truncate-end">
                {parts ? plain(parts) : 'no value yet'}
              </Text>
            </Box>
          )
        })}
      </Box>
    )
  })
}
