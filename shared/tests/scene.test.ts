import { expect, test } from 'claude-code/testing'

import { CAMPFIRE } from '../campfire'
import { CANDLE } from '../candle'
import {
  FIRE_ROWS,
  drawCells,
  drawShades,
  heatFor,
  sceneColumns,
} from '../scene'

const TIMES = Array.from({ length: 40 }, (_, i) => i * 0.37)
const inked = (heat: number, time: number) =>
  drawCells(CAMPFIRE, time, heat, FIRE_ROWS)
    .flat()
    .filter(({ glyph }) => glyph !== ' ' && glyph !== '·').length
const average = (heat: number) =>
  TIMES.reduce((sum, time) => sum + inked(heat, time), 0) / TIMES.length

test('a fire fills its rows and columns at every size', () => {
  for (const scene of [CAMPFIRE, CANDLE]) {
    for (const rows of [1, 2, 3, FIRE_ROWS]) {
      const cells = drawCells(scene, 1, 1, rows)
      const columns = sceneColumns(scene, rows)
      expect(cells.length).toBe(rows)
      expect(cells.every(row => row.length === columns)).toBe(true)
    }
  }
})

test('more tokens make a taller fire, up to a limit', () => {
  expect(heatFor(0) < heatFor(100)).toBe(true)
  expect(heatFor(1e9)).toBe(1)
  expect(average(heatFor(0)) < average(1)).toBe(true)
})

test('the flames move, and only logs and embers are left without heat', () => {
  const frame = (time: number) => JSON.stringify(drawCells(CAMPFIRE, time, 1, FIRE_ROWS))
  expect(frame(1)).not.toBe(frame(1.1))
  const cold = drawCells(CAMPFIRE, 1, 0, FIRE_ROWS)
  expect(cold.slice(0, 3).flat().every(({ glyph }) => glyph === ' ')).toBe(true)
  expect(cold[3]!.every(({ glyph }) => glyph !== ' ')).toBe(true)
})

test('without color the fire is drawn in shades', () => {
  const rows = drawShades(CAMPFIRE, 1, 1, FIRE_ROWS)
  expect(rows.length).toBe(FIRE_ROWS)
  const glyphs = rows.map(row => row.map(({ glyph }) => glyph).join(''))
  expect(glyphs.every(row => /^[ ·░▒▓█]{13}$/.test(row))).toBe(true)
})

test('a candle without heat keeps its wax and a glowing wick', () => {
  const glyphs = (heat: number) =>
    drawCells(CANDLE, 1, heat, FIRE_ROWS).map(row =>
      row.map(({ glyph }) => glyph).join(''),
    )
  expect(glyphs(0)[1]).toBe(' '.repeat(7))
  expect(glyphs(1)[1]).not.toBe(' '.repeat(7))
  expect(drawCells(CANDLE, 1, 0, FIRE_ROWS)[2]![3]!.back).toBeDefined()
})
