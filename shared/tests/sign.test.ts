import { expect, test } from 'claude-code/testing'

import { COLORS } from '../colors'
import { columnsOf } from '../messages'
import { SIGN_COLUMNS, drawSign, readSign } from '../sign'

const rowsAt = (sign: string[], time: number, heat: number, rows = 4) =>
  drawSign(sign, ['amber', 'blue'], time, heat, rows).map(row =>
    row.map(({ glyph }) => glyph).join(''),
  )

test('a sign is read as typed or as stored', () => {
  expect(readSign('one / two')).toEqual(['one', 'two'])
  expect(readSign('첫 줄/둘째 줄')).toEqual(['첫 줄', '둘째 줄'])
  expect(readSign('one\ntwo')).toEqual(['one', 'two'])
  expect(readSign('"quoted"')).toEqual(['quoted'])
  expect(readSign('https://a.io/b / TCP/IP')).toEqual(['https://a.io/b', 'TCP/IP'])
  expect(readSign(['one', 'two'])).toEqual(['one', 'two'])
  expect(readSign('a\u001b[31mb')).toEqual(['a [31mb'])
})

test('a sign that does not fit is not taken', () => {
  for (const bad of ['', ' / ', 'a / b / c', [], ['a', 3], {}, undefined]) {
    expect(readSign(bad)).toBeUndefined()
  }
  expect(readSign('가'.repeat(SIGN_COLUMNS / 2))).toBeDefined()
  expect(readSign('가'.repeat(SIGN_COLUMNS / 2) + 'a')).toBeUndefined()
})

test('at rest the lines stand in the middle, each in a color of the pair', () => {
  for (const time of [0, 3.3, 11]) {
    expect(rowsAt(['hello', 'hi'], time, 0)).toEqual([
      '       ',
      ' hello ',
      '  hi   ',
      '       ',
    ])
  }
  const backs = drawSign(['hello', 'hi'], ['amber', 'blue'], 0, 0, 4)
    .flat()
    .flatMap(({ back }) => back ?? [])
  expect(backs).toEqual([COLORS.amber.back, COLORS.blue.back])
})

test('at work the lines pass down, up, left and right, the board keeping its width', () => {
  const sign = ['가나다라', 'abc']
  const middle = rowsAt(sign, 0, 1).join('|')
  const places = Array.from({ length: 240 }, (_, i) => {
    const rows = rowsAt(sign, i / 10, 1)
    expect(rows.length).toBe(4)
    expect(rows.every(row => columnsOf(row) === 10)).toBe(true)

    return { row: rows.findIndex(row => row.includes('abc')), at: rows.find(row => row.includes('abc'))?.indexOf('abc') }
  })
  for (const row of [0, 1, 2, 3]) {
    expect(places.some(place => place.row === row)).toBe(true)
  }
  expect(places.some(({ at }) => at !== undefined && at < 3)).toBe(true)
  expect(places.some(({ at }) => at !== undefined && at > 3)).toBe(true)
  // Each pass stands still in the middle.
  for (const pass of [0, 1, 2, 3]) {
    expect(rowsAt(sign, pass * 6, 1).join('|')).toBe(middle)
  }
})

test('emoji take two columns, however many code points they are', () => {
  const cells = drawSign(['👩‍💻⭐', 'abcd'], undefined, 0, 0, 2)
  expect(cells[0]!.map(({ glyph }) => glyph)).toEqual([' 👩‍💻⭐ '])
  expect(cells[0]![0]!.back).toBeUndefined()
})
