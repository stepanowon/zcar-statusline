import { expect, mock, test } from 'claude-code/testing'

import { LIGHTS } from '../../shared/layout'
import { drawAir, effectProps, emptyAir, fitAir, stepAir, widthOf } from '../effects'
import { BAND, BAND_PROPS, emptyBand, richSession, run } from './kit'

/** The same numbers every time, spread over 0 to 1. */
const seeded = () => {
  let seed = 7

  return () => (seed = (seed * 16807) % 2147483647) / 2147483647
}

for (const light of LIGHTS) {
  test(`the effect of ${light} moves on and always fills its rows`, () => {
    const random = seeded()
    let air = fitAir(emptyAir(light), 60, 3, 5, random)
    const first = JSON.stringify(drawAir(air))
    for (let step = 0; step < 200; step++) {
      air = stepAir(air, 2, random)
      expect(air.particles.length).toBe(36)
      for (const runs of drawAir(air)) {
        const width = runs.reduce(
          (sum, { text }) => sum + (text.trim() ? widthOf(text) : text.length),
          0,
        )
        expect(width).toBe(60)
      }
    }
    expect(JSON.stringify(drawAir(air)) === first).toBe(false)
  })
}

test('there is more in the air at each level, and it goes faster at work', () => {
  const cells = (['light', 'normal', 'heavy', 'storm'] as const).map(
    level => effectProps('cat', level, 0, false, false).cells,
  )
  expect([...cells].sort((a, b) => b - a)).toEqual(cells)
  const speed = (heat: number) => effectProps('cat', 'normal', heat, false, false).speed
  expect(speed(1) > speed(0.75) && speed(0.75) > speed(0)).toBe(true)
})

const UNDERLAY = {
  plugin: 'zcar-statusline',
  component: 'Underlay',
  surface: 'terminal',
  requestId: 'site:underlay',
  props: { columns: 80, rows: 24, isWorking: false, view: {} },
} as const

test('/zcar effect turns the effect on and off, and keeps its level', async ($, on) => {
  richSession(on)
  mock.store(on, { layout: { lines: [['model']], light: 'cat' } })
  emptyBand(on)
  on('ui.render', { component: 'Underlay' }, ($, e) => $.ui.resolve(e).Box({}))
  const answer = async (args: string) => (await $.command.run(run(args))).text
  const isShown = async () => {
    const ui = await $.ui.mount({ ...BAND, surface: 'terminal', props: BAND_PROPS })
    const client = await ui.find({ type: 'Client', key: 'effect' })
    // What others draw there stays.
    expect(await ui.find({ type: 'Text', text: 'no band' })).toBeDefined()
    await ui.unmount()
    const under = await $.ui.mount(UNDERLAY)
    expect(Boolean(await under.find({ type: 'Client', key: 'effect' }))).toBe(Boolean(client))
    await under.unmount()

    return Boolean(client)
  }

  expect(await isShown()).toBe(false)
  expect(await answer('effect')).toBe('Effect: normal')
  expect(await isShown()).toBe(true)
  expect(await answer('effect heavy')).toBe('Effect: heavy')
  expect(await answer('effect')).toBe('Effect: off')
  expect(await isShown()).toBe(false)
  expect(await answer('effect on')).toBe('Effect: heavy')
  expect(await isShown()).toBe(true)
})

test('the effect is drawn, and follows the light', async ($, on) => {
  richSession(on)
  mock.store(on, { layout: { lines: [['model']], light: 'cat' } })
  emptyBand(on)
  on('ui.render', { component: 'Underlay' }, ($, e) => $.ui.resolve(e).Box({}))
  await $.command.run(run('effect storm'))
  for (const [light, glyph] of [['cat', /🐾|🧶|🐟/u], ['puppy', /🎾|🦴|🐾/u]] as const) {
    await $.command.run(run(light))
    const ui = await $.ui.mount(UNDERLAY)
    await ui.resize({ columns: 80, rows: 24, in: 'effect' })
    const read = async () =>
      (await ui.findAll({ type: 'Text', in: 'effect' })).map(({ text }) => text).join('\n')
    const before = await read()
    expect(before).toMatch(glyph)
    await ui.advance(1000)
    expect((await read()) === before).toBe(false)
    await ui.unmount()
  }
})
