import { expect, mock, test } from 'claude-code/testing'

import { type Light, LIGHTS } from '../../shared/layout'
import { drawStage, stageProps } from '../stage'
import { BAND, BAND_PROPS, emptyBand, richSession, run } from './kit'

const WORDS = 'one 안녕'
const wide = /\p{Emoji_Presentation}|[가-힣]/u
const widthOf = (text: string) =>
  Array.from(text).reduce((sum, letter) => sum + (wide.test(letter) ? 2 : 1), 0)
const draw = (light: Light, time: number, { count = 1, columns = 80, rows = 4, isColorless = false } = {}) =>
  drawStage({ light, count, words: WORDS, isColorless }, time, columns, rows)
const textOf = (light: Light, time: number, options = {}) =>
  draw(light, time, options)
    .map(runs => runs.map(({ text }) => text).join(''))
    .join('\n')
/** How much of the stage is taken. */
const inked = (text: string) => text.replace(/\s/g, '').length

for (const light of LIGHTS) {
  test(`${light} plays on the stage, and its rows stay as wide as it`, () => {
    const seen = new Set<string>()
    for (const [columns, rows, count] of [[80, 4, 1], [80, 3, 5], [20, 4, 3]] as const) {
      for (let time = 0; time < 30; time += 0.7) {
        const lines = textOf(light, time, { columns, rows, count }).split('\n')
        expect(lines.length).toBe(rows)
        expect(lines.every(line => widthOf(line) === columns)).toBe(true)
        if (columns === 80 && count === 1) seen.add(lines.join('\n'))
      }
    }
    expect(seen.size > 30).toBe(true)
    // It is out there most of the time.
    expect([...seen].filter(text => inked(text) > 2).length > seen.size * 0.7).toBe(true)
  })

  test(`${light} is drawn without color as well`, () => {
    const runs = draw(light, 2.5, { isColorless: true }).flat()
    expect(runs.every(({ color, back }) => color === undefined && back === undefined)).toBe(true)
    expect(runs.some(({ text }) => text.trim() !== '')).toBe(true)
  })
}

test('more figures come out at each level, and they are faster at work', () => {
  const props = (level: 'light' | 'normal' | 'heavy' | 'storm', heat = 0) =>
    stageProps('cat', level, heat, WORDS, false)
  const counts = (['light', 'normal', 'heavy', 'storm'] as const).map(level => props(level).count)
  expect(counts).toEqual([1, 2, 3, 5])
  expect(props('light', 1).pace > props('light', 0).pace).toBe(true)
  expect(inked(textOf('fish', 9, { count: 5 })) > inked(textOf('fish', 9))).toBe(true)
})

const TERMINAL = { ...BAND, surface: 'terminal' } as const

test('/zcar effect calls the figures out and back, and keeps their number', async ($, on) => {
  richSession(on)
  mock.store(on, { layout: { lines: [['model']], light: 'cat' } })
  emptyBand(on)
  const answer = async (args: string) => (await $.command.run(run(args))).text
  const isShown = async (props = {}) => {
    const ui = await $.ui.mount({ ...TERMINAL, props: { ...BAND_PROPS, ...props } })
    const client = await ui.find({ type: 'Client', key: 'effect' })
    // What others draw there stays.
    expect(await ui.find({ type: 'Text', text: 'no band' })).toBeDefined()
    await ui.unmount()

    return Boolean(client)
  }

  expect(await isShown()).toBe(false)
  expect(await answer('effect')).toBe('Effect: light')
  expect(await isShown()).toBe(true)
  expect(await isShown({ maxRows: 2 })).toBe(false)
  expect(await isShown({ hasSurvey: true })).toBe(false)
  expect(await answer('effect heavy')).toBe('Effect: heavy')
  expect(await answer('effect')).toBe('Effect: off')
  expect(await isShown()).toBe(false)
  expect(await answer('effect on')).toBe('Effect: heavy')
  expect(await isShown()).toBe(true)
})

test('the stage moves on its own', async ($, on) => {
  richSession(on)
  mock.store(on, { layout: { lines: [['model']], light: 'puppy' } })
  emptyBand(on)
  await $.command.run(run('effect'))
  const ui = await $.ui.mount({ ...TERMINAL, props: BAND_PROPS })
  await ui.resize({ columns: 80, rows: 4, in: 'effect' })
  const read = async () =>
    (await ui.findAll({ type: 'Text', in: 'effect' })).map(({ text }) => text).join('\n')
  await ui.advance(3000)
  const before = await read()
  expect(before).toMatch(/[▀▄]/)
  await ui.advance(500)
  expect((await read()) === before).toBe(false)
  await ui.unmount()
})
