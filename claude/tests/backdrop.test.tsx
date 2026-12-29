import type { On } from 'claude-code'
import { expect, mock, test } from 'claude-code/testing'

import { FIRST_LIGHT, LIGHTS } from '../../shared/layout'
import { BACKDROPS, drawBackdrop } from '../backdrop'
import { BACKDROP_HINT } from '../command'
import { SCANNER, START, emptyBand, richSession, run } from './kit'

const SITE = {
  plugin: 'zcar-statusline',
  component: 'Backdrop',
  surface: 'desktop',
  requestId: 'backdrop',
} as const
const PROPS = {
  scene: 'fire',
  plugin: 'zcar-statusline',
  glass: { blur: 14, opacity: 0.6 },
} as const

/** Stands for the engine's one theme, and tells what was asked of it. */
const themes = (on: On) => {
  const asked: string[] = []
  on('theme.set', (_, e) => {
    asked.push((e.backdrop as { scene: string }).scene)

    return { value: { isDrawn: true, requestId: 'backdrop' } } as never
  })
  on('theme.clear', () => {
    asked.push('clear')

    return { value: { isDrawn: false, reason: 'cleared' } } as never
  })

  return asked
}

const session = (
  on: On,
  hasBackdrop?: boolean,
  saved: Record<string, unknown> = { layout: { ...SCANNER.layout, light: 'fire', hasBackdrop } },
) => {
  richSession(on)
  mock.store(on, saved)
  emptyBand(on)
  on('command.register', () => ({ value: { command: 'zcar' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  return themes(on)
}

test('a new installation starts with the backdrop, until it is switched off', async ($, on) => {
  const asked = session(on, undefined, {})
  await $.session.start(START)
  expect(asked).toEqual([FIRST_LIGHT])
  expect((await $.command.run(run('backdrop'))).text).toBe('Backdrop: off')
  // Off is kept, whatever else is changed.
  await $.command.run(run('cat'))
  expect(asked).toEqual([FIRST_LIGHT, 'clear'])
})

test('settings saved without a backdrop leave the theme alone', async ($, on) => {
  const asked = session(on)
  await $.session.start(START)
  expect((await $.command.run(run('backdrop off'))).text).toBe('Backdrop: off')
  await $.command.run(run('cat'))
  expect(asked).toEqual([])
})

test('the backdrop is switched on and off', async ($, on) => {
  const asked = session(on)
  await $.session.start(START)
  expect((await $.command.run(run('backdrop'))).text).toBe('Backdrop: on')
  expect(asked.at(-1)).toBe('fire')
  expect((await $.command.run(run('backdrop'))).text).toBe('Backdrop: off')
  expect(asked.at(-1)).toBe('clear')
})

test('a backdrop left on is there in the next session, and follows the light', async ($, on) => {
  const asked = session(on, true)
  await $.session.start(START)
  expect(asked).toEqual(['fire'])
  await $.command.run(run('penguin'))
  expect(asked).toEqual(['fire', 'penguin'])
  // Nothing about the light changed.
  await $.command.run(run('color amber blue'))
  expect(asked).toEqual(['fire', 'penguin'])
})

test('only its own scenes are drawn', async ($, on) => {
  session(on)
  on('ui.render', { component: 'Backdrop' }, ($, e) => {
    const { Text } = $.ui.resolve(e)

    return <Text>another</Text>
  })
  for (const scene of LIGHTS) {
    const own = await $.ui.mount({ ...SITE, props: { ...PROPS, scene } })
    expect((await own.findAll({ type: 'Svg' })).length).toBe(1)
    await own.unmount()
  }
  for (const other of [{ scene: 'snow' }, { plugin: 'let-it-snow' }]) {
    const ui = await $.ui.mount({ ...SITE, props: { ...PROPS, ...other } })
    expect((await ui.findAll({ type: 'Svg' })).length).toBe(0)
    await ui.unmount()
  }
})

for (const light of LIGHTS) {
  test(`the scene of ${light} stays within what the desktop app draws`, () => {
    const scene = drawBackdrop(light, ['one'])
    // The app writes a still scene out longer than it came.
    expect(scene.length < 55_000).toBe(true)
    expect(/NaN|undefined|<image|data:/.test(scene)).toBe(false)
    // Each gradient and filter that is named is there.
    const named = Array.from(scene.matchAll(/url\(#(\w+)\)/g), ([, id]) => id)
    expect(named.filter(id => !scene.includes(`id="${id}"`))).toEqual([])
    expect(BACKDROPS[light].alt === '').toBe(false)
    // A low window cuts off the sky, and not the ground that the figures are on.
    for (const line of BACKDROP_HINT) expect(scene.includes(`>${line}</text>`)).toBe(true)
    expect(scene.includes('preserveAspectRatio="xMidYMax slice"')).toBe(true)
  })
}

test('the sign has the words on it, whatever they are', () => {
  expect(drawBackdrop('sign', ['a < b & c', '"안녕"'])).toMatch(/>a &lt; b &amp; c<.*>&quot;안녕&quot;</)
  expect(drawBackdrop('sign', ['other'])).toMatch(/>other</)
})
