import { expect, test } from 'claude-code/testing'

import { BESTIE } from '../bestie'
import { CAMPFIRE } from '../campfire'
import { CANDLE } from '../candle'
import { SCENES } from '../layout'
import { ROCKET } from '../rocket'
import {
  FIRE_ROWS,
  type Scene,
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
  for (const scene of [WAVE, ROCKET, BESTIE]) {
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

test('one dancer stands at rest and repeats eight beats at work', () => {
  expect(glyphs(BESTIE, 1, 0)).toBe(glyphs(BESTIE, 2.3, 0))
  // Alone, in the middle of the stage: the sides are empty above the floor.
  const rows = glyphs(BESTIE, 1, 0).split('\n').slice(0, 3)
  for (const row of rows) {
    expect(row.length).toBe(13)
    expect(row.slice(0, 3).trim() + row.slice(10).trim()).toBe('')
    expect(row.slice(5, 8).trim()).not.toBe('')
  }

  const beat = 1 / 1.39
  const at = (beats: number) => glyphs(BESTIE, (beats + 0.8) * beat, 0.8).split('\n').slice(0, 3)
  const routine = Array.from({ length: 8 }, (_, i) => at(i).join('\n'))
  // Two of the counts come twice; every other beat has a pose of its own.
  expect(new Set(routine).size).toBe(6)
  expect(Array.from({ length: 8 }, (_, i) => at(i + 8).join('\n'))).toEqual(routine)
  // The seventh throws her arms wider than any other.
  const width = (pose: string[]) => {
    const inked = pose.flatMap(row => [...row].flatMap((glyph, x) => (glyph === ' ' ? [] : [x])))

    return Math.max(...inked) - Math.min(...inked)
  }
  const widths = Array.from({ length: 8 }, (_, i) => width(at(i)))
  expect(widths.indexOf(Math.max(...widths))).toBe(6)
})
