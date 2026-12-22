import type { On } from 'claude-code'
import { expect, test } from 'claude-code/testing'

import type { Layout } from '../../shared/layout'
import { takeKey, setFocused } from '../pane'
import { register } from '../register'

type Event = Record<string, unknown>
type Hook = ($: unknown, e: Event, next: (e: Event) => unknown) => unknown

const PANE = { component: 'Pane', requestId: 'zcar-items' }

/**
 * The pane's own key and focus hooks, called directly: a test's engine raises
 * no `ui.key`.
 */
function openPane() {
  const hooks = new Map<string, Hook>()
  void register(
    ((name: string, ...rest: unknown[]) => {
      if (name === 'ui.key' || name === 'ui.focus') {
        hooks.set(name, rest.at(-1) as Hook)
      }
    }) as unknown as On,
    {} as never,
  )

  let layout: Layout | undefined
  const passed: unknown[] = []
  const moved: string[] = []
  const nothing = async () => undefined
  const $ = {
    clock: { now: async () => 0 },
    env: { get: nothing },
    process: { run: async () => ({ exitCode: 1, stdout: '' }) },
    session: {
      usage: async () => ({}),
      model: nothing,
      cwd: nothing,
      turns: nothing,
      version: async () => ({}),
    },
    settings: { read: async () => 'a status line of their own' },
    store: {
      get: async (key: string) => (key === 'layout' ? layout : undefined),
      set: async (key: string, value: Layout) => {
        if (key === 'layout') layout = value
      },
    },
    ui: {
      invalidate: () => undefined,
      focus: async ({ key }: { key: string }) => void moved.push(key),
    },
  }

  return {
    passed,
    moved,
    lineOf: (id: string) =>
      (layout?.lines.findIndex(line => (line as string[]).includes(id)) ?? -1) + 1,
    press: async (key: string, held: Event = {}) => {
      await hooks.get('ui.key')!($, { ...PANE, key, ...held }, e => {
        passed.push(e.key)

        return {}
      })
      // Choosing is not awaited by the hook, so let it finish.
      for (let i = 0; i < 50; i++) await Promise.resolve()
    },
    focus: (element: string, answer: Event = {}) =>
      hooks.get('ui.focus')!($, { ...PANE, element }, () => answer),
  }
}

test('keys walk the pane, choose with Space and otherwise stay in it', async () => {
  const { press, focus, moved, passed, lineOf } = openPane()

  // Nothing is focused yet: Space chooses nothing, an arrow takes the first.
  await press('space')
  expect(lineOf('model')).toBe(0)
  for (const key of ['down', 'down', 'right', 'tab']) await press(key)
  expect(moved.splice(0).join()).toBe('suggested,clear,own,colors')
  await press('tab', { shift: true })
  for (const key of ['left', 'up', 'up', 'down']) await press(key)
  expect(moved.splice(0).join()).toBe('own,clear,suggested,version,suggested')

  // A click moves where the arrows go on from; a refused move does not.
  await focus('model')
  await focus('version', { deny: 'no' })
  await press('down')
  expect(moved.splice(0).join()).toBe('effort')

  await focus('model')
  const lines: number[] = []
  for (const key of ['space', ' ', 'space', 'space']) {
    await press(key)
    lines.push(lineOf('model'))
  }
  expect(lines.join()).toBe('1,2,3,0')
  await focus('suggested')
  await press('space')
  expect([lineOf('model'), lineOf('context')].join()).toBe('1,2')
  await focus('clear')
  await press('space')
  expect(lineOf('model')).toBe(0)

  await press('x')
  expect(passed.length).toBe(0)
  await press('escape')
  await press('space', { ctrl: true })
  await press('up', { meta: true })
  expect(passed.join()).toBe('escape,space,up')
  expect(moved.length).toBe(0)
})

test('the arrows stop at the star only while it has a button', () => {
  const from = (stop: string, key: string, star: 'unstarred' | 'starred') => {
    setFocused(stop)

    return takeKey({ key }, star)
  }
  expect(from('language', 'down', 'unstarred')).toEqual({ move: 'star' })
  expect(from('star', 'space', 'unstarred')).toEqual({ press: 'star' })
  expect(from('language', 'down', 'starred')).toEqual({ move: 'model' })
  expect(from('model', 'up', 'starred')).toEqual({ move: 'language' })
})
