import type { EngineInterface, Register, Timer } from 'claude-code'

import {
  WINDOW_MS,
  color,
  estimateTokens,
  glow,
  halo,
  shade,
  speedFor,
} from './scanner'
import { formatTokens, noteUsage, totalTokens } from './usage'

/** The engine redraws a status line ten times a second at most. */
const FRAME_MS = 100
/** One read may answer 4 MiB at most. */
const READ_BYTES = 2 * 1024 * 1024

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
let sessionTokens = 0
let costUsd: number | undefined
let isColorless: boolean | undefined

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
  byResponse: Map<string, number>,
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
  const byResponse = new Map<string, number>()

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

  return [...byResponse.values()].reduce((sum, tokens) => sum + tokens, 0)
}

async function refreshTotals($: EngineInterface) {
  const { transcriptPath } = await $.session.info()

  if (transcriptPath !== countedPath) {
    countedPath = transcriptPath
    sessionTokens = 0
    const earlier = await countTranscripts($, transcriptPath).catch(() => 0)
    // Added, not assigned: a response may finish while the files are read.
    sessionTokens += earlier
  }
  costUsd = (await $.session.usage()).cost?.usd
  $.ui.invalidate('ui.render')
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const result = await next(e)
    void refreshTotals($)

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
          sessionTokens += totalTokens(chunk.usage)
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
    const rows = text ? text.trimEnd().split('\n').length : 0

    // No room without cutting the person's own status line.
    if (maxRows < 1 || rows > maxRows) return next(e)

    // By convention, any value but an empty one turns color off.
    isColorless ??= Boolean(await $.env.get('NO_COLOR'))

    const { Box, Text } = $.ui.resolve(e)
    const lit = glow(distance, speed)
    const behind = halo(lit)
    const edge = halo([0])[0]
    const lamps = isColorless ? (
      <Text>[{lit.map(shade).join('')}]</Text>
    ) : (
      // Half blocks: a slim light strip, its glow on the housing above it.
      <Text>
        <Text color={edge}>▐</Text>
        {lit.map((level, i) => (
          <Text color={color(level)} backgroundColor={behind[i]}>
            ▄
          </Text>
        ))}
        <Text color={edge}>▌</Text>
      </Text>
    )
    const scanner = (
      <Box flexShrink={0}>
        <Text>
          {lamps}
          {timer ? (
            <Text>
              <Text bold color={RATE_COLOR}>
                {formatTokens(rate).padStart(6)}
              </Text>
              <Text dimColor> tok/s</Text>
            </Text>
          ) : (
            // As wide as a rate, so the totals stay put.
            <Text dimColor>{'idle'.padStart(12)}</Text>
          )}
          <Text dimColor> · total </Text>
          <Text>{formatTokens(sessionTokens)}</Text>
          <Text dimColor> tok</Text>
          {costUsd !== undefined && (
            // Marked as an estimate: priced locally, it is not the bill.
            <Text>
              <Text dimColor> · ~</Text>
              <Text>${costUsd.toFixed(2)}</Text>
            </Text>
          )}
        </Text>
      </Box>
    )

    if (rows === 0) return scanner

    const own = await next(e)

    return rows < maxRows ? (
      <Box flexDirection="column">
        {own}
        {scanner}
      </Box>
    ) : (
      <Box gap={1}>
        {scanner}
        {own}
      </Box>
    )
  })
}
