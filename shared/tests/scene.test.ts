import { expect, test } from 'claude-code/testing'

import { CAMPFIRE } from '../campfire'
import { CANDLE } from '../candle'
import { SCENES } from '../layout'
import { PENGUIN } from '../penguin'
import { ROCKET } from '../rocket'
import {
  FIRE_ROWS,
  type Scene,
  burn,
  drawCells,
  drawShades,
  heatFor,
  sceneColumns,
} from '../scene'
import { tintFor } from '../tint'
import { WAVE } from '../wave'

const TIMES = Array.from({ length: 40 }, (_, i) => i * 0.37)
const inked = (heat: number, time: number) =>
  drawCells(CAMPFIRE, time, heat, FIRE_ROWS)
    .flat()
    .filter(({ glyph }) => glyph !== ' ' && glyph !== '·').length
const average = (heat: number) =>
  TIMES.reduce((sum, time) => sum + inked(heat, time), 0) / TIMES.length

test('a scene fills its rows and columns at every size', () => {
  for (const scene of Object.values(SCENES)) {
    if (!scene) continue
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

/** The scene as text, a line to a row. */
const glyphs = (scene: Scene, time: number, heat: number) =>
  drawCells(scene, time, heat, FIRE_ROWS)
    .map(row => row.map(({ glyph }) => glyph).join(''))
    .join('\n')

test('every scene moves at work and shows a signal, at rest as well', () => {
  for (const scene of [WAVE, ROCKET, PENGUIN]) {
    const frames = TIMES.map(time => JSON.stringify(drawCells(scene, time, 0.8, FIRE_ROWS)))
    expect(new Set(frames).size).toBeGreaterThan(5)
    for (const heat of [0, 1]) {
      for (const signal of ['waiting', 'context', 'tool', 'done'] as const) {
        const told = drawCells(scene, 1, heat, FIRE_ROWS, tintFor(signal, 0))
        expect(told).not.toEqual(drawCells(scene, 1, heat, FIRE_ROWS))
      }
    }
  }
})

test('the sea is calm at rest and higher the more tokens are used', () => {
  // The top half stays clear, whenever the work ended.
  for (const time of TIMES) {
    expect(glyphs(WAVE, time, 0).split('\n').slice(0, 2).join('').trim()).toBe('')
  }
  // Rows the highest wave reaches, spray aside.
  const reach = (heat: number) =>
    Math.max(
      ...TIMES.map(
        time => glyphs(WAVE, time, heat).split('\n').filter(row => /[^ ·]/.test(row)).length,
      ),
    )
  expect(reach(heatFor(0)) < reach(1)).toBe(true)
})

test('the rocket stands on its pad at rest and leaves it at work', () => {
  const rows = (heat: number) => glyphs(ROCKET, 1, heat).split('\n')
  expect(rows(0)[0]!.trim()).toBe('')
  expect(rows(1)[0]!.trim()).not.toBe('')
  // At rest nothing changes: no flame, no stars.
  expect(glyphs(ROCKET, 1, 0)).toBe(glyphs(ROCKET, 2.3, 0))
  expect(rows(0).join('').includes('·')).toBe(false)
})

test('the penguin waddles to and fro at work and stands in the middle at rest', () => {
  // The columns of its feet: orange dots just above the ice.
  const feet = (time: number, heat: number, rows: number) => {
    const at = (rows === FIRE_ROWS ? PENGUIN : PENGUIN.short!).at(time, heat)

    return Array.from({ length: PENGUIN.columns }, (_, x) => x).filter(
      x => at(x - PENGUIN.columns / 2 + 0.5, 1.5) !== undefined,
    )
  }
  for (const rows of [FIRE_ROWS, FIRE_ROWS - 1]) {
    // Whenever the work ended, it stands on both feet and does not slide.
    for (const time of TIMES) expect(feet(time, 0, rows)).toEqual([6, 8])

    // Redrawn once a second, it still changes feet and gets to both sides.
    for (const heat of [heatFor(0), 1]) {
      let fire = { heat, burnt: 0 }
      const walked = Array.from({ length: 40 }, () => {
        fire = burn(fire, true, heat === 1 ? 1e9 : 0, 1000)

        return { step: Math.floor(fire.burnt * 2), feet: feet(fire.burnt, fire.heat, rows) }
      })
      expect(walked.every(one => one.feet.length === 1)).toBe(true)
      const changes = walked.filter((one, i) => i > 0 && (one.step - walked[i - 1]!.step) % 2 === 1)
      expect(changes.length).toBeGreaterThan(20)
      const places = walked.map(one => one.feet[0]!)
      expect(Math.min(...places) < 5 && Math.max(...places) > 9).toBe(true)
    }
  }
})
