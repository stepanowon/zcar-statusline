import { expect, mock, test } from 'claude-code/testing'

import { type Light, LIGHTS } from '../../shared/layout'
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
    const seen = new Set<string>()
    for (const [columns, rows] of [[80, 7], [81, 6], [80, 5], [20, 7]] as const) {
      for (let time = 0; time < 30; time += 0.7) {
        const lines = textOf(light, time, { columns, rows }).split('\n')
        expect(lines.length).toBe(rows)
        expect(lines.every(line => widthOf(line) === columns)).toBe(true)
        if (columns === 80 && rows === 7) seen.add(lines.join('\n'))
      }
    }
    expect(seen.size > 30).toBe(true)
    // It is out there most of the time.
    expect([...seen].filter(text => inked(text) > 2).length > seen.size * 0.7).toBe(true)
    // Only the words of the sign, and the cat in its dots, are more than ASCII.
    if (light !== 'sign' && light !== 'cat') {
      expect([...seen].every(text => /^[\n -~]*$/.test(text))).toBe(true)
    }
  })

  test(`${light} is drawn without color as well`, () => {
    const runs = draw(light, 2.5, { isColorless: true }).flat()
    expect(runs.every(({ color }) => color === undefined)).toBe(true)
    expect(runs.some(({ text }) => text.trim() !== '')).toBe(true)
  })
}

test('the cat is in the dots of the status line, and in lines without color', () => {
  const [dots, lines] = [false, true].map(isColorless =>
    Array.from({ length: 300 }, (_, i) => textOf('cat', i / 10, { isColorless })),
  )
  expect(dots!.some(text => /[▀▄█]/.test(text))).toBe(true)
  expect(dots!.some(text => text.includes('o o'))).toBe(false)
  expect(lines!.every(text => /^[\n -~]*$/.test(text))).toBe(true)
  expect(lines!.some(text => text.includes('o o'))).toBe(true)
  // The nose is as pink as there, whichever way it goes.
  const noses = new Set(
    Array.from({ length: 300 }, (_, i) => draw('cat', i / 10).flat())
      .flat()
      .filter(({ color, back }) => [color, back].includes('#ff7c96'))
      .map(({ text }) => text),
  )
  expect(noses.size).toBe(1)
})

test('the penguin keeps the color of its beak both ways, and its tail that of its body', () => {
  const colors = { '<_o': new Set<string>(), 'o_>': new Set<string>() }
  const tails = new Set<string>()
  for (let time = 0; time < 30; time += 0.1) {
    for (const runs of draw('penguin', time)) {
      const cells = runs.flatMap(({ text, color }) => Array.from(text, letter => ({ letter, color })))
      const text = cells.map(({ letter }) => letter).join('')
      for (const beak of ['<_o', 'o_>'] as const) {
        const at = text.indexOf(beak)
        if (at >= 0) colors[beak].add(cells[at + beak.indexOf(beak === '<_o' ? '<' : '>')]!.color!)
      }
      const tail = /<_{9}|_{9}>/.exec(text)
      if (tail) tails.add(cells[tail[0][0] === '<' ? tail.index : tail.index + 9]!.color!)
    }
  }
  expect(colors['<_o'].size).toBe(1)
  expect([...colors['<_o']]).toEqual([...colors['o_>']])
  expect(tails.size).toBe(1)
  expect(tails.has([...colors['o_>']][0]!)).toBe(false)
})

test('the stars do not touch the owl', () => {
  for (let time = 0; time < 30; time += 0.1) {
    expect(/[^ ]\+|\+[^ ]/.test(textOf('owl', time))).toBe(false)
  }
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
