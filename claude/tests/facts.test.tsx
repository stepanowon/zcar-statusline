import { expect, mock, test } from 'claude-code/testing'

import { GIT_ENV } from '../../shared/git'
import { color } from '../../shared/scanner'
import {
  drawOwn,
  earlierSession,
  ENGLISH,
  FILES,
  firstLamp,
  PROPS,
  richSession,
  run,
  SCANNER,
  SITE,
  STEP,
  USAGE,
} from './kit'

test('git may fetch nothing for the items', async ($, on) => {
  const { envs } = richSession(on)
  mock.store(on)
  drawOwn(on)

  await $.command.run(run('branch diff'))
  // The branch, the config and the diff.
  expect(envs.length).toBe(3)
  for (const env of envs) expect(env).toMatchObject(GIT_ENV)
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
