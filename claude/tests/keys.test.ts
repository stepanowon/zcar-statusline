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
 * no `ui.key`. Each write to the store takes the next of `delays`, in ticks,
 * and fails while `store.isFull`. `store.save` is another session's write, and
 * `store.beforeSet` runs once, right before this session's next one.
 */
function openPane(delays: number[] = []) {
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
  let version = 0
  const store = {
    isFull: false,
    beforeSet: undefined as (() => void) | undefined,
    read: () => layout,
    save: (change: Partial<Layout>) => {
      layout = { ...layout!, ...change }
      version++
    },
  }
  const toasts: string[] = []
  const passed: unknown[] = []
  const moved: string[] = []
  const nothing = async () => undefined
  const $ = {
    clock: { now: async () => 0 },
    env: { get: async (name: string) => (name === 'LANG' ? 'en_US' : undefined) },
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
      get: async (key: string, options?: Event) => {
        const value = key === 'layout' ? layout : undefined

        return options?.isVersioned ? { value, version } : value
      },
      set: async (key: string, value: Layout, options?: { ifVersion: number }) => {
        for (let left = delays.shift() ?? 0; left > 0; left--) await Promise.resolve()
        if (store.isFull) throw new Error('full')
        if (key !== 'layout') return undefined
        store.beforeSet?.()
        store.beforeSet = undefined
        const isSet = options === undefined || options.ifVersion === version
        if (isSet) {
          layout = value
          version++
        }

        return { isSet, version }
      },
    },
    ui: {
      invalidate: () => undefined,
      toast: (text: string) => void toasts.push(text),
      focus: async ({ key }: { key: string }) => void moved.push(key),
    },
  }

  return {
    store,
    toasts,
    passed,
    moved,
    lineOf: (id: string) =>
      (layout?.lines.findIndex(line => (line as string[]).includes(id)) ?? -1) + 1,
    line: (at: number) => layout?.lines[at - 1]?.join(' '),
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
  for (const key of ['space', ' ', 'space', 'space', 'space']) {
    await press(key)
    lines.push(lineOf('model'))
  }
  expect(lines.join()).toBe('1,2,3,4,0')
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

test('left and right move an item within its line, not the keyboard', async () => {
  const { press, focus, moved, passed, line } = openPane()
  await focus('suggested')
  await press('space')

  await focus('effort')
  await press('left')
  expect(line(1)).toBe('state effort model branch diff cwd')
  await press('left')
  expect(line(1)).toBe('effort state model branch diff cwd')
  await press('left')
  expect(line(1)).toBe('effort state model branch diff cwd')
  for (const key of ['right', 'right', 'right']) await press(key)
  expect(line(1)).toBe('state model branch effort diff cwd')
  expect(line(2)).toBe('context 5h 5h-reset week week-reset')

  // One that is off has no place to change, and keeps the keyboard.
  await focus('version')
  await press('right')
  expect(line(1)).toBe('state model branch effort diff cwd')
  expect(moved.length + passed.length).toBe(0)
})

test('a change by key that cannot be saved is told and taken back', async () => {
  const { press, focus, line, store, toasts } = openPane()
  await focus('suggested')
  await press('space')
  const before = line(1)
  expect(toasts.length).toBe(0)

  store.isFull = true
  // A button, an item's order and the language.
  await focus('clear')
  await press('space')
  await focus('model')
  await press('right')
  await focus('language')
  await press('space')
  expect(toasts.length).toBe(3)
  for (const text of toasts) expect(text).toMatch(/could not be saved/)

  // The next change starts from what the store still has.
  store.isFull = false
  await focus('effort')
  await press('left')
  expect(before).toBe('state model effort branch diff cwd')
  expect(line(1)).toBe('state effort model branch diff cwd')
  expect(toasts.length).toBe(3)
})

test("a change leaves another session's in place", async () => {
  const { press, focus, line, store } = openPane()
  await focus('suggested')
  await press('space')

  // Saved elsewhere since this session last read the store.
  store.save({ light: 'candle' })
  await focus('model')
  await press('right')
  expect(store.read()!.light).toBe('candle')
  expect(line(1)).toBe('state effort model branch diff cwd')

  // Saved elsewhere between this session's reading and writing.
  store.beforeSet = () => store.save({ isOwnHidden: true })
  await press('right')
  expect(store.read()!.isOwnHidden).toBe(true)
  expect(store.read()!.light).toBe('candle')
  expect(line(1)).toBe('state effort branch model diff cwd')
})

test('keys that come at once all count, however slow the store is', async () => {
  for (const delays of [[0, 40, 20, 0], [0, 0, 20, 40], [0, 20, 20, 20]]) {
    const { press, focus, line } = openPane(delays)
    await focus('suggested')
    await press('space')
    await focus('model')
    await Promise.all(['right', 'right', 'right'].map(key => press(key)))
    // Lets the writes still under way finish.
    for (let i = 0; i < 4; i++) await press('x')
    expect(line(1)).toBe('state effort branch diff model cwd')

    // What is kept in memory is no older than the store.
    await press('right')
    expect(line(1)).toBe('state effort branch diff cwd model')
  }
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
