import { expect, test } from 'claude-code/testing'

import { EMPTY, LIGHTS, SUGGESTED } from '../../shared/layout'
import { ENGLISH } from '../../shared/messages'
import { BACKDROP_USAGE, COMMAND_HINT, EFFECT_USAGE, parseCommand, readLanguageCommand } from '../command'

const read = (typed: string) => parseCommand(typed, ENGLISH)

test('the language is told from every other command', () => {
  expect(readLanguageCommand(' lang  ko ')).toBe('ko')
  expect(readLanguageCommand('language auto')).toBe('auto')
  expect(readLanguageCommand('lang')).toBe('')
  for (const typed of ['', 'langue', 'model', 'sign lang en']) {
    expect(readLanguageCommand(typed)).toBe(undefined)
  }
})

test('nothing typed opens the pane', () => {
  expect(read('')).toEqual({ kind: 'open' })
  expect(read('  ')).toEqual({ kind: 'open' })
})

test('every light is taken by its name, and is in the hint', () => {
  for (const light of LIGHTS) {
    const taken = { kind: 'change', change: { light }, done: ENGLISH.lit[light] }
    expect(read(light)).toEqual(taken)
    expect(read(light.toUpperCase())).toEqual(taken)
    expect(COMMAND_HINT).toContain(`| ${light} `)
  }
  expect(read('car')).toEqual(read('kitt'))
})

test('a sign is taken with its words, and refused if it does not fit', () => {
  expect(read('sign one / two')).toEqual({
    kind: 'change',
    change: { light: 'sign', sign: ['one', 'two'] },
    done: ENGLISH.lit.sign,
  })
  expect(read(`sign ${'x'.repeat(31)}`)).toEqual({
    kind: 'refuse',
    text: ENGLISH.signLimits(30),
  })
})

test('colors are set, turned off or refused', () => {
  const done = ENGLISH.colorsUpdated
  expect(read('color amber blue')).toEqual({
    kind: 'change',
    change: { colors: ['amber', 'blue'] },
    done,
  })
  const off = read('colors off')
  expect(off).toEqual({ kind: 'change', change: { colors: undefined }, done })
  // The key is there, or the colors saved before would stay.
  expect(off.kind === 'change' && 'colors' in off.change).toBe(true)
  expect(read('color amber').kind).toBe('refuse')
  expect(read('color').kind).toBe('refuse')
})

test('notify is turned on and off, and otherwise told', () => {
  const change = (isNotifying: boolean, value: string) => ({
    kind: 'change',
    change: { isNotifying },
    done: `${ENGLISH.notify}: ${value}`,
  })
  expect(read('notify on')).toEqual(change(true, 'on'))
  expect(read('notify  OFF')).toEqual(change(false, 'off'))
  expect(read('notify')).toEqual({ kind: 'tellNotify' })
  expect(read('notify maybe')).toEqual({ kind: 'tellNotify' })
})

test('the effect is switched, or refused', () => {
  expect(read('effect')).toEqual({ kind: 'switchEffect' })
  expect(read('effect on')).toEqual({ kind: 'switchEffect', isOn: true })
  expect(read('effect  OFF')).toEqual({ kind: 'switchEffect', isOn: false })
  for (const former of ['heavy', 'ascii', 'dots']) {
    expect(read(`effect ${former}`)).toEqual({ kind: 'refuse', text: EFFECT_USAGE })
  }
})

test('anything else is read as items', () => {
  const done = ENGLISH.updated
  expect(read('off')).toEqual({ kind: 'change', change: { lines: EMPTY.lines }, done })
  expect(read('default')).toEqual({ kind: 'change', change: { lines: SUGGESTED }, done })
  expect(read('model effort / 5h')).toEqual({
    kind: 'change',
    change: { lines: [['model', 'effort'], ['5h'], [], []] },
    done,
  })
  const refused = read('modle')
  expect(refused.kind === 'refuse' && refused.text).toContain('modle')
})

test('the backdrop is switched, or refused', () => {
  expect(read('backdrop')).toEqual({ kind: 'switchBackdrop' })
  expect(read('backdrop on')).toEqual({ kind: 'switchBackdrop', isOn: true })
  expect(read('backdrop  OFF')).toEqual({ kind: 'switchBackdrop', isOn: false })
  expect(read('backdrop snow')).toEqual({ kind: 'refuse', text: BACKDROP_USAGE })
})
