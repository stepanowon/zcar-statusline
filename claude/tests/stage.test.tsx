import { expect, mock, test } from 'claude-code/testing'

import { PAINTS as POWER } from '../../shared/battery'
import { PAINTS as CAT } from '../../shared/cat'
import { PAINTS as PULSE } from '../../shared/ecg'
import { PAINTS as GLASS } from '../../shared/hourglass'
import { PAINTS as ROCK } from '../../shared/volcano'
import { PAINTS as KITT } from '../../shared/kitt'
import { type Light, LIGHTS } from '../../shared/layout'
import { PAINTS as OWL } from '../../shared/owl'
import { PAINTS as PENGUIN } from '../../shared/penguin'
import { PAINTS as PUPPY } from '../../shared/puppy'
import { hex } from '../../shared/rgb'
import { PAINTS as HANBOK } from '../../shared/sebae'
import { PAINTS as FLEECE } from '../../shared/sheep'
import { PAINTS as TRAIN } from '../../shared/train'
import { PAINTS as SKY } from '../../shared/weather'
import { drawStage } from '../stage'
import StageView from '../stage-view'
import { BAND, BAND_PROPS, emptyBand, richSession, run } from './kit'

const WORDS = 'one 안녕'
const wide = /\p{Emoji_Presentation}|[가-힣]/u
const widthOf = (text: string) =>
  Array.from(text).reduce((sum, letter) => sum + (wide.test(letter) ? 2 : 1), 0)
type Options = { columns?: number; rows?: number; isColorless?: boolean }
const draw = (light: Light, time: number, options: Options = {}) => {
  const { columns = 80, rows = 7, isColorless = false } = options

  return drawStage({ light, words: WORDS, isColorless }, time, columns, rows)
}
const textOf = (light: Light, time: number, options: Options = {}) =>
  draw(light, time, options)
    .map(runs => runs.map(({ text }) => text).join(''))
    .join('\n')
/** How much of the stage is taken. */
const inked = (text: string) => text.replace(/\s/g, '').length

for (const light of LIGHTS) {
  test(`${light} plays on the stage, and its rows stay as wide as it`, () => {
    const seen: string[] = []
    // With their colors, which may be all that changes in dots.
    const painted = new Set<string>()
    for (const [columns, rows] of [[80, 7], [81, 6], [80, 5], [20, 7]] as const) {
      for (let time = 0; time < 30; time += 0.7) {
        const lines = textOf(light, time, { columns, rows }).split('\n')
        expect(lines.length).toBe(rows)
        expect(lines.every(line => widthOf(line) === columns)).toBe(true)
        if (columns === 80 && rows === 7) {
          seen.push(lines.join('\n'))
          painted.add(JSON.stringify(draw(light, time, { columns, rows })))
        }
      }
    }
    expect(painted.size > 30).toBe(true)
    // It is out there most of the time.
    expect(seen.filter(text => inked(text) > 2).length > seen.length * 0.7).toBe(true)
    // Dots, but for the words of the sign.
    if (light !== 'sign') {
      expect(seen.every(text => /^[\n ▀▄█]*$/.test(text))).toBe(true)
    }
  })

  test(`${light} is drawn without color as well`, () => {
    for (const [columns, rows] of [[80, 7], [80, 5], [20, 7]] as const) {
      for (let time = 0; time < 30; time += 0.7) {
        const lines = textOf(light, time, { columns, rows, isColorless: true }).split('\n')
        expect(lines.length).toBe(rows)
        expect(lines.every(line => widthOf(line) === columns)).toBe(true)
        // The same dots, there or not: neither shades nor ASCII art.
        if (light !== 'sign') expect(lines.every(line => /^[ ▀▄█]*$/.test(line))).toBe(true)
      }
    }
    const runs = draw(light, 2.5, { isColorless: true }).flat()
    expect(runs.every(({ color }) => color === undefined)).toBe(true)
    expect(runs.some(({ text }) => text.trim() !== '')).toBe(true)
  })
}

test('the figures have the colors they have in the status line, whichever way they go', () => {
  const colorsOf = (light: Light, from: number) =>
    new Set(
      Array.from({ length: 100 }, (_, i) => draw(light, from + i / 10))
        .flat(2)
        .flatMap(({ color, back }) => [color, back]),
    )
  for (const [light, paints] of [
    ['cat', CAT],
    ['puppy', PUPPY],
    ['penguin', PENGUIN],
    ['owl', OWL],
    ['kitt', KITT],
    ['train', TRAIN],
    ['sebae', HANBOK],
    ['hourglass', GLASS],
    ['volcano', ROCK],
    ['ecg', PULSE],
    ['battery', POWER],
    ['weather', SKY],
    ['sheep', FLEECE],
  ] as const) {
    const seen = colorsOf(light, 0)
    // Not every part is out here, such as eyes shut in sleep.
    const shared = Object.values(paints).filter(rgb => seen.has(hex(rgb)))
    expect(shared.length >= Math.min(4, Object.keys(paints).length)).toBe(true)
  }
})

test('the stars do not touch the owl', () => {
  const stars = new Set(['#d9a030', '#7a5c24'])
  for (let time = 0; time < 30; time += 0.1) {
    // The dots from the top, two rows of them to a row of text.
    const dots = draw('owl', time).flatMap(runs => {
      const cells = runs.flatMap(({ text, color, back }) => Array.from(text, letter => ({ letter, color, back })))

      return [
        cells.map(({ letter, color }) => ('▀█'.includes(letter) ? color : undefined)),
        cells.map(({ letter, color, back }) => (letter === '▀' ? back : color)),
      ]
    })
    const touched = dots.some((row, y) =>
      row.some(
        (dot, x) =>
          stars.has(dot!) &&
          [-1, 0, 1].some(by => [-1, 0, 1].some(over => (by || over) && dots[y + by]?.[x + over])),
      ),
    )
    expect(touched).toBe(false)
  }
})

test('the sheep leaves the year behind it, and takes it along on its way back', () => {
  /** The dots of the year's gold in the rows over the grass where no horn is. */
  const goldAt = (time: number) =>
    draw('sheep', time)
      .flat()
      .reduce((sum, { text, color, back }) => sum + (color === '#f4c450' || back === '#f4c450' ? text.length : 0), 0)
  // It comes in, has gone past the year, and has been back.
  expect(goldAt(0)).toBe(0)
  expect(goldAt(6.5) > 60).toBe(true)
  expect(goldAt(13.3)).toBe(0)
})

const TERMINAL = { ...BAND, surface: 'terminal' } as const

test('the effect is on at first, tells how to turn it off, and stays off', async ($, on) => {
  richSession(on)
  // What an older version saved: a number of figures, which there is no more.
  mock.store(on, { layout: { lines: [['model']], light: 'cat', effect: 'heavy' } })
  emptyBand(on)
  const answer = async (args: string) => (await $.command.run(run(args))).text
  const heightOf = async (props = {}) => {
    const ui = await $.ui.mount({ ...TERMINAL, props: { ...BAND_PROPS, ...props } })
    const client = await ui.find({ type: 'Client', key: 'effect' })
    const hint = await ui.find({ type: 'Text', text: 'Toggle Effect : /zcar effect' })
    expect(Boolean(hint)).toBe(Boolean(client))
    // What others draw there stays.
    expect(await ui.find({ type: 'Text', text: 'no band' })).toBeDefined()
    await ui.unmount()

    return (client?.props as { height?: number } | undefined)?.height
  }

  // With the hint below it, eight rows at most.
  expect(await heightOf()).toBe(7)
  expect(await heightOf({ maxRows: 6 })).toBe(5)
  expect(await heightOf({ maxRows: 5 })).toBeUndefined()
  expect(await heightOf({ hasSurvey: true })).toBeUndefined()
  expect(await answer('effect')).toBe('Effect: off')
  expect(await heightOf()).toBeUndefined()
  expect(await answer('effect')).toBe('Effect: on')
  expect(await answer('effect off')).toBe('Effect: off')
  // Another change leaves it off.
  await answer('puppy')
  expect(await heightOf()).toBeUndefined()
  expect(await answer('effect on')).toBe('Effect: on')
  expect(await heightOf()).toBe(7)
})

test('the stage moves on its own', async ($, on) => {
  richSession(on)
  mock.store(on, { layout: { lines: [['model']], light: 'puppy' } })
  emptyBand(on)
  const ui = await $.ui.mount({ ...TERMINAL, props: BAND_PROPS })
  await ui.resize({ columns: 80, rows: 7, in: 'effect' })
  const read = async () =>
    (await ui.findAll({ type: 'Text', in: 'effect' })).map(({ text }) => text).join('\n')
  await ui.advance(3000)
  const before = await read()
  expect(before).toMatch(/\S/)
  await ui.advance(500)
  expect((await read()) === before).toBe(false)
  await ui.unmount()
})

test('the timer ends once a reloaded copy of the module takes over', () => {
  const timers = new Set<() => void>()
  let state: { show: { owner?: object; time: number } } | undefined
  const surface = {
    elements: { Box: 'Box', Text: 'Text' },
    columns: 80,
    rows: 7,
    isWindowFocused: true,
    isMotionReduced: false,
    get state() {
      return state
    },
    setState: (next: typeof state) => {
      state = next
    },
    every: (_: number, fn: () => void) => {
      timers.add(fn)

      return () => void timers.delete(fn)
    },
  }
  const draw = () =>
    StageView({ light: 'cat', words: WORDS, isColorless: true }, surface as never)
  const tick = () => [...timers].forEach(fn => fn())

  draw()
  draw()
  tick()
  expect(timers.size).toBe(1)
  expect(state!.show.time > 0).toBe(true)

  // What another copy does on its first draw, before it starts its own timer.
  state!.show.owner = {}
  const { time } = state!.show
  tick()
  expect(timers.size).toBe(0)
  expect(state!.show.time).toBe(time)
})

test('the figures are drawn seven times a second and the fire five, at their own speed', () => {
  const timers = new Set<{ ms: number; fn: () => void }>()
  let state: { show: { time: number } } | undefined
  let drawings = 0
  const surface = {
    elements: { Box: 'Box', Text: 'Text' },
    columns: 80,
    rows: 7,
    isWindowFocused: true,
    isMotionReduced: false,
    get state() {
      return state
    },
    setState: (next: typeof state) => {
      state = next
      drawings++
    },
    every: (ms: number, fn: () => void) => {
      const timer = { ms, fn }
      timers.add(timer)

      return () => void timers.delete(timer)
    },
  }
  const show = (light: Light) =>
    StageView({ light, words: WORDS, isColorless: false }, surface as never)
  const tick = () => [...timers].forEach(({ fn }) => fn())

  for (const light of LIGHTS) {
    show(light)
    // The timer of a figure drawn at another rate finds that it is done.
    tick()
    expect(timers.size).toBe(1)

    const rate = light === 'fire' ? 5 : 7
    expect(Math.round(1000 / [...timers][0]!.ms)).toBe(rate)
    const { time } = state!.show
    drawings = 0
    for (let i = 0; i < 10 * rate; i++) tick()
    expect(drawings).toBe(10 * rate)
    // The time of play keeps up with the clock.
    expect(Math.round(state!.show.time - time)).toBe(10)
  }

  // There and back between two ticks leaves one timer too.
  show('fire')
  show('cat')
  show('fire')
  tick()
  expect(timers.size).toBe(1)
})
