import { expect, mock, test } from 'claude-code/testing'

import { COLORS } from '../../shared/colors'
import {
  drawOwn,
  earlierSession,
  ENGLISH,
  PANE,
  PROPS,
  richSession,
  run,
  SCANNER,
  SITE,
  STEP,
  USAGE,
} from './kit'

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
  for (const light of ['wave', 'rocket', 'penguin', 'cat', 'puppy', 'owl', 'coffee', 'fish', 'train', 'sebae', 'hourglass', 'volcano', 'ecg', 'battery', 'weather', 'sheep', 'sign', 'scanner']) {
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
