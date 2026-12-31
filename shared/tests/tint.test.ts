import { expect, test } from 'claude-code/testing'

import { CAMPFIRE } from '../campfire'
import { type Facts, contextUsed, drawItem, isAlarming, isContextFull, isLimitLow, limitLeft, plain } from '../items'
import { hex } from '../rgb'
import { color, halo } from '../scanner'
import { FIRE_ROWS, drawCells } from '../scene'
import { tintFor, tintRgb, topSignal } from '../tint'

/** Which of red, green and blue is strongest in a `#rrggbb` color. */
function strongest(color: string | undefined) {
  const [r, g, b] = [1, 3, 5].map(at => parseInt(color!.slice(at, at + 2), 16))

  return r! > g! && r! > b! ? 'red' : g! > b! ? 'green' : 'blue'
}

test('a tint takes the hue and keeps the lightness', () => {
  expect(hex(tintRgb([255, 0, 0], { hue: 120, gain: 1 }))).toBe('#00ff00')
  expect(hex(tintRgb([255, 0, 0], { hue: 240, gain: 0.5 }))).toBe('#000080')
  // White and grey have no hue to change.
  expect(hex(tintRgb([255, 255, 255], { hue: 120, gain: 1 }))).toBe('#ffffff')
  expect(hex(tintRgb([10, 20, 30], undefined))).toBe('#0a141e')
})

test('the most urgent signal wins', () => {
  expect(topSignal({})).toBe(undefined)
  expect(topSignal({ limit: true, done: true })).toBe('done')
  expect(topSignal({ done: true, tool: true })).toBe('tool')
  expect(topSignal({ tool: true, context: true })).toBe('context')
  expect(topSignal({ context: true, waiting: true })).toBe('waiting')
})

test('a waiting prompt pulses while it is told to, other signals hold', () => {
  expect(tintFor(undefined, 0)).toBe(undefined)
  expect(tintFor('waiting', 0)).toEqual({ hue: 40, gain: 1 })
  expect(Math.abs(tintFor('waiting', 500)!.gain - 0.1)).toBeLessThan(1e-9)
  expect(tintFor('waiting', 500, false)!.gain).toBe(1)
  expect(tintFor('tool', 500)).toEqual({ hue: 195, gain: 1 })
})

test('the lamps and their housing take the tint', () => {
  // Without one they keep their red.
  expect(color(0.78)).toBe('#ff2418')
  expect(strongest(color(0.78, tintFor('tool', 0)))).toBe('blue')
  expect(strongest(color(0.78, tintFor('done', 0)))).toBe('green')
  expect(halo([1, 1, 1], tintFor('tool', 0))[1]).not.toBe(halo([1, 1, 1])[1])
})

test('a tinted fire keeps its shape and its wood', () => {
  const plain = drawCells(CAMPFIRE, FIRE_ROWS, { time: 1, heat: 1 })
  const violet = drawCells(CAMPFIRE, FIRE_ROWS, { time: 1, heat: 1, tint: tintFor('context', 0) })
  const colors = (cells: typeof plain) =>
    cells.flat().flatMap(({ color }) => (color ? [color] : []))

  expect(colors(violet)).not.toEqual(colors(plain))
  // The flames go blue-violet; the logs beside them stay brown, red the most.
  expect(colors(violet).filter(one => strongest(one) === 'blue').length).toBeGreaterThan(5)
  expect(colors(violet).some(one => strongest(one) === 'red')).toBe(true)
  // Embers left by a cold fire take the tint as well.
  const blue = (cells: typeof plain) =>
    colors(cells).some(one => strongest(one) === 'blue')
  expect(blue(drawCells(CAMPFIRE, FIRE_ROWS, { time: 1, heat: 0 }))).toBe(false)
  expect(blue(drawCells(CAMPFIRE, FIRE_ROWS, { time: 1, heat: 0, tint: tintFor('context', 0) }))).toBe(true)
})

const NOW = 1_800_000_000_000
const HOUR = 3_600_000
const limitsAt = (kind: string, percentUsed: number, resetsIn: number): Facts => ({
  now: NOW,
  tokens: {},
  limits: [{ kind, percentUsed, resetsAt: new Date(NOW + resetsIn).toISOString() }],
})

test('the pace tells where usage is headed by the reset', () => {
  const at = (kind: string, used: number, resetsIn: number) => {
    const id = kind === 'five_hour' ? '5h-pace' : 'week-pace'
    const [part] = drawItem(id, limitsAt(kind, used, resetsIn))

    return `${plain([part!])} ${part!.tone ?? ''}`.trim()
  }

  // 10% in two hours, three to go: 25% by the reset.
  expect(at('five_hour', 10, 3 * HOUR)).toBe('5h pace ~25% success')
  // 60% in two hours runs out in another 1h 20m, before the reset.
  expect(at('five_hour', 60, 3 * HOUR)).toBe('5h pace out in 1h 20m error')
  // 50% in 2h 45m, 2h 15m to go: 91% by the reset, close to the limit.
  expect(at('five_hour', 50, 2.25 * HOUR)).toBe('5h pace ~91% warning')
  expect(at('five_hour', 100, HOUR)).toBe('5h pace out error')
  // Five minutes into a window say too little.
  expect(at('five_hour', 3, 5 * HOUR - 5 * 60_000)).toBe('5h pace --')
  // 70% in six days, one to go.
  expect(at('seven_day', 70, 24 * HOUR)).toBe('week pace ~82% success')
  // Nothing known, or a window that has run out.
  expect(plain(drawItem('week-pace', { now: NOW, tokens: {}, limits: [] }))).toBe(
    'week pace --',
  )
  expect(at('five_hour', 30, -HOUR)).toBe('5h pace --')
})

test('the context is full where auto-compaction runs, else at 85%', () => {
  const facts = (context: Facts['context'], compactAt?: number): Facts => ({
    now: NOW,
    tokens: {},
    limits: [],
    context,
    compactAt,
  })
  const window = 200_000

  // Auto-compaction at 150k tokens.
  expect(isContextFull(facts({ tokens: 149_999, window, percent: 75 }, 150_000))).toBe(false)
  expect(isContextFull(facts({ tokens: 150_000, window, percent: 75 }, 150_000))).toBe(true)
  // Before the first response nothing is full.
  expect(isContextFull(facts({ window }, 150_000))).toBe(false)
  expect(isContextFull(facts(undefined))).toBe(false)
  // Without it, 85% of the window.
  expect(isContextFull(facts({ tokens: 168_000, window, percent: 84 }))).toBe(false)
  expect(isContextFull(facts({ tokens: 170_000, window, percent: 85 }))).toBe(true)
  expect(isContextFull(facts({ tokens: 170_000, window }))).toBe(true)
})

test('the 5h limit is low from 90%, or half an hour before it runs out', () => {
  const HOUR = 3_600_000
  /** `used` percent after `hours` of the window. */
  const after = (hours: number, used: number): Facts => ({
    now: hours * HOUR,
    limits: [
      { kind: 'five_hour', percentUsed: used, resetsAt: new Date(5 * HOUR).toISOString() },
    ],
    tokens: {},
  })
  expect(isLimitLow({ now: 0, limits: [], tokens: {} })).toBe(false)
  expect(isLimitLow(after(4.9, 89))).toBe(false)
  expect(isLimitLow(after(4.9, 90))).toBe(true)
  // At 80% an hour the rest lasts 15 minutes; at 40% an hour, 90.
  expect(isLimitLow(after(1, 80))).toBe(true)
  expect(isLimitLow(after(1, 40))).toBe(false)
  // Too early to tell a pace, and a window that is over.
  expect(isLimitLow(after(0.1, 50))).toBe(false)
  expect(isLimitLow(after(5.1, 100))).toBe(false)
  // Another limit is not the 5h one.
  expect(isLimitLow({ now: 0, limits: [{ kind: 'seven_day', percentUsed: 99 }], tokens: {} })).toBe(false)
  expect(isAlarming(after(4.9, 90))).toBe(true)
})

test('what is left of the 5h limit is told only while it is known', () => {
  const facts = (percentUsed: number, kind = 'five_hour'): Facts => ({
    now: 1000,
    limits: [{ kind, percentUsed, resetsAt: new Date(2000).toISOString() }],
    tokens: {},
  })
  expect(limitLeft(facts(25))).toBe(0.75)
  expect(limitLeft(facts(130))).toBe(0)
  expect(limitLeft(facts(25, 'seven_day'))).toBe(undefined)
  expect(limitLeft({ ...facts(25), now: 3000 })).toBe(undefined)
  expect(limitLeft({ now: 0, limits: [], tokens: {} })).toBe(undefined)
})

test('how much of the context is used is told only while it is known', () => {
  const facts = (context?: Facts['context']): Facts => ({ now: 0, limits: [], tokens: {}, context })
  expect(contextUsed(facts())).toBe(undefined)
  expect(contextUsed(facts({ tokens: 50_000, window: 200_000 }))).toBe(0.25)
  expect(contextUsed(facts({ tokens: 1, window: 2, percent: 130 }))).toBe(1)
})

test('the picture warns from 90% of the context, before it is compacted later', () => {
  const facts = (percent: number): Facts => ({
    now: 0,
    context: { tokens: percent * 10_000, window: 1_000_000, percent },
    compactAt: 967_000,
    limits: [],
    tokens: {},
  })
  expect(isAlarming(facts(89))).toBe(false)
  expect(isAlarming(facts(90))).toBe(true)
  expect(isContextFull(facts(90))).toBe(false)
})
