import { expect, test } from 'claude-code/testing'

import {
  COLORS,
  type ColorPair,
  nextPair,
  paint,
  parseColors,
} from '../hooks/colors'
import {
  type Facts,
  ITEM_IDS,
  drawItem,
  formatDuration,
  modelName,
  parseShortstat,
  plain,
  shortPath,
} from '../hooks/items'
import { modelLimits } from '../hooks/limits'
import { EMPTY, cycle, parseLines, readLayout } from '../hooks/layout'

const NONE: Facts = { now: 1, limits: [], tokens: {} }

test('a figure not known leaves its item out', () => {
  const drawn = ITEM_IDS.filter(id => drawItem(id, NONE) !== undefined)
  expect(drawn.join()).toBe('tokens')
})

test('context shows tokens and percent, and warns as it fills', () => {
  const at = (percent: number) =>
    drawItem('context', {
      ...NONE,
      context: { tokens: 46_000, window: 200_000, percent },
    }) ?? []
  expect(plain(at(23))).toBe('ctx 46.0k/200k 23%')
  expect([23, 60, 85].map(used => String(at(used)[1]?.tone)).join()).toBe(
    'undefined,warning,error',
  )
})

test('names, durations, paths and diffs are short', () => {
  expect(modelName('claude-opus-5-5')).toBe('Opus 5.5')
  expect(modelName('claude-haiku-4-5-20251001')).toBe('Haiku 4.5')
  expect(modelName('Opus 5.5')).toBe('Opus 5.5')
  expect([300, 5280, 273_600].map(s => formatDuration(s * 1000)).join()).toBe(
    '5m,1h 28m,3d 4h',
  )
  expect(shortPath('C:\\Users\\me\\app', 'C:\\Users\\me')).toBe('~\\app')
  expect(shortPath(`/${'deep/'.repeat(9)}my/app`, undefined)).toBe('…/my/app')
  expect(shortPath('/home/meg', '/home/me')).toBe('/home/meg')
  expect(parseShortstat('').added).toBe(0)
  expect(parseShortstat(' 1 file changed, 1 insertion(+)').added).toBe(1)
})

test('an item cycles through the lines and off', () => {
  let lines = EMPTY.lines
  const seen: number[] = []
  for (let i = 0; i < 4; i++) {
    lines = cycle(lines, 'model')
    seen.push(lines.findIndex(line => line.includes('model')))
  }
  expect(seen.join()).toBe('0,1,2,-1')
})

test('lines are read from words and from what was stored', () => {
  expect(JSON.stringify(parseLines('model, effort / 5h'))).toBe(
    '[["model","effort"],["5h"],[]]',
  )
  expect('error' in parseLines('model model')).toBe(true)
  expect('error' in parseLines('model/effort/5h/week')).toBe(true)
  expect(JSON.stringify(readLayout({ lines: [['gone', 'model'], 7] }))).toBe(
    '{"lines":[["model"],[],[]],"isOwnHidden":false}',
  )
  expect(readLayout(undefined).lines.length).toBe(3)
})

test('two colors are chosen, kept and taken in turn', () => {
  expect(JSON.stringify(parseColors('teal pink'))).toBe(
    '{"colors":["teal","pink"]}',
  )
  expect('error' in parseColors('off')).toBe(false)
  for (const bad of ['', 'teal', 'teal teal', 'teal nope', 'teal toString']) {
    expect('error' in parseColors(bad)).toBe(true)
  }
  expect(readLayout({ colors: ['teal', 'gone'] }).colors).toBeUndefined()
  expect(readLayout({ colors: ['teal', 'pink'] }).colors?.join()).toBe(
    'teal,pink',
  )

  let pair: ColorPair | undefined
  const seen = new Set<string>()
  while ((pair = nextPair(pair))) {
    expect(seen.has(pair.join())).toBe(false)
    seen.add(pair.join())
  }
  expect(seen.size).toBe(6)
  expect(nextPair(['pink', 'teal'])?.join()).toBe('amber,blue')

  expect(paint(['teal', 'pink'], 0, 0)).toBe(COLORS.teal)
  expect(paint(['teal', 'pink'], 0, 1)).toBe(COLORS.pink)
  expect(paint(['teal', 'pink'], 1, 1)).toBe(COLORS.teal)
  expect(paint(undefined, 0, 0)).toBeUndefined()
})

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map(at => {
    const part = parseInt(hex.slice(at, at + 2), 16) / 255

    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4
  })

  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}

const contrast = (one: string, other: string) => {
  const [a, b] = [luminance(one), luminance(other)]

  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

test('text and warnings read on every background', () => {
  for (const { back, text, tones } of Object.values(COLORS)) {
    // What WCAG asks of small text.
    expect(contrast(text, back) >= 7).toBe(true)
    for (const tone of Object.values(tones)) {
      expect(contrast(tone, back) >= 4.5).toBe(true)
    }
  }
})

test('the backgrounds of every offered pair stand apart', () => {
  let pair: ColorPair | undefined
  while ((pair = nextPair(pair))) {
    const [one, other] = pair
    expect(contrast(COLORS[one].back, COLORS[other].back) >= 4.5).toBe(true)
  }
})

test('a model without a weekly limit is not shown as 0%', () => {
  const limits = modelLimits(
    JSON.stringify({
      seven_day_opus: null,
      seven_day_sonnet: { utilization: 7, resets_at: 'x' },
      limits: [
        { kind: 'weekly_all', percent: 6, scope: null },
        {
          kind: 'weekly_scoped',
          percent: 0,
          scope: { model: { display_name: 'Fable' } },
        },
      ],
    }),
  )
  expect(limits.map(one => `${one.kind} ${one.percentUsed}`).join()).toBe(
    'seven_day_sonnet 7,seven_day_fable 0',
  )
})
