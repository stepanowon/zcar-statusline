import { expect, mock, test } from 'claude-code/testing'

import { BAND, BAND_PROPS, emptyBand, richSession, run } from './kit'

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

test('the emoji fish lie over the dots of their tank', async ($, on) => {
  richSession(on)
  mock.store(on)
  emptyBand(on)
  await $.command.run(run('emoji-fish'))
  for (const surface of ['desktop', 'vscode'] as const) {
    const ui = await $.ui.mount({ ...BAND, surface, props: BAND_PROPS })
    expect((await ui.findAll({ type: 'Text', text: /^(🐠|🐟|🐡)$/u })).length).toBe(3)
    const over = (await ui.findAll({ type: 'Box' })).filter(
      one => (one.props as { position?: string }).position === 'absolute',
    )
    expect(over.length).toBe(3)
    await ui.unmount()
  }
})

test('VS Code keeps the dots square and the items beside the fire', async ($, on) => {
  richSession(on)
  mock.store(on, { layout: { lines: [['model']] } })
  emptyBand(on)

  for (const light of ['kitt', 'fire', 'candle', 'wave', 'rocket', 'penguin', 'cat', 'puppy', 'owl', 'coffee', 'fish', 'emoji-fish', 'train', 'scanner']) {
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
