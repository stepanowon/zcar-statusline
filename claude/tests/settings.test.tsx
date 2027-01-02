import type { On } from 'claude-code'
import { expect, mock, test } from 'claude-code/testing'

import {
  BAND,
  BAND_PROPS,
  drawOwn,
  emptyBand,
  ENGLISH,
  PANE,
  PROPS,
  richSession,
  run,
  SCANNER,
  SITE,
  START,
} from './kit'

/** A saved layout whose store cannot be read while `lock.isOn`. */
const lockedStore = (on: On) => {
  const lock = { isOn: true }
  const saved = {
    layout: {
      lines: [['turns'], ['cwd', 'model'], [], []],
      isOwnHidden: true,
      light: 'candle',
      colors: ['teal', 'pink'],
    } as Record<string, unknown>,
  }
  const toasts: string[] = []
  on('store.get', (_, e) => {
    if (e.key !== 'layout') return { value: undefined } as never

    return (
      lock.isOn ? { deny: 'locked' } : { value: saved.layout, version: 1 }
    ) as never
  })
  on('store.set', (_, e) => {
    if (e.key === 'layout') saved.layout = e.value as never

    return { value: e.ifVersion && { isSet: true, version: 1 } } as never
  })
  on('ui.toast', (_, e) => {
    toasts.push(e.text)

    return { value: undefined } as never
  })

  return { lock, saved, toasts }
}

test('a command keeps the saved layout when it cannot be read', async ($, on) => {
  richSession(on)
  const { lock, saved } = lockedStore(on)
  drawOwn(on)
  const before = saved.layout

  for (const args of ['fire', 'color amber blue', 'model', 'off']) {
    const { text } = await $.command.run(run(args))
    expect(text).toMatch(/could not be read, so nothing was changed/)
  }
  expect(saved.layout).toBe(before)

  // Read again, it is changed in the one thing asked for.
  lock.isOn = false
  expect((await $.command.run(run('fire'))).text).toMatch(/campfire is lit/)
  expect(saved.layout).toEqual({ ...before, light: 'fire' })

  // Even once known: another session may have changed it since.
  lock.isOn = true
  expect((await $.command.run(run('scanner'))).text).toMatch(/could not be read/)
  expect(saved.layout).toEqual({ ...before, light: 'fire' })
})

test('the pane keeps the saved layout when it cannot be read', async ($, on) => {
  richSession(on)
  const { lock, saved, toasts } = lockedStore(on)
  drawOwn(on)
  const before = saved.layout

  await $.command.run(run(''))
  const pane = await $.ui.mount(PANE)
  await pane.press({ key: 'clear' })
  expect(saved.layout).toBe(before)
  expect(toasts.join()).toMatch(/could not be read, so nothing was changed/)

  lock.isOn = false
  await pane.press({ key: 'own' })
  expect(saved.layout).toEqual({ ...before, isOwnHidden: false })
  expect(toasts.length).toBe(1)
  await pane.unmount()
})

test('an unknown item is refused and changes nothing', async ($, on) => {
  richSession(on)
  mock.store(on, { layout: { lines: [['model']], isOwnHidden: false } })
  drawOwn(on)

  const { text } = await $.command.run(run('model nope'))
  expect(text).toMatch(/Unknown item: nope/)
})

test('the pane moves an item and hides the own status line', async ($, on) => {
  richSession(on)
  mock.store(on)
  drawOwn(on)
  await $.command.run(run(''))

  const pane = await $.ui.mount(PANE)
  expect(
    await pane.find({ type: 'Text', text: /\[1\] 1st line → \[2\] → \[3\] → \[4\] tok\/s → off$/ }),
  ).toBeDefined()
  expect(
    await pane.find({ type: 'Link', text: /Star zcar-statusline on GitHub/ }),
  ).toBeDefined()
  await pane.press({ key: 'version' })
  await pane.press({ key: 'own' })
  expect(await pane.find({ type: 'Text', text: /^v2\.1\.348$/ })).toBeDefined()
  await pane.unmount()

  const ui = await $.ui.mount({ ...SITE, props: PROPS })
  expect(await ui.find({ type: 'Text', text: /v2\.1\.348/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /my own status/ })).toBeUndefined()
  await ui.unmount()
})

test('the pane says when the band had no room for a line', async ($, on) => {
  richSession(on)
  mock.store(on)
  emptyBand(on)
  await $.command.run(run('model / 5h / week'))
  const band = await $.ui.mount({
    ...BAND,
    surface: 'desktop',
    props: { ...BAND_PROPS, maxRows: 2 },
  })
  await band.unmount()

  await $.command.run(run(''))
  const pane = await $.ui.mount(PANE)
  expect(
    await pane.find({ type: 'Text', text: /^No room for 2 line/ }),
  ).toBeDefined()
  await pane.unmount()
})

test('the command names every light in its hint', async ($, on) => {
  const hints: (string | undefined)[] = []
  const clock = mock.clock(on)
  mock.env(on, ENGLISH)
  mock.store(on, SCANNER)
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('command.register', (_, e) => {
    hints.push(e.argumentHint)

    return { value: { command: 'zcar' } }
  })
  await $.session.start(START)
  await clock.settle()
  expect(hints).toEqual([
    '[model effort / context 5h | default | off | scanner | kitt (car) | fire | candle | wave | rocket | penguin | cat | puppy | owl | coffee | fish | train | sebae (bow) | hourglass | volcano | ecg | battery | weather | sheep | sign one / two | color amber blue | effect off | backdrop off | notify on | lang en]',
  ])
})
