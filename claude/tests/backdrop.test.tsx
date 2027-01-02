import type { On } from 'claude-code'
import { expect, mock, test } from 'claude-code/testing'

import { FIRST_LIGHT, LIGHTS } from '../../shared/layout'
import { BACKDROPS, drawBackdrop, restAfter, setTime } from '../backdrop'
import { BACKDROP_HINT } from '../command'
import { BAND, BAND_PROPS, SCANNER, START, emptyBand, richSession, run } from './kit'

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

test('with the backdrop off the theme is left alone', async ($, on) => {
  const asked = session(on, false)
  await $.session.start(START)
  expect((await $.command.run(run('backdrop off'))).text).toBe('Backdrop: off')
  await $.command.run(run('cat'))
  expect(asked).toEqual([])
  expect((await $.command.run(run('backdrop'))).text).toBe('Backdrop: on')
  expect(asked).toEqual(['cat'])
})

test('the effect and the backdrop are switched apart, and both start on', async ($, on) => {
  const asked = session(on, undefined, {})
  await $.session.start(START)
  // Each is on, as switching it turns it off.
  expect((await $.command.run(run('effect'))).text).toBe('Effect: off')
  expect(asked).toEqual([FIRST_LIGHT])
  expect((await $.command.run(run('backdrop'))).text).toBe('Backdrop: off')
  expect(asked).toEqual([FIRST_LIGHT, 'clear'])
  expect((await $.command.run(run('effect'))).text).toBe('Effect: on')
  expect(asked).toEqual([FIRST_LIGHT, 'clear'])
})

test('an effect that was left off does not hide the backdrop', async ($, on) => {
  const asked = session(on, undefined, { layout: { ...SCANNER.layout, light: 'fire', hasEffect: false } })
  await $.session.start(START)
  expect(asked).toEqual(['fire'])
})

test('the backdrop follows the light, and is set anew if asked for again', async ($, on) => {
  const asked = session(on)
  await $.session.start(START)
  expect(asked).toEqual(['fire'])
  await $.command.run(run('penguin'))
  expect(asked).toEqual(['fire', 'penguin'])
  // Nothing about the light changed.
  await $.command.run(run('color amber blue'))
  expect(asked).toEqual(['fire', 'penguin'])
  // Another plugin may have set its theme since.
  await $.command.run(run('backdrop on'))
  expect(asked).toEqual(['fire', 'penguin', 'penguin'])
})

test('the backdrop follows a light that another session chose', async ($, on) => {
  const { clock } = richSession(on)
  let layout: Record<string, unknown> = { ...SCANNER.layout, light: 'fire' }
  on('store.get', (_, e) => ({ value: e.key === 'layout' ? layout : undefined }) as never)
  on('store.set', () => ({ value: { isSet: true } }) as never)
  emptyBand(on)
  on('command.register', () => ({ value: { command: 'zcar' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  const asked = themes(on)
  await $.session.start(START)
  await clock.settle()
  expect(asked).toEqual(['fire'])

  layout = { ...layout, light: 'penguin' }
  await clock.advance(10_000)
  await clock.settle()
  expect(asked).toEqual(['fire', 'penguin'])
  // As long as nothing changes, another plugin's theme is left to stand.
  await clock.advance(30_000)
  await clock.settle()
  expect(asked).toEqual(['fire', 'penguin'])

  layout = { ...layout, hasBackdrop: false }
  await clock.advance(10_000)
  await clock.settle()
  expect(asked).toEqual(['fire', 'penguin', 'clear'])
})

test('the command does not wait for a turn to end', async ($, on) => {
  richSession(on)
  mock.store(on)
  emptyBand(on)
  const immediate: unknown[] = []
  on('command.register', (_, e) => {
    immediate.push(e.immediate)

    return { value: { command: 'zcar' } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  themes(on)
  await $.session.start(START)
  expect(immediate).toEqual([true])
})

test('a scene goes on from any second, moving or still', () => {
  const scene = '<style>.a{animation:x 2s linear infinite}.b{animation-delay:-1s}.c{animation:y 9s linear -6s infinite}</style>'
  expect(setTime(scene, 2.5, true)).toBe(
    '<style>.a{animation:x 2s linear infinite;animation-delay:-2.5s}.b{animation-delay:-3.5s}.c{animation:y 9s linear -6s infinite;animation-delay:-8.5s}</style>',
  )
  expect(setTime(scene, 0, false)).toContain('.a{animation:x 2s linear infinite;animation-delay:0s;animation-play-state:paused}')
})

test('a scene comes to rest only where it may', () => {
  // The car, in sight from second 17 of its lap to second 6 of the next, and on its way back.
  expect([1, 10, 18, 23, 30].map(time => restAfter('kitt', time))).toEqual([1, 10.5, 18, 23, 30.5])
  expect(restAfter('fire', 3.3)).toBe(3.3)
  for (const light of LIGHTS) {
    const start = BACKDROPS[light].rest?.start ?? 0
    expect(restAfter(light, start)).toBe(start)
  }
})

test('the backdrop moves only while the session works, and then to where it may rest', async ($, on) => {
  const { clock } = richSession(on)
  mock.store(on, { layout: { ...SCANNER.layout, light: 'kitt' } })
  emptyBand(on)
  on('command.register', () => ({ value: { command: 'zcar' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  themes(on)
  await $.session.start(START)
  const scene = async () => {
    const ui = await $.ui.mount({ ...SITE, props: { ...PROPS, scene: 'kitt' } })
    const svg = await ui.find({ type: 'Svg' })
    await ui.unmount()
    const { source } = svg!.props as { source: string }

    return [source.includes('paused') ? 'still' : 'moving', /\.race\{[^}]*animation-delay:-?([\d.]+)s/.exec(source)?.[1]]
  }
  const work = async (isWorking: boolean) => {
    const ui = await $.ui.mount({ ...BAND, surface: 'desktop', props: { ...BAND_PROPS, isWorking } })
    await ui.unmount()
    await clock.settle()
  }

  expect(await scene()).toEqual(['still', '17'])
  await work(true)
  expect(await scene()).toEqual(['moving', '17'])
  // Out of sight ten seconds later, it first comes back.
  await clock.advance(10_000)
  await work(false)
  expect(await scene()).toEqual(['moving', '17'])
  await clock.advance(3000)
  expect(await scene()).toEqual(['moving', '17'])
  await clock.advance(1000)
  expect(await scene()).toEqual(['still', '30.5'])
  // Work that goes on in time keeps it moving.
  await work(true)
  await clock.advance(5000)
  await work(false)
  await work(true)
  await clock.advance(60_000)
  expect(await scene()).toEqual(['moving', '30.5'])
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

test('a part that changes its shape has the same steps in each, so that it never jumps', () => {
  const motions = Array.from(BACKDROPS.sebae.draw([]).matchAll(/@keyframes ([\w-]+)\{((?:[^{}]*\{[^{}]*\})+)\}/g))
  const shapes = motions
    .map(([, name, frames = '']) => [name, Array.from(frames.matchAll(/path\("([^"]+)"\)/g), ([, d = '']) => d.replace(/[^A-Z]+/g, ''))] as const)
    .filter(([, steps]) => steps.length > 0)
  // Trousers or a skirt with its folds and hem, and for both an arm, its cloth, five stripes and the hands.
  expect(shapes.length).toBe(22)
  expect(shapes.filter(([, steps]) => new Set(steps).size !== 1)).toEqual([])
})

for (const light of ['sebae', 'hourglass', 'volcano', 'ecg', 'battery', 'weather', 'sheep'] as const) test(`the figures of ${light} stand in the middle of the room beside the conversation`, () => {
  const style = BACKDROPS[light].draw([])
  expect(style).toContain('<g class="right">')
  /** How far the last rule for it that holds in this window moves a group. */
  const moved = (group: string, wide: number, high: number) => {
    let by = 0
    for (const [, query = '', x] of style.matchAll(new RegExp(`(?:@media ([^{}]+)\\{)?\\.${group}\\{transform:translateX\\((-?[\\d.]+)px\\)\\}`, 'g'))) {
      const holds = query.split(',').some(one => {
        const [, name, a, b] = /\(min-([\w-]+):([\d.]+)(?:px|\/([\d.]+))\)/.exec(one) ?? []
        if (name === undefined) return true

        return (name === 'width' ? wide : name === 'height' ? high : (wide / high) * Number(b)) >= Number(a)
      })
      if (holds) by = Number(x)
    }

    return by
  }
  for (const [wide, high] of [[2322, 1089], [1920, 1080], [2560, 1400], [1600, 1000], [1400, 1000]] as const) {
    const scale = Math.max(wide / 1600, high / 1000)
    const onScreen = (side: string) => wide / 2 + (moved(side, wide, high) + moved(`${side}>g`, wide, high) - 800) * scale
    // The app's sidebar is 287 wide, and the conversation 768.
    const middle = (287 + wide) / 2
    expect(Math.abs(onScreen('left') - (287 + middle - 384) / 2) < 25).toBe(true)
    expect(Math.abs(onScreen('right') - (middle + 384 + wide) / 2) < 25).toBe(true)
  }
})

test('the sign has the words on it, whatever they are', () => {
  expect(drawBackdrop('sign', ['a < b & c', '"안녕"'])).toMatch(/>a &lt; b &amp; c<.*>&quot;안녕&quot;</)
  expect(drawBackdrop('sign', ['other'])).toMatch(/>other</)
})
