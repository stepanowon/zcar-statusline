import type { On } from 'claude-code'
import { expect, mock, test } from 'claude-code/testing'

import { ENGLISH, PANE, run, START } from './kit'

/** Stands for a release on GitHub and this copy's own manifest. */
const release = (
  on: On,
  released: string,
  stored: Record<string, unknown> = {},
) => {
  const fetched: string[] = []
  const toasts: string[] = []
  const clock = mock.clock(on, { now: 1_800_000_000_000 })
  mock.env(on, ENGLISH)
  mock.store(on, stored)
  on('command.register', () => ({ value: { command: 'zcar' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('ui.open', () => ({ value: { isPlaced: true } }) as never)
  on('fs.read', (_, e) => ({
    value: /plugin\.json$/.test(e.path) ? '{"version":"0.9.0"}' : '',
  }) as never)
  on('http.fetch', (_, e) => {
    fetched.push(e.url)
    const text = JSON.stringify({ version: released })

    return { value: { status: 200, ok: true, headers: {}, text } } as never
  })
  on('ui.toast', (_, e) => {
    toasts.push(e.text)

    return { value: undefined } as never
  })

  return { fetched, toasts, clock }
}

test('a newer release is toasted once and stays in the pane', async ($, on) => {
  const { fetched, toasts, clock } = release(on, '0.10.0')
  await $.session.start(START)
  await clock.settle()
  expect(fetched.filter(url => /plugin\.json$/.test(url)).length).toBe(1)
  expect(toasts.join()).toMatch(/v0\.10\.0 is out \(you have v0\.9\.0\)/)

  await $.command.run(run(''))
  await clock.settle()
  // Looked up within the day: neither fetched nor toasted again.
  expect(fetched.length).toBe(1)
  expect(toasts.length).toBe(1)

  const pane = await $.ui.mount(PANE)
  expect(await pane.find({ type: 'Text', text: /^v0\.10\.0 is out: \/plugin/ })).toBeDefined()
  await pane.unmount()
})

test('the same release, or a day-old look, asks GitHub as needed', async ($, on) => {
  const now = 1_800_000_000_000
  const { fetched, toasts, clock } = release(on, '0.9.0', {
    latest: { version: '0.9.0', checkedAt: now - 25 * 3_600_000 },
  })
  await $.session.start(START)
  await clock.settle()
  expect(fetched.length).toBe(1)
  expect(toasts.length).toBe(0)

  const pane = await $.ui.mount(PANE)
  expect(await pane.find({ type: 'Text', text: / is out: / })).toBeUndefined()
  await pane.unmount()
})

test('a look from well before the clock was set back asks GitHub again', async ($, on) => {
  const { fetched, clock } = release(on, '0.9.0', {
    latest: { version: '0.9.0', checkedAt: 1_800_000_000_000 + 25 * 3_600_000 },
  })
  await $.session.start(START)
  await clock.settle()
  expect(fetched.length).toBe(1)
})

test('a release already toasted in another session is not toasted again', async ($, on) => {
  const { toasts, clock } = release(on, '0.10.0', { notified: '0.10.0' })
  await $.session.start(START)
  await clock.settle()
  expect(toasts.length).toBe(0)
})
