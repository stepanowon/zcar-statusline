import type { Rgb } from './rgb'
import { BUSY_HEAT, MOVING_HEAT, type Moment, type Scene, columnAt, hash, roamFor, toAndFro } from './scene'
import { tintRgb } from './tint'

/** What each letter of the fish below is painted in. */
const PAINTS: Record<string, Rgb> = {
  O: [0xff, 0x8a, 0x24],
  W: [0xff, 0xf4, 0xe6],
  // The eye.
  K: [0x1c, 0x1c, 0x2c],
}
export const WATER: Rgb = [0x24, 0x54, 0xa8]
export const SURFACE: Rgb = [0x5c, 0x94, 0xe0]
export const BUBBLE: Rgb = [0xcc, 0xe8, 0xff]
export const GLASS: Rgb = [0x9c, 0xac, 0xbc]
export const SAND: Rgb = [0xd0, 0xb0, 0x78]
export const WEED: Rgb = [0x3c, 0xa8, 0x58]

/**
 * The fish on its way to the right, a letter to a square dot, from the top. Its
 * tail, before the first column, opens and closes.
 */
const FISH = ['  OWO ', ' OOWKO', '  OWO ']
const LENGTH = 6

export const COLUMNS = 16
/** The columns the fish can start in, between the panes. */
const PATH = COLUMNS - 2 - LENGTH
/**
 * Dots swum in a second of burning, whatever the heat: more tokens burn faster,
 * and a tempo of their own would make the fish jump whenever it changed.
 */
const TEMPO = 3
export const WEEDS = [2, 13]

/** Where the fish is, in a tank whose water ends at `level`. */
function poseAt(time: number, heat: number, level: number) {
  const isSwimming = heat > MOVING_HEAT
  const step = Math.floor(time * TEMPO)
  const { place, isBack } = toAndFro(step, PATH)
  // It keeps clear of the surface, and rests on the sand.
  const room = Math.max(0, level - 3)
  const height = room * (0.5 + 0.5 * Math.sin(time * 1.3))

  return {
    left: 1 + PATH / 2 + Math.round(place * roamFor(heat)),
    low: 1 + Math.round(height * roamFor(heat)),
    isBack: isSwimming && isBack,
    isTailOpen: !isSwimming || step % 2 === 0,
  }
}

/** Whether something in a column would touch what is `long` columns from `left` on. */
export const isBeside = (column: number, left: number, long: number) =>
  column >= left - 1 && column <= left + long

/** The bubbles on their way up: a few at work, many with many tokens. */
export function bubblesAt(time: number, heat: number, level: number) {
  return Array.from({ length: heat < 0.3 ? 0 : heat > BUSY_HEAT ? 7 : 2 }, (_, i) => {
    const beat = time * (0.5 + 0.07 * i) + i * 0.37
    const age = beat - Math.floor(beat)

    return {
      column: 1 + Math.floor(hash(Math.floor(beat), i + 40) * (COLUMNS - 2)),
      up: 1 + Math.floor(age * level),
    }
  })
}

const scene = (rows: number, full: number): Scene => ({
  rows,
  columns: COLUMNS,
  width: COLUMNS,
  at: ({ time, heat, tint, alarm }) => {
    // The tank runs dry, to warn.
    const level = alarm ? 3 : full
    const { left, low, isBack, isTailOpen } = poseAt(time, heat, level)
    // Those that touch the fish are left out, as they would change its shape.
    const bubbles = bubblesAt(time, heat, level).filter(
      ({ column, up }) => !isBeside(column, left, LENGTH) || up < low - 1 || up > low + 3,
    )
    const sway = heat > MOVING_HEAT ? Math.floor(time * 1.5) % 2 : 0

    return (x, y) => {
      const column = columnAt(x, COLUMNS)
      const up = Math.floor(y)
      if (column === 0 || column === COLUMNS - 1) return GLASS
      if (up === 0) return SAND
      if (up > level) return undefined

      const across = isBack ? left + LENGTH - 1 - column : column - left
      const row = low + 2 - up
      const letter = FISH[row]?.[across]
      if (across === 0 && (isTailOpen ? row === 0 || row === 2 : row === 1)) {
        return tintRgb(PAINTS.O!, tint)
      }
      const paint = letter && PAINTS[letter]
      if (paint) return letter === 'O' ? tintRgb(paint, tint) : paint
      if (bubbles.some(one => one.column === column && one.up === up)) return BUBBLE
      if (up < level && up <= 3 && WEEDS.some(at => at + ((up + sway) % 2) === column)) return WEED

      return tintRgb(up === level ? SURFACE : WATER, tint)
    }
  },
  letters: (moment, count) => lettersAt(moment, count, full),
})

/** The tank in lines: the surface, the fish and its bubbles. */
function lettersAt(
  { time, heat, alarm }: Moment,
  rows: number,
  full: number,
): string[] | undefined {
  if (rows < 3) return undefined
  const { left, low, isBack } = poseAt(time, heat, full)
  const inside = COLUMNS - 2
  // From the top: the surface, the water and the sand.
  const lines = Array.from({ length: rows }, () => Array<string>(inside).fill(' '))
  const top = alarm ? rows - 2 : 0
  const put = (row: number, at: number, text: string) =>
    Array.from(text).forEach((glyph, i) => {
      if (lines[row] && at + i >= 0 && at + i < inside) lines[row]![at + i] = glyph
    })

  put(top, 0, '~'.repeat(inside))
  put(rows - 1, 0, '_'.repeat(inside))
  const isHigh = rows > 3 && !alarm && low > 2
  const fishRow = rows - (isHigh ? 3 : 2)
  for (const { column, up } of bubblesAt(time, heat, full)) {
    const row = rows - 1 - Math.floor((up * rows) / (full + 1))
    if (row === fishRow && isBeside(column, left, LENGTH)) continue
    if (row > top && row < rows - 1) put(row, column - 1, 'o')
  }
  put(fishRow, left - 1, isBack ? "<')))<" : ">((('>")

  return lines.map(line => `|${line.join('')}|`)
}

/** A goldfish in its tank: it rests on the sand, and swims the faster the more tokens are used. */
export const FISH_TANK: Scene = { ...scene(4, 6), short: scene(3, 4) }
