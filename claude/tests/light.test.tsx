import { type Engine, expect, mock, test } from 'claude-code/testing'

import { hex } from '../../shared/rgb'
import { color } from '../../shared/scanner'
import { tintRgb } from '../../shared/tint'
import { drawOwn, ENGLISH, firstLamp, PROPS, run, SCANNER, SITE } from './kit'

/** Which of red, green and blue is strongest in a `#rrggbb` color. */
function strongest(hex: string | undefined) {
  const [r, g, b] = [1, 3, 5].map(at => parseInt(hex!.slice(at, at + 2), 16))

  return r! > g! && r! > b! ? 'red' : g! > b! ? 'green' : 'blue'
}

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
