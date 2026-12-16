import type { On } from 'claude-code'
import { expect, mock, test } from 'claude-code/testing'

const SITE = {
  plugin: 'zcar-meter',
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
const file = (path: string) =>
  FILES[path.replace(/^[A-Z]:/, '').replaceAll('\\', '/')] ?? ''

/** Stands for a session with an earlier response and a subagent's. */
const earlierSession = (on: On) => {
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
  on('fs.stat', (_, e) => ({
    value: { kind: 'file', size: file(e.path).length },
  }) as never)
  on('fs.read', (_, e) => ({ value: file(e.path) }) as never)
  on('fs.list', () => ({ value: [{ name: 'agent-1.jsonl' }] }) as never)
}

test('usage shows as a rate, then leaves after five seconds', async ($, on) => {
  const clock = mock.clock(on)
  mock.env(on, {})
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

  // Earlier usage is read back, a response's repeated rows counted once.
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await clock.settle()
  expect(await shown(/total 4\.5k tok · ~\$1\.23/)).toBe(true)

  const kinds: string[] = []
  for await (const chunk of $.turn.step(STEP)) kinds.push(chunk.kind)
  expect(kinds.join()).toBe('text,stop')

  // (1000 + 2000 + 500) / 5s: the estimate is corrected, cache reads left out.
  await clock.advance(1000)
  expect(await shown(/700 tok\/s · total 908\.0k tok · ~\$1\.23/)).toBe(true)

  await clock.advance(3500)
  expect(await shown(/700 tok\/s/)).toBe(true)

  await clock.advance(1000)
  expect(await shown(/700 tok\/s/)).toBe(false)

  await clock.advance(5000)
  expect(await shown(/idle/)).toBe(true)
})

test('with no row to spare the own status line stays', async ($, on) => {
  mock.env(on, {})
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

test('NO_COLOR draws the lamps as shades', async ($, on) => {
  mock.env(on, { NO_COLOR: '1' })
  drawOwn(on)
  const ui = await $.ui.mount({ ...SITE, props: PROPS })
  expect(await ui.find({ type: 'Text', text: /\[·{24}\]/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /▄/ })).toBeUndefined()
  await ui.unmount()
})
