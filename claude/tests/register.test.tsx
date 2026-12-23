import type { On } from 'claude-code'
import { type Engine, expect, mock, test } from 'claude-code/testing'

import { COLORS, DEFAULT_COLORS } from '../../shared/colors'
import { GIT_ENV } from '../../shared/git'
import { SUGGESTED } from '../../shared/layout'
import { hex } from '../../shared/rgb'
import { color } from '../../shared/scanner'
import { tintRgb } from '../../shared/tint'

/** Which of red, green and blue is strongest in a `#rrggbb` color. */
function strongest(hex: string | undefined) {
  const [r, g, b] = [1, 3, 5].map(at => parseInt(hex!.slice(at, at + 2), 16))

  return r! > g! && r! > b! ? 'red' : g! > b! ? 'green' : 'blue'
}

/** The words the tests look for, whatever the machine's language is. */
const ENGLISH = { LANG: 'en_US.UTF-8' }
const SITE = {
  plugin: 'zcar-statusline',
  component: 'StatusLine',
  surface: 'terminal',
  requestId: 'status-line',
} as const
const PROPS = {
  text: 'my own status',
  isManaged: false,
  isWorking: false,
  maxRows: 5,
  columns: 100,
}
const STEP = { turnId: 't', index: 0, model: 'm', messageCount: 1 }
const USAGE = {
  model: 'm',
  input_tokens: 1000,
  cache_creation_input_tokens: 2000,
  cache_read_input_tokens: 900000,
  output_tokens: 500,
}

/** The store of one who chose the plain scanner, and nothing else. */
const SCANNER = {
  layout: { lines: SUGGESTED, light: 'scanner', colors: DEFAULT_COLORS },
}

/** Stands for the engine drawing the person's own status line. */
const drawOwn = (on: On) =>
  on('ui.render', { component: 'StatusLine' }, ($, e) => {
    const { Text } = $.ui.resolve(e)

    return <Text>{e.props.text}</Text>
  })

const row = (id: string, output_tokens: number) =>
  `${JSON.stringify({ message: { id, usage: { output_tokens } } })}\n`

const FILES: Record<string, string> = {
  '/p/s.jsonl': row('a', 1) + row('a', 4000) + '{"type":"user"}\n',
  '/p/s/subagents/agent-1.jsonl': row('b', 500),
}

/** Windows hands paths on as `C:\\p\\s.jsonl`. */
const file = (files: Record<string, string>, path: string) =>
  files[path.replace(/^[A-Z]:/, '').replaceAll('\\', '/')] ?? ''

/** Stands for a session with an earlier response and a subagent's. */
const earlierSession = (
  on: On,
  files = FILES,
  isLocked: (path: string) => boolean = () => false,
) => {
  mock.store(on, SCANNER)
  on('command.register', () => ({ value: { command: 'zcar' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('session.info', () => ({ value: { transcriptPath: '/p/s.jsonl' } }) as never)
  on('session.usage', () => ({
    value: {
      startedAt: 0,
      context: {},
      rateLimits: [],
      cost: { usd: 1.234 },
    },
  }) as never)
  on('fs.exists', () => ({ value: true }))
  on('fs.stat', (_, e) => {
    if (isLocked(e.path)) throw new Error('locked')

    return {
      value: { kind: 'file', size: file(files, e.path).length },
    } as never
  })
  on('fs.read', (_, e) => ({ value: file(files, e.path) }) as never)
  on('fs.list', () => ({ value: [{ name: 'agent-1.jsonl' }] }) as never)
}

test('usage shows as a rate, then leaves after five seconds', async ($, on) => {
  const clock = mock.clock(on)
  mock.env(on, ENGLISH)
  drawOwn(on)
  earlierSession(on)
  on('turn.step', async function* (_, e) {
    yield { kind: 'text', index: 0, text: 'x'.repeat(400), ref: 1 } as const
    yield { kind: 'stop', stopReason: 'end_turn', usage: USAGE, ref: 2 } as const

    return {
      turnId: e.turnId,
      index: e.index,
      answer: '',
      toolUses: [],
      stopReason: 'end_turn',
      usage: USAGE,
    } as const
  })

  const shown = async (pattern: RegExp) => {
    const ui = await $.ui.mount({ ...SITE, props: PROPS })
    const found = await ui.find({ type: 'Text', text: pattern })
    await ui.unmount()

    return found !== undefined
  }

  expect(await shown(/idle/)).toBe(true)
  expect(await shown(/my own status/)).toBe(true)
  expect(await shown(/^\[▄{24}\]$/)).toBe(true)

  // Earlier usage is read back, a response's repeated rows counted once.
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await clock.settle()
  expect(await shown(/ total 4\.5k tok  ~\$1\.23 $/)).toBe(true)

  const kinds: string[] = []
  for await (const chunk of $.turn.step(STEP)) kinds.push(chunk.kind)
  expect(kinds.join()).toBe('text,stop')

  // (1000 + 2000 + 500) / 5s: the estimate is corrected, cache reads left out.
  await clock.advance(1000)
  expect(await shown(/700 tok\/s  total 908\.0k tok  ~\$1\.23 $/)).toBe(true)

  await clock.advance(3500)
  expect(await shown(/700 tok\/s/)).toBe(true)

  await clock.advance(1000)
  expect(await shown(/700 tok\/s/)).toBe(false)

  await clock.advance(5000)
  expect(await shown(/idle/)).toBe(true)
})

test('with no row to spare the own status line stays', async ($, on) => {
  mock.env(on, ENGLISH)
  mock.store(on)
  drawOwn(on)
  const ui = await $.ui.mount({ ...SITE, props: { ...PROPS, maxRows: 1 } })
  expect(await ui.find({ type: 'Text', text: /my own status/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /idle/ })).toBeDefined()
  await ui.unmount()

  const none = await $.ui.mount({ ...SITE, props: { ...PROPS, maxRows: 0 } })
  expect(await none.find({ type: 'Text', text: /my own status/ })).toBeDefined()
  expect(await none.find({ type: 'Text', text: /idle/ })).toBeUndefined()
  await none.unmount()
})

test('a new installation starts with the car, saved settings keep their light', async ($, on) => {
  mock.env(on, ENGLISH)
  mock.store(on)
  drawOwn(on)
  const shows = async (text: RegExp) => {
    const ui = await $.ui.mount({ ...SITE, props: { ...PROPS, text: null } })
    const found = await ui.find({ type: 'Text', text })
    await ui.unmount()

    return found !== undefined
  }
  // The car's rows are 19 columns wide, the scanner's lamps stand in brackets.
  expect(await shows(/^[ ▀-▟]{19}$/)).toBe(true)
  expect(await shows(/^\[▄{24}\]$/)).toBe(false)

  for (const name of ['kitt', 'car', 'scanner2']) {
    await $.command.run(run('scanner'))
    expect(await shows(/^[ ▀-▟]{19}$/)).toBe(false)
    expect(await shows(/^\[▄{24}\]$/)).toBe(true)
    await $.command.run(run(name))
    expect(await shows(/^[ ▀-▟]{19}$/)).toBe(true)
  }
})

test('settings from before there was a light keep the scanner', async ($, on) => {
  mock.env(on, ENGLISH)
  mock.store(on, { layout: { lines: [['model']], isOwnHidden: false } })
  drawOwn(on)
  const ui = await $.ui.mount({ ...SITE, props: PROPS })
  expect(await ui.find({ type: 'Text', text: /\[▄{24}\]/ })).toBeDefined()
  await ui.unmount()
})

test('NO_COLOR draws the lamps as shades', async ($, on) => {
  mock.env(on, { ...ENGLISH, NO_COLOR: '1' })
  mock.store(on, SCANNER)
  drawOwn(on)
  const ui = await $.ui.mount({ ...SITE, props: PROPS })
  expect(await ui.find({ type: 'Text', text: /\[·{24}\]/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /▄/ })).toBeUndefined()
  await ui.unmount()
})

/** Stands for a session whose every figure is known. */
const richSession = (
  on: On,
  settings: object = {},
  env: object = {},
  isOffline = false,
) => {
  const NOW = 1_800_000_000_000
  const iso = (ms: number) => new Date(NOW + ms).toISOString()
  const ran: string[] = []
  /** What each command was run under. */
  const envs: unknown[] = []
  const session = { model: 'claude-opus-5-5' }

  const clock = mock.clock(on, { now: NOW })
  mock.env(on, { ...ENGLISH, HOME: '/home/me', ...env })
  on('session.model', () => ({ value: session.model }) as never)
  on('session.cwd', () => ({ value: '/home/me/app' }) as never)
  on('session.turns', () => ({ value: 3 }) as never)
  on('session.version', () => ({ value: { version: '2.1.348' } }) as never)
  on('settings.read', () => ({ value: { effortLevel: 'high', ...settings } }) as never)
  on('session.usage', () => ({
    value: {
      startedAt: NOW - 5 * 60_000,
      context: { tokens: 46_000, window: 200_000, percent: 23 },
      rateLimits: [
        { kind: 'five_hour', percentUsed: 86, resetsAt: iso(88 * 60_000) },
        { kind: 'seven_day', percentUsed: 5, resetsAt: iso(76 * 3_600_000) },
      ],
    },
  }) as never)
  on('process.run', (_, e) => {
    ran.push(e.argv.join(' '))
    envs.push(e.init?.env)
    const stdout = e.argv.includes('diff')
      ? ' 2 files changed, 81 insertions(+), 45 deletions(-)\n'
      : e.argv.includes('config')
        ? 'system\tfilter.lfs.clean\nlocal\tfilter.probe.clean\n'
        : 'main\n'

    return { value: { exitCode: 0, stdout, stderr: '' } } as never
  })
  on('session.authorize', () => ({
    value: { handle: 'h', kind: 'bearer' },
  }) as never)
  on('http.fetch', (_, e) => {
    ran.push(e.url)
    if (isOffline) throw new Error('offline')
    const text = JSON.stringify({ seven_day_opus: { utilization: 12 } })

    return { value: { status: 200, ok: true, headers: {}, text } } as never
  })
  on('ui.open', () => ({ value: { isPlaced: true } }) as never)

  return { ran, envs, clock, session }
}

const run = (args: string) => ({
  command: 'zcar',
  args,
  origin: { kind: 'composer' } as const,
  presentation: { isFullscreen: false, columns: 100 },
})

const PANE = {
  plugin: 'zcar-statusline',
  component: 'Pane',
  surface: 'terminal',
  requestId: 'zcar-items',
  props: {
    title: 'Status line',
    isFocused: true,
    bodyColumns: 60,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 30 },
    view: {},
  },
} as const

test('chosen items are drawn on their lines', async ($, on) => {
  const { ran } = richSession(on)
  // Saved without colors, so they stay off.
  mock.store(on, { layout: { lines: [], isOwnHidden: false } })
  drawOwn(on)

  await $.command.run(run('model effort branch diff cwd / 5h 5h-reset week-opus'))
  const ui = await $.ui.mount({ ...SITE, props: PROPS })
  const has = async (text: RegExp) =>
    (await ui.find({ type: 'Text', text })) !== undefined

  expect(
    await has(/^Opus 5\.5 \| effort high \| git main \| \+81 -45 \| ~\/app$/),
  ).toBe(true)
  expect(await has(/^5h 86% \| 5h reset 1h 28m \| week opus 12%$/)).toBe(true)
  expect(await has(/my own status/)).toBe(true)
  // Three git commands and one request, whose answer is kept.
  expect(ran.length).toBe(4)
  // The diff blanks the repository's filter, and leaves the person's own.
  const diff = ran.find(argv => argv.includes(' diff '))
  expect(diff).toContain('-c filter.probe.clean= ')
  expect(diff).not.toContain('filter.lfs')
  await $.command.run(run('week-opus / model'))
  expect(ran.length).toBe(4)
  await $.command.run(run('model / week-opus'))
  await ui.unmount()

  // One row beside the own status line and the scanner: one line fits.
  const tight = await $.ui.mount({ ...SITE, props: { ...PROPS, maxRows: 3 } })
  expect(await tight.find({ type: 'Text', text: /Opus/ })).toBeDefined()
  expect(await tight.find({ type: 'Text', text: /week opus/ })).toBeUndefined()
  await tight.unmount()
})

test('git may fetch nothing for the items', async ($, on) => {
  const { envs } = richSession(on)
  mock.store(on)
  drawOwn(on)

  await $.command.run(run('branch diff'))
  // The branch, the config and the diff.
  expect(envs.length).toBe(3)
  for (const env of envs) expect(env).toMatchObject(GIT_ENV)
})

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

/** Stands for GitHub's CLI: the status it gets for a look and for a star. */
const github = (on: On, look: number | undefined, put = 204) => {
  const asked: string[] = []
  const clock = mock.clock(on)
  mock.env(on, ENGLISH)
  earlierSession(on)
  on('ui.open', () => ({ value: { isPlaced: true } }) as never)
  on('ui.focus', () => ({}) as never)
  on('process.run', (_, e) => {
    if (e.argv[0] !== 'gh') throw new Error('not found: git')
    const method = e.argv[e.argv.indexOf('-X') + 1]!
    asked.push(method)
    if (look === undefined) throw new Error('not found: gh')
    const status = method === 'PUT' ? put : look

    return {
      value: {
        exitCode: status === 204 ? 0 : 1,
        stdout: `HTTP/2.0 ${status} Any\r\n`,
        stderr: '',
      },
    } as never
  })

  return { asked, clock }
}

test('the star is added by its button alone, then thanked for', async ($, on) => {
  const { asked, clock } = github(on, 404)
  await $.command.run(run(''))
  await clock.settle()

  const pane = await $.ui.mount(PANE)
  for (const key of ['suggested', 'light', 'clear']) await pane.press({ key })
  expect(asked.join()).toBe('GET')

  await pane.press({ key: 'star' })
  await clock.settle()
  expect(asked.join()).toBe('GET,PUT')
  expect(await pane.find({ type: 'Text', text: /Starred, thank you!/ })).toBeDefined()
  expect(await pane.find({ type: 'Button', key: 'star' })).toBeUndefined()
  await pane.unmount()
})

for (const [name, look, put, text, presses] of [
  ['one who has starred is thanked', 204, 204, /Starred, thank you!/, false],
  ['without the CLI there is the link', undefined, 204, /Like it\?/, false],
  ['without a login there is the link', 401, 204, /Like it\?/, false],
  ['a refused star leaves the link', 404, 403, /That did not work/, true],
] as const) {
  test(name, async ($, on) => {
    const { clock } = github(on, look, put)
    await $.command.run(run(''))
    await clock.settle()

    const pane = await $.ui.mount(PANE)
    if (presses) {
      await pane.press({ key: 'star' })
      await clock.settle()
    }
    expect(await pane.find({ type: 'Text', text })).toBeDefined()
    expect(await pane.find({ type: 'Button', key: 'star' })).toBeUndefined()
    expect((await pane.find({ type: 'Link' })) !== undefined).toBe(look !== 204)
    await pane.unmount()
  })
}

test('the suggested items stand in for a missing status line', async ($, on) => {
  const { ran } = richSession(on)
  mock.store(on)
  await $.command.run(run(''))

  const ui = await $.ui.mount({ ...SITE, props: { ...PROPS, text: null } })
  expect(await ui.find({ type: 'Text', text: /^ Opus 5\.5  effort/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /^ ctx 46\.0k/ })).toBeDefined()
  // The account is not asked; the release check alone goes out.
  expect(
    ran.some(one => one.startsWith('https:') && !/\/plugin\.json$/.test(one)),
  ).toBe(false)
  await ui.unmount()
})

test('an own status line is not added to unasked', async ($, on) => {
  richSession(on, { statusLine: { type: 'command', command: 'mine' } })
  mock.store(on)
  drawOwn(on)
  await $.command.run(run(''))

  const ui = await $.ui.mount({ ...SITE, props: PROPS })
  expect(await ui.find({ type: 'Text', text: /my own status/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /Opus/ })).toBeUndefined()
  await ui.unmount()
})

test('the effort is the last one the model ran at, then what is set', async ($, on) => {
  const { session } = richSession(on, { effortLevel: undefined })
  mock.store(on, {
    layout: { lines: [['effort']], isOwnHidden: true },
    efforts: { 'Opus 5.5': 'medium' },
  })
  on('command.run', { command: 'effort' }, (_, e) => ({
    text: e.args === 'nope' ? 'Invalid. Use low, medium, high or max' : 'Done',
  }))
  on('session.info', () => ({ value: { transcriptPath: '' } }) as never)
  on('turn.step', async function* (_, e) {
    yield { kind: 'text', index: 0, text: 'x', ref: 1 } as const

    return {
      turnId: e.turnId,
      index: e.index,
      answer: '',
      toolUses: [],
      stopReason: 'end_turn',
      usage: USAGE,
    } as const
  })
  const shows = async (text: RegExp) => {
    const ui = await $.ui.mount({ ...SITE, props: PROPS })
    const found = await ui.find({ type: 'Text', text })
    await ui.unmount()

    return found !== undefined
  }

  await $.command.run(run(''))
  expect(await shows(/^effort medium$/)).toBe(true)

  await $.command.run({ ...run('max'), command: 'effort' })
  expect(await shows(/^effort max$/)).toBe(true)

  // Refused, in an answer that names the valid levels.
  await $.command.run({ ...run('nope'), command: 'effort' })
  expect(await shows(/^effort max$/)).toBe(true)

  await $.command.run({ ...run('auto'), command: 'effort' })
  await $.command.run(run('effort'))
  expect(await shows(/^effort --$/)).toBe(true)

  const step = { ...STEP, model: 'claude-opus-5-5', effort: 'low' } as const
  for await (const _ of $.turn.step(step));
  await $.command.run(run('effort'))
  expect(await shows(/^effort low$/)).toBe(true)

  // A model whose request carries none has none, and a subagent's tells nothing.
  const { effort: _, ...none } = { ...step, model: 'claude-haiku-4-5-20251001' }
  for await (const _ of $.turn.step({ ...none, model: step.model, agentId: 'a' }));
  await $.command.run(run('effort'))
  expect(await shows(/^effort low$/)).toBe(true)
  session.model = 'claude-haiku-4-5'
  for await (const _ of $.turn.step(none));
  await $.command.run(run('effort'))
  expect(await shows(/^effort --$/)).toBe(true)

  // Back at the first one, its own holds again.
  session.model = step.model
  await $.command.run(run('effort'))
  expect(await shows(/^effort low$/)).toBe(true)
})

test('items take the two chosen colors in turn, warnings aside', async ($, on) => {
  richSession(on)
  mock.store(on, SCANNER)
  drawOwn(on)
  await $.command.run(run('model cwd version diff'))
  const colorOf = async (text: RegExp) => {
    const ui = await $.ui.mount({ ...SITE, props: PROPS })
    const found = (await ui.findAll({ type: 'Text', text })).at(-1)
    await ui.unmount()

    return (found?.props as { color?: string } | undefined)?.color
  }
  // Amber and blue until the person chooses.
  expect(await colorOf(/^Opus 5\.5$/)).toBe(COLORS.amber.text)
  expect(await colorOf(/^~\/app$/)).toBe(COLORS.blue.text)

  await $.command.run(run('color teal pink'))
  expect(await colorOf(/^Opus 5\.5$/)).toBe(COLORS.teal.text)
  expect(await colorOf(/^~\/app$/)).toBe(COLORS.pink.text)
  expect(await colorOf(/^v2\.1\.348$/)).toBe(COLORS.teal.text)
  expect(await colorOf(/^\+81$/)).toBe(COLORS.pink.tones.success)

  // Each item has its background, padded, in place of the separators.
  const ui = await $.ui.mount({ ...SITE, props: PROPS })
  const backOf = async (text: RegExp) =>
    (
      (await ui.find({ type: 'Text', text }))?.props as
        | { backgroundColor?: string }
        | undefined
    )?.backgroundColor
  expect(await backOf(/^ Opus 5\.5 $/)).toBe(COLORS.teal.back)
  expect(await backOf(/^ ~\/app $/)).toBe(COLORS.pink.back)
  expect(await backOf(/^ \+81 -45 $/)).toBe(COLORS.pink.back)
  // The scanner's figures go on in turn, as the second line.
  expect(await backOf(/^ idle {5}$/)).toBe(COLORS.pink.back)
  expect(await backOf(/^ +0 tok\/s $/)).toBe(COLORS.teal.back)
  expect(await backOf(/^ total .* tok $/)).toBe(COLORS.pink.back)
  expect(
    await ui.find({
      type: 'Text',
      text: /^ Opus 5\.5  ~\/app  v2\.1\.348  \+81 -45 $/,
    }),
  ).toBeDefined()
  await ui.unmount()

  expect((await $.command.run(run('color teal'))).text).toMatch(/two different/)
  await $.command.run(run(''))
  const pane = await $.ui.mount(PANE)
  expect(
    await pane.find({ type: 'Button', text: /Colors: teal \+ pink/ }),
  ).toBeDefined()
  await pane.press({ key: 'colors' })
  await pane.unmount()
  expect(await colorOf(/^Opus 5\.5$/)).toBe(COLORS.cyan.text)

  // Choosing other items keeps the colors.
  await $.command.run(run('default'))
  expect(await colorOf(/^Opus 5\.5$/)).toBe(COLORS.cyan.text)
  expect(await colorOf(/^idle {4}$/)).toBe(COLORS.cyan.text)
  await $.command.run(run('color off'))
  expect(await colorOf(/^Opus 5\.5$/)).toBeUndefined()
  const off = await $.ui.mount({ ...SITE, props: PROPS })
  expect(
    await off.find({ type: 'Text', text: /idle {5}\| +0 tok\/s \| total .* tok/ }),
  ).toBeDefined()
  await off.unmount()
})

test('NO_COLOR leaves the chosen colors out', async ($, on) => {
  richSession(on, {}, { NO_COLOR: '1' })
  mock.store(on, {
    layout: { lines: [['cwd']], isOwnHidden: true, colors: ['teal', 'pink'] },
  })
  await $.command.run(run('cwd'))
  const ui = await $.ui.mount({ ...SITE, props: PROPS })
  const found = (await ui.findAll({ type: 'Text', text: /app$/ })).at(-1)
  expect(found).toBeDefined()
  expect((found?.props as { color?: string }).color).toBeUndefined()
  await ui.unmount()
})

test('the fourth line goes on after the tokens and the cost', async ($, on) => {
  richSession(on)
  mock.store(on)
  drawOwn(on)
  await $.command.run(run('model / / / version cwd'))
  await $.command.run(run('color off'))
  const has = async (text: RegExp, props: object = {}) => {
    const ui = await $.ui.mount({ ...SITE, props: { ...PROPS, ...props } })
    const found = await ui.find({ type: 'Text', text })
    await ui.unmount()

    return found !== undefined
  }
  const row = /idle {5}\| +0 tok\/s \| total .* tok.* \| v2\.1\.348 \| ~\/app$/
  expect(await has(row)).toBe(true)
  // Beside a scene, too, and with no other row left.
  await $.command.run(run('cat'))
  expect(await has(row)).toBe(true)
  expect(await has(row, { text: null, maxRows: 1 })).toBe(true)

  // Without a row for the figures the items are left out, and the pane says so.
  expect(await has(/v2\.1\.348/, { maxRows: 1 })).toBe(false)
  await $.command.run(run('/ / / version'))
  expect(await has(/idle/, { maxRows: 1 })).toBe(true)
  const pane = await $.ui.mount(PANE)
  expect(
    await pane.find({ type: 'Text', text: /^No room for 1 line/ }),
  ).toBeDefined()
  await pane.unmount()

  // In colors they take their turn after the figures.
  await $.command.run(run('color teal pink'))
  expect(await has(/ tok .* v2\.1\.348 $/)).toBe(true)
})

test('a campfire takes four rows, with the items and figures beside it', async ($, on) => {
  richSession(on)
  mock.store(on)
  drawOwn(on)
  await $.command.run(run('model / / 5h'))
  await $.command.run(run('color off'))
  expect((await $.command.run(run('fire'))).text).toMatch(/campfire is lit/)

  const texts = async (props: object) => {
    const ui = await $.ui.mount({ ...SITE, props: { ...PROPS, ...props } })
    const found = (await ui.findAll({ type: 'Text' })).map(one => one.text)
    await ui.unmount()

    return found
  }
  const isFireRow = (text: string) => /^[ ·▁-█▌▐▖-▟]{13}$/.test(text)

  // Without a status line of one's own, each item stands in its chosen row.
  const alone = await texts({ text: null })
  expect(alone.filter(isFireRow).length).toBe(4)
  expect(alone.some(text => /\[▄+\]/.test(text))).toBe(false)
  const rows = alone.filter(text => /^(Opus 5\.5| |5h 86%|idle {5}\| +0 tok\/s \| total.*)$/.test(text))
  const at = (pattern: RegExp) => rows.findIndex(text => pattern.test(text))
  expect(at(/^5h/) > at(/^Opus/)).toBe(true)
  expect(at(/idle/) > at(/^5h/)).toBe(true)

  // Fewer rows make a smaller fire, and one row still shows the figures.
  const low = await texts({ maxRows: 1 })
  expect(low.some(text => /idle/.test(text))).toBe(true)
  expect(low.filter(isFireRow).length).toBe(0)

  // Other settings leave the fire burning; the pane's button puts it out.
  await $.command.run(run('default'))
  expect((await texts({})).filter(isFireRow).length).toBe(4)
  const pane = await $.ui.mount(PANE)
  expect(await pane.find({ type: 'Button', text: /Light: fire/ })).toBeDefined()
  await pane.press({ key: 'light' })
  expect(await pane.find({ type: 'Button', text: /Light: candle/ })).toBeDefined()
  expect((await texts({})).filter(text => /^[ ▁-█▌▐▖-▟]{7}$/.test(text)).length).toBe(4)
  for (const light of ['wave', 'rocket', 'penguin', 'cat', 'coffee', 'fish', 'train', 'sign', 'scanner']) {
    await pane.press({ key: 'light' })
    expect(
      await pane.find({ type: 'Button', text: new RegExp(`Light: ${light}`) }),
    ).toBeDefined()
  }
  await pane.unmount()
  expect((await texts({})).filter(isFireRow).length).toBe(0)
  expect((await texts({})).some(text => /\[▄+\]/.test(text))).toBe(true)
})

test('the sign shows two lines in the item colors, and keeps them', async ($, on) => {
  richSession(on)
  mock.store(on)
  drawOwn(on)
  await $.command.run(run('color amber blue'))
  expect((await $.command.run(run('sign 오늘도 화이팅 / no bugs'))).text).toMatch(/sign is up/)
  const backOf = async (text: RegExp) => {
    const ui = await $.ui.mount({ ...SITE, props: { ...PROPS, text: null } })
    const found = await ui.findAll({ type: 'Text', text })
    await ui.unmount()

    return found
      .map(one => (one.props as { backgroundColor?: string }).backgroundColor)
      .filter(back => back !== undefined)
  }
  expect(await backOf(/^ 오늘도 화이팅 $/)).toEqual([COLORS.amber.back])
  expect(await backOf(/^ no bugs $/)).toEqual([COLORS.blue.back])

  // Too much is refused, and the words outlast another light.
  expect((await $.command.run(run('sign a / b / c'))).text).toMatch(/one or two lines/)
  await $.command.run(run('scanner'))
  expect(await backOf(/^ no bugs $/)).toEqual([])
  await $.command.run(run('sign'))
  expect(await backOf(/^ no bugs $/)).toEqual([COLORS.blue.back])
})

for (const surface of ['desktop', 'vscode'] as const) {
  test(`${surface} shows the sign in letters beside the items`, async ($, on) => {
    richSession(on)
    mock.store(on, { layout: { lines: [['model']], colors: ['amber', 'blue'] } })
    emptyBand(on)
    await $.command.run(run('sign hello / 안녕'))
    const ui = await $.ui.mount({ ...BAND, surface, props: BAND_PROPS })
    for (const text of [/^ hello $/, /^ 안녕 $/, /^Opus 5\.5$/]) {
      expect(await ui.find({ type: 'Text', text })).toBeDefined()
    }
    const lamps = (await ui.findAll({ type: 'Box' })).filter(
      one => (one.props as { height?: number }).height === 0.4,
    )
    expect(lamps.length).toBe(0)
    await ui.unmount()
  })
}

test('the desktop app draws the campfire in boxes', async ($, on) => {
  richSession(on)
  mock.store(on, { layout: { lines: [['model']] } })
  emptyBand(on)
  await $.command.run(run('fire'))
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop', props: BAND_PROPS })
  expect(await ui.find({ type: 'Text', text: /^Opus 5\.5$/ })).toBeDefined()
  const dots = (await ui.findAll({ type: 'Box' })).filter(
    one => (one.props as { height?: number }).height === 0.5,
  )
  expect(dots.length).toBe(13 * 8)
  await ui.unmount()
})

test('VS Code keeps the dots square and the items beside the fire', async ($, on) => {
  richSession(on)
  mock.store(on, { layout: { lines: [['model']] } })
  emptyBand(on)

  for (const light of ['kitt', 'fire', 'candle', 'wave', 'rocket', 'penguin', 'cat', 'coffee', 'fish', 'train', 'scanner']) {
    await $.command.run(run(light))
    const ui = await $.ui.mount({ ...BAND, surface: 'vscode', props: BAND_PROPS })
    // Or the items drop below the fire.
    const beside = (await ui.findAll({ type: 'Box' })).filter(
      one => (one.props as { flexWrap?: string }).flexWrap === 'nowrap',
    )
    expect(beside.length).toBe(light === 'scanner' ? 0 : 1)
    const dots = (await ui.findAll({ type: 'Box' }))
      .map(one => one.props as { height?: number; backgroundColor?: string })
      .filter(({ height }) => height !== undefined && height < 1)
    expect(dots.length > 0).toBe(true)
    expect(dots.some(one => one.backgroundColor !== undefined)).toBe(false)

    const painted = (await ui.findAll({ type: 'Text', text: /^ +$/ })).filter(
      one => (one.props as { backgroundColor?: string }).backgroundColor,
    )
    expect(painted.length > 0).toBe(true)
    await ui.unmount()
  }
})

const BAND = {
  plugin: 'zcar-statusline',
  component: 'AbovePrompt',
  requestId: 'band',
} as const
const BAND_PROPS = {
  hasSurvey: false,
  isCollapsed: false,
  isWorking: false,
  maxRows: 20,
  bodyColumns: 100,
  scroll: { offset: 0, bodyRows: 20 },
  view: {},
}

/** Stands for the engine, which draws nothing of its own in the band. */
const emptyBand = (on: On) =>
  on('ui.render', { component: 'AbovePrompt' }, ($, e) => {
    const { Text } = $.ui.resolve(e)

    return <Text>no band</Text>
  })

for (const surface of ['desktop', 'vscode'] as const) {
  test(`${surface} draws the line above the prompt`, async ($, on) => {
    richSession(on)
    mock.store(on)
    emptyBand(on)
    await $.command.run(run('model / 5h'))

    const ui = await $.ui.mount({ ...BAND, surface, props: BAND_PROPS })
    const has = async (text: RegExp) =>
      (await ui.find({ type: 'Text', text })) !== undefined
    expect(await has(/^Opus 5\.5$/)).toBe(true)
    expect(await has(/^5h 86%$/)).toBe(true)
    expect(await has(/^idle {4}$/)).toBe(true)
    expect(await has(/^0 tok\/s$/)).toBe(true)
    expect(await has(/^total 0 tok$/)).toBe(true)
    expect(await has(/▄/)).toBe(false)
    await ui.unmount()

    // The lines give way to the scanner, and all of it to a survey.
    const low = await $.ui.mount({
      ...BAND,
      surface,
      props: { ...BAND_PROPS, maxRows: 2 },
    })
    expect(await low.find({ type: 'Text', text: /Opus/ })).toBeDefined()
    expect(await low.find({ type: 'Text', text: /5h/ })).toBeUndefined()
    await low.unmount()

    const survey = await $.ui.mount({
      ...BAND,
      surface,
      props: { ...BAND_PROPS, hasSurvey: true },
    })
    expect(await survey.find({ type: 'Text', text: /no band/ })).toBeDefined()
    await survey.unmount()
  })
}

test('the terminal keeps its band free', async ($, on) => {
  richSession(on)
  mock.store(on)
  emptyBand(on)

  const ui = await $.ui.mount({
    ...BAND,
    surface: 'terminal',
    props: BAND_PROPS,
  })
  expect(await ui.find({ type: 'Text', text: /no band/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /idle/ })).toBeUndefined()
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

test('a response recorded while the transcript is read is not counted twice', async ($, on) => {
  const NOW = 1_800_000_000_000
  const recorded = (id: string, at: number, output_tokens: number) =>
    `${JSON.stringify({
      timestamp: new Date(at).toISOString(),
      message: { id, usage: { output_tokens } },
    })}\n`
  const text = recorded('old', NOW - 1000, 2000) + recorded('new', NOW + 1000, 500)
  const clock = mock.clock(on, { now: NOW })
  mock.env(on, ENGLISH)
  drawOwn(on)
  earlierSession(on, { '/p/s.jsonl': text })

  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await clock.settle()
  const ui = await $.ui.mount({ ...SITE, props: PROPS })
  expect(await ui.find({ type: 'Text', text: / total 2\.0k tok / })).toBeDefined()
  await ui.unmount()
})

test('the items are read even when the session tells nothing of itself', async ($, on) => {
  const { clock } = richSession(on)
  mock.store(on, { layout: { lines: [['model']], isOwnHidden: true } })
  on('command.register', () => ({ value: { command: 'zcar' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('session.info', () => {
    throw new Error('no session')
  })
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await clock.settle()

  const ui = await $.ui.mount({ ...SITE, props: PROPS })
  expect(await ui.find({ type: 'Text', text: /^Opus 5\.5$/ })).toBeDefined()
  await ui.unmount()
})

test('what other mods draw stays, and a hidden own status line stays hidden', async ($, on) => {
  richSession(on)
  mock.store(on, { layout: { lines: [['model']], isOwnHidden: true } })
  on('ui.render', { component: 'StatusLine' }, ($, e) => {
    const { Text } = $.ui.resolve(e)

    return <Text>{`${e.props.text ?? ''} other mod`}</Text>
  })

  for (const maxRows of [5, 0]) {
    const ui = await $.ui.mount({ ...SITE, props: { ...PROPS, maxRows } })
    expect(await ui.find({ type: 'Text', text: /other mod/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /my own/ })).toBeUndefined()
    await ui.unmount()
  }
})

test('a slow git or account holds up neither the cost nor the other items', async ($, on) => {
  const clock = mock.clock(on)
  const never = new Promise<never>(() => undefined)
  let model = 'claude-opus-5-5'
  let usd = 1
  mock.env(on, ENGLISH)
  mock.store(on, {
    layout: { lines: [['model', 'branch', 'week-opus']], isOwnHidden: true },
  })
  drawOwn(on)
  on('session.model', () => ({ value: model }) as never)
  on('session.usage', () => ({
    value: { startedAt: 0, context: {}, rateLimits: [], cost: { usd } },
  }) as never)
  on('session.authorize', () => ({ value: { handle: 'h', kind: 'bearer' } }) as never)
  on('process.run', () => never)
  on('http.fetch', () => never)
  on('command.run', { command: 'effort' }, () => ({ text: '' }))

  const gather = async () => {
    await $.command.run({ ...run(''), command: 'effort' })
    await clock.settle()
  }
  await gather()
  model = 'claude-haiku-5-5'
  usd = 2
  await gather()

  const ui = await $.ui.mount({ ...SITE, props: PROPS })
  expect(await ui.find({ type: 'Text', text: /^Haiku 5\.5$/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /~\$2\.00/ })).toBeDefined()
  await ui.unmount()
})

test('saved model limits stand when the account cannot be reached', async ($, on) => {
  richSession(on, {}, {}, true)
  const before = 1_800_000_000_000 - 6 * 60_000
  mock.store(on, {
    modelLimits: {
      triedAt: before,
      readAt: before,
      limits: [{ kind: 'seven_day_opus', percentUsed: 34 }],
    },
  })
  drawOwn(on)
  await $.command.run(run('week-opus'))

  const ui = await $.ui.mount({ ...SITE, props: PROPS })
  expect(await ui.find({ type: 'Text', text: /week opus 34%/ })).toBeDefined()
  await ui.unmount()
})

test('model limits from before the clock was set back are asked for again', async ($, on) => {
  const { ran } = richSession(on)
  const ahead = 1_800_000_000_000 + 3_600_000
  mock.store(on, {
    modelLimits: {
      triedAt: ahead,
      readAt: ahead,
      limits: [{ kind: 'seven_day_opus', percentUsed: 34 }],
    },
  })
  drawOwn(on)
  await $.command.run(run('week-opus'))

  expect(ran.filter(one => one.startsWith('https:')).length).toBe(1)
  const ui = await $.ui.mount({ ...SITE, props: PROPS })
  expect(await ui.find({ type: 'Text', text: /week opus 12%/ })).toBeDefined()
  await ui.unmount()
})

test('a file that cannot be read loses only its own tokens', async ($, on) => {
  const clock = mock.clock(on)
  let broken = /agent-1/
  mock.env(on, ENGLISH)
  drawOwn(on)
  earlierSession(on, FILES, path => broken.test(path))
  const start = async () => {
    await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
    await clock.settle()
  }
  const shows = async (text: RegExp) => {
    const ui = await $.ui.mount({ ...SITE, props: PROPS })
    const found = await ui.find({ type: 'Text', text })
    await ui.unmount()

    return found !== undefined
  }

  // The main transcript is tried again, a subagent's is left out.
  broken = /s\.jsonl$/
  await start()
  expect(await shows(/ total 0 tok /)).toBe(true)
  broken = /agent-1/
  await start()
  expect(await shows(/ total 4\.0k tok /)).toBe(true)
})

/** The color of the first lamp, as the status line draws it now. */
const firstLamp = async ($: Engine) => {
  const ui = await $.ui.mount({ ...SITE, props: PROPS })
  const lamp = (await ui.findAll({ type: 'Text', text: /^▄$/ }))[0]
  await ui.unmount()

  return (lamp?.props as { color?: string } | undefined)?.color
}

test('a waiting prompt pulses the lamps amber, a turn that ends flashes them green', async ($, on) => {
  const clock = mock.clock(on, { now: 1_000_000 })
  mock.env(on, ENGLISH)
  mock.store(on, SCANNER)
  drawOwn(on)
  on('session.state', (_, e) => ({ status: e.status }))

  expect(await firstLamp($)).toBe(color(0))

  await $.session.state({ status: 'waiting', waitingFor: 'permission prompt' })
  await clock.advance(1000)
  expect(await firstLamp($)).toBe(color(0.85, { hue: 40, gain: 1 }))
  // Half a second on, the pulse is at its dimmest.
  await clock.advance(500)
  expect(await firstLamp($)).toBe(color(0.85, { hue: 40, gain: 0.1 }))
  // After a minute it holds still, lit.
  await clock.advance(60_000)
  expect(await firstLamp($)).toBe(color(0.85, { hue: 40, gain: 1 }))

  await $.session.state({ status: 'busy' })
  await clock.advance(100)
  await $.session.state({ status: 'idle' })
  await clock.advance(100)
  expect(strongest(await firstLamp($))).toBe('green')
  // It fades, and the lamps go back to their own red.
  await clock.advance(3000)
  expect(await firstLamp($)).toBe(color(0))
})

test('a full context turns the lamps violet: where auto-compaction runs, else at 85%', async ($, on) => {
  const clock = mock.clock(on, { now: 1_000_000 })
  mock.env(on, ENGLISH)
  mock.store(on, SCANNER)
  drawOwn(on)
  let context = { tokens: 120_000, window: 200_000, percent: 60 }
  let compact: { isAutoCompactEnabled: boolean; autoCompactThreshold?: number } = {
    isAutoCompactEnabled: true,
    autoCompactThreshold: 150_000,
  }
  on('command.register', () => ({ value: { command: 'zcar' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('session.info', () => ({ value: { transcriptPath: '' } }) as never)
  on('session.usage', (_, e) => ({
    value: {
      startedAt: 0,
      context: { ...context, ...(e.breakdown && { breakdown: compact }) },
      rateLimits: [],
      cost: { usd: 0 },
    },
  }) as never)
  const read = async () => {
    await clock.advance(60_000)
    await clock.settle()
  }
  const violet = color(0.3, { hue: 285, gain: 1 })

  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await clock.settle()
  expect(await firstLamp($)).toBe(color(0))

  context = { tokens: 150_000, window: 200_000, percent: 75 }
  await read()
  expect(await firstLamp($)).toBe(violet)

  // With auto-compaction off, 75% is not full, and 85% is.
  compact = { isAutoCompactEnabled: false }
  await read()
  expect(await firstLamp($)).toBe(color(0))
  context = { tokens: 170_000, window: 200_000, percent: 85 }
  await read()
  expect(await firstLamp($)).toBe(violet)
})

test('another model has its own point of auto-compaction at once', async ($, on) => {
  const clock = mock.clock(on, { now: 1_000_000 })
  mock.env(on, ENGLISH)
  mock.store(on, SCANNER)
  drawOwn(on)
  let model = 'claude-opus-5-5[1m]'
  on('session.model', () => ({ value: model }) as never)
  on('command.register', () => ({ value: { command: 'zcar' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('session.info', () => ({ value: { transcriptPath: '' } }) as never)
  on('session.usage', (_, e) => {
    const window = model.endsWith('[1m]') ? 1_000_000 : 200_000
    const breakdown = {
      isAutoCompactEnabled: true,
      autoCompactThreshold: window * 0.8,
    }
    const context = { tokens: 165_000, window, percent: 165_000 / (window / 100) }

    return {
      value: {
        startedAt: 0,
        context: { ...context, ...(e.breakdown && { breakdown }) },
        rateLimits: [],
        cost: { usd: 0 },
      },
    } as never
  })
  const violet = color(0.3, { hue: 285, gain: 1 })

  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await clock.settle()
  expect(await firstLamp($)).toBe(color(0))

  // At the next look, well within the minute the point is kept for.
  model = 'claude-opus-5-5'
  await clock.advance(10_000)
  await clock.settle()
  expect(await firstLamp($)).toBe(violet)

  model = 'claude-opus-5-5[1m]'
  await clock.advance(10_000)
  await clock.settle()
  expect(await firstLamp($)).toBe(color(0))
})

test('the point of auto-compaction is read again once the clock is set back', async ($, on) => {
  // Set by hand, as the mock's own clock only goes on.
  let now = 1_000_000_000
  on('clock.now', () => ({ value: now }))
  mock.env(on, ENGLISH)
  mock.store(on, SCANNER)
  drawOwn(on)
  let threshold = 180_000
  on('session.model', () => ({ value: 'claude-opus-5-5' }) as never)
  on('session.usage', (_, e) => {
    const breakdown = { isAutoCompactEnabled: true, autoCompactThreshold: threshold }
    const context = { tokens: 165_000, window: 200_000, percent: 82.5 }

    return {
      value: {
        startedAt: 0,
        context: { ...context, ...(e.breakdown && { breakdown }) },
        rateLimits: [],
        cost: { usd: 0 },
      },
    } as never
  })

  // A chosen item has the figures read at once.
  await $.command.run(run('model'))
  expect(await firstLamp($)).toBe(color(0))

  threshold = 160_000
  now -= 3_600_000
  await $.command.run(run('model'))
  expect(await firstLamp($)).toBe(color(0.3, { hue: 285, gain: 1 }))
})

test('the lamps are blue while a tool runs', async ($, on) => {
  const clock = mock.clock(on, { now: 1_000_000 })
  mock.env(on, ENGLISH)
  mock.store(on, SCANNER)
  drawOwn(on)
  let finish = () => {}
  const finished = new Promise<void>(resolve => {
    finish = resolve
  })
  on('tool.call', { tool: 'Bash' }, async () => {
    await finished

    return { result: 'done' } as never
  })

  const call = $.tool.call({ tool: 'Bash', command: 'ls' })
  await clock.advance(100)
  expect(strongest(await firstLamp($))).toBe('blue')

  finish()
  await call
  await clock.advance(100)
  expect(strongest(await firstLamp($))).toBe('red')
})

test('the cat changes color along with the state in words', async ($, on) => {
  const clock = mock.clock(on, { now: 1_000_000 })
  mock.env(on, ENGLISH)
  mock.store(on, {
    layout: { isOwnHidden: true, light: 'cat' },
  })
  drawOwn(on)
  on('session.state', (_, e) => ({ status: e.status }))
  let finish = () => {}
  on('tool.call', { tool: 'Bash' }, async () => {
    await new Promise<void>(resolve => {
      finish = resolve
    })

    return { result: 'done' } as never
  })
  const busy = { isWorking: true }
  /** Whether any of the cat's fur is in the hue of a running tool. */
  const isCyan = async () => {
    const ui = await $.ui.mount({ ...SITE, props: { ...PROPS, ...busy } })
    const texts = await ui.findAll({ type: 'Text' })
    await ui.unmount()
    const fur = tintRgb([0xf2, 0x9a, 0x3e], { hue: 195, gain: 1 })

    return texts.some(({ props }) =>
      [props.color, props.backgroundColor].includes(hex(fur)),
    )
  }

  await $.session.state({ status: 'busy' })
  await stateWord($, busy)
  await clock.advance(1000)
  expect(await stateWord($, busy)).toBe('working')
  expect(await isCyan()).toBe(false)

  const call = $.tool.call({ tool: 'Bash', command: 'ls' })
  await clock.advance(100)
  expect(await stateWord($, busy)).toBe('tool')
  expect(await isCyan()).toBe(true)

  finish()
  await call
  await clock.advance(500)
  expect(await stateWord($, busy)).toBe('tool')
  expect(await isCyan()).toBe(true)
  await clock.advance(600)
  expect(await stateWord($, busy)).toBe('working')
  expect(await isCyan()).toBe(false)
})

/** The state's word, as the status line draws it now. */
const stateWord = async ($: Engine, props: object = {}) => {
  const ui = await $.ui.mount({ ...SITE, props: { ...PROPS, ...props } })
  // As wide whatever it says.
  const found = await ui.findAll({
    type: 'Text',
    text: /^(waiting |ctx full|5h low  |tool    |done    |working |idle    )$/,
  })
  await ui.unmount()
  expect(found.length > 0).toBe(true)

  return found[0]!.text.trim()
}

test('the state is told in words, the sign and NO_COLOR included', async ($, on) => {
  const clock = mock.clock(on, { now: 1_000_000 })
  mock.env(on, { ...ENGLISH, NO_COLOR: '1' })
  mock.store(on, {
    layout: { isOwnHidden: true, light: 'sign', sign: ['hi'] },
  })
  drawOwn(on)
  on('session.state', (_, e) => ({ status: e.status }))
  let finish = () => {}
  on('tool.call', { tool: 'Bash' }, async () => {
    await new Promise<void>(resolve => {
      finish = resolve
    })

    return { result: 'done' } as never
  })
  const busy = { isWorking: true }

  expect(await stateWord($)).toBe('idle')
  await $.session.state({ status: 'busy' })
  await clock.advance(100)
  expect(await stateWord($, busy)).toBe('working')

  const call = $.tool.call({ tool: 'Bash', command: 'ls' })
  await clock.advance(100)
  expect(await stateWord($, busy)).toBe('tool')
  finish()
  await call
  // Stays a moment, so that short tools in a row do not flicker.
  await clock.advance(500)
  expect(await stateWord($, busy)).toBe('tool')
  await clock.advance(600)
  expect(await stateWord($, busy)).toBe('working')

  await $.session.state({ status: 'waiting', waitingFor: 'permission prompt' })
  expect(await stateWord($, busy)).toBe('waiting')
  await $.session.state({ status: 'busy' })
  await $.session.state({ status: 'idle' })
  await clock.advance(100)
  expect(await stateWord($)).toBe('done')
  await clock.advance(3000)
  expect(await stateWord($)).toBe('idle')
})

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

const START = { cwd: '/', surface: 'terminal', isInteractive: true } as const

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

for (const [name, env, text] of [
  ['the locale variables', { LANG: 'ko_KR.UTF-8' }, /^모델/],
  ['LC_ALL before LANG', { LC_ALL: 'de_DE', LANG: 'ko_KR' }, /^Modell/],
  ['English for a language not here', { LANG: 'it_IT.UTF-8' }, /^Model /],
  ['English for the C locale', { LANG: 'C.UTF-8' }, /^Model /],
] as const) {
  test(`the pane follows ${name}`, async ($, on) => {
    richSession(on, {}, env)
    mock.store(on)
    await $.command.run(run(''))

    const pane = await $.ui.mount(PANE)
    const model = await pane.find({ type: 'Button', key: 'model' })
    expect(model?.text.slice(4)).toMatch(text)
    await pane.unmount()
  })
}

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
    '[model effort / context 5h | default | off | scanner | kitt (car) | fire | candle | wave | rocket | penguin | cat | coffee | fish | train | sign one / two | color amber blue | notify on | lang en]',
  ])
})

test('a chosen language is kept, renames the command and leaves the labels', async ($, on) => {
  richSession(on)
  mock.store(on)
  drawOwn(on)
  const described: string[] = []
  on('command.register', (_, e) => {
    described.push(e.description)

    return { value: { command: 'zcar' } }
  })

  const { text } = await $.command.run(run('lang ko'))
  expect(text).toBe('언어: 한국어')
  expect(described.at(-1)).toBe('상태 줄에 표시할 항목을 고릅니다')
  expect((await $.command.run(run('nope'))).text).toMatch(/^알 수 없는 항목: nope/)
  expect((await $.command.run(run('color teal'))).text).toMatch(/^서로 다른/)

  // The words the command takes and the status line's labels stay as they are.
  await $.command.run(run('effort / 5h-reset'))
  const ui = await $.ui.mount({ ...SITE, props: PROPS })
  expect(await ui.find({ type: 'Text', text: /5h reset 1h 28m/ })).toBeDefined()
  await ui.unmount()

  // One not known changes nothing; `auto` goes back to the system's.
  expect((await $.command.run(run('lang xx'))).text).toMatch(/^지원하지 않는 언어: xx/)
  expect((await $.command.run(run('lang'))).text).toMatch(/^언어: 한국어\n/)
  expect((await $.command.run(run('lang auto'))).text).toBe('Language: English (auto)')
})

test('a language that cannot be saved is not kept, and the command says so', async ($, on) => {
  richSession(on)
  on('store.get', () => ({ value: undefined }) as never)
  on('store.set', () => {
    throw new Error('disk full')
  })
  expect((await $.command.run(run('lang ko'))).text).toMatch(/^Your change could not be saved/)
  expect((await $.command.run(run('lang'))).text).toMatch(/^Language: English \(auto\)/)
})

test('the language kept in the store comes before the system one', async ($, on) => {
  richSession(on, {}, { LANG: 'ko_KR.UTF-8' })
  mock.store(on, { language: 'ja' })
  expect((await $.command.run(run('lang'))).text).toMatch(/^言語: 日本語\n/)
  // Read from the store anew, as another session would.
  await $.command.run(run('lang de'))
  expect((await $.command.run(run('off'))).text).toBe('Statuszeile aktualisiert.')
  await $.command.run(run('lang auto'))
  expect((await $.command.run(run('off'))).text).toBe('상태 줄을 바꿨습니다.')
})

for (const [name, env, platform, answer, language, asks] of [
  ['the first language it knows', {}, 'macos', '(\n    "it-IT",\n    "ko-KR",\n    en\n)\n', '한국어', true],
  ['an unquoted language', {}, 'macos', '(\n    ja\n)\n', '日本語', true],
  ['LANG before the settings', { LANG: 'de_DE.UTF-8' }, 'macos', '(\n    "ko-KR"\n)\n', 'Deutsch', false],
  ['the runtime when the settings cannot be read', {}, 'macos', undefined, undefined, true],
  ['no such settings elsewhere', {}, 'windows', undefined, undefined, false],
] as const) {
  test(`macOS: ${name}`, async ($, on) => {
    mock.clock(on)
    mock.env(on, env)
    mock.store(on)
    on('session.info', () => ({ value: { platform } }) as never)
    let asked = false
    on('process.run', (_, e) => {
      if (e.argv[0] !== '/usr/bin/defaults') throw new Error('not found')
      asked = true
      if (answer === undefined) throw new Error('no defaults')

      return { value: { exitCode: 0, stdout: answer, stderr: '' } } as never
    })

    const { text } = await $.command.run(run('lang'))
    expect(asked).toBe(asks)
    // Without an answer it is this machine's own language, whichever that is.
    expect(text).toContain(language === undefined ? '(auto)' : `${language} (auto)`)
  })
}

test("the pane's button steps through the languages and back to the system's", async ($, on) => {
  richSession(on)
  mock.store(on)
  const described: string[] = []
  on('command.register', (_, e) => {
    described.push(e.description)

    return { value: { command: 'zcar' } }
  })
  await $.command.run(run(''))

  const pane = await $.ui.mount(PANE)
  const label = async () =>
    (await pane.find({ type: 'Button', key: 'language' }))?.text
  const seen = [await label()]
  for (let i = 0; i < 10; i++) {
    await pane.press({ key: 'language' })
    seen.push(await label())
    if (i === 1) {
      // The rest of the pane and the command's description change with it.
      expect((await pane.find({ type: 'Button', key: 'clear' }))?.text).toBe('추가 항목 모두 끄기')
      expect(described.at(-1)).toBe('상태 줄에 표시할 항목을 고릅니다')
    }
  }
  await pane.unmount()
  expect(seen).toEqual([
    'Language: English (auto)',
    'Language: English',
    '언어: 한국어',
    '言語: 日本語',
    '语言: 简体中文',
    'Idioma: Español',
    'Idioma: Português',
    'Langue : Français',
    'Sprache: Deutsch',
    'Ngôn ngữ: Tiếng Việt',
    'Language: English (auto)',
  ])
})

test('a low 5h limit is told in pink, and a running tool comes before it', async ($, on) => {
  const clock = mock.clock(on, { now: 1_000_000 })
  mock.env(on, ENGLISH)
  mock.store(on, SCANNER)
  drawOwn(on)
  on('command.register', () => ({ value: { command: 'zcar' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('session.info', () => ({ value: { transcriptPath: '' } }) as never)
  on('session.usage', () => ({
    value: {
      startedAt: 0,
      context: {},
      rateLimits: [{ kind: 'five_hour', percentUsed: 95 }],
      cost: { usd: 0 },
    },
  }) as never)
  let finish = () => {}
  on('tool.call', { tool: 'Bash' }, async () => {
    await new Promise<void>(resolve => {
      finish = resolve
    })

    return { result: 'done' } as never
  })

  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await clock.settle()
  expect(await stateWord($)).toBe('5h low')
  expect(await firstLamp($)).toBe(color(0.3, { hue: 330, gain: 1 }))

  const call = $.tool.call({ tool: 'Bash', command: 'ls' })
  await clock.advance(100)
  expect(await stateWord($)).toBe('tool')
  finish()
  await call
})

test('the end of a long turn is notified of once it is turned on', async ($, on) => {
  const clock = mock.clock(on, { now: 1_000_000 })
  mock.env(on, ENGLISH)
  mock.store(on, SCANNER)
  const toasts: string[] = []
  const sent: string[] = []
  on('ui.toast', (_, e) => {
    toasts.push(String(e.text))

    return { value: undefined } as never
  })
  on('ui.notify', (_, e) => {
    sent.push(e.text)

    return { value: { isSent: true, channel: 'terminal_bell' } } as never
  })
  on('session.state', (_, e) => ({ status: e.status }))
  const turn = async (ms: number, end: 'busy' | 'waiting' = 'busy') => {
    await $.session.state({ status: 'busy' })
    await clock.advance(ms)
    if (end === 'waiting') {
      await $.session.state({ status: 'waiting', waitingFor: 'permission prompt' })
    }
    await $.session.state({ status: 'idle' })
    await clock.settle()
  }
  const answer = async (args: string) =>
    (await $.command.run(run(args))).text

  expect(await answer('notify')).toMatch(/: off\n/)
  await turn(90_000)
  expect(sent.length).toBe(0)

  expect(await answer('notify on')).toMatch(/: on$/)
  await turn(59_000)
  // Leaving a prompt that waits is no end of the work.
  await turn(90_000, 'waiting')
  expect(sent.length).toBe(0)
  await turn(5 * 60_000)
  expect(sent).toEqual(['Finished after 5m.'])
  expect(toasts).toEqual(sent)

  expect(await answer('notify maybe')).toMatch(/: on\n.*on \| off/)
  await answer('notify off')
  await turn(90_000)
  expect(sent.length).toBe(1)
})
