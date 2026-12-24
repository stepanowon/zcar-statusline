import type { Rgb } from './rgb'
import { BUSY_HEAT, type Moment, type Scene, clamp, columnAt } from './scene'
import { tintRgb } from './tint'

export const COFFEE: Rgb = [0x86, 0x4a, 0x20]
const CREMA: Rgb = [0xd8, 0x9c, 0x50]
const GLASS: Rgb = [0xd4, 0xdc, 0xe8]
const SAUCER: Rgb = [0x8c, 0x96, 0xaa]
const STEAM: Rgb = [0xa8, 0xb2, 0xc4]

const COLUMNS = 13
/** The mug's walls; what is between them is seen through the glass. */
const LEFT = 2
const RIGHT = 9
/** The saucer and the mug's bottom are below the coffee. */
const FLOOR = 2

/** The heat above which it steams. */
const STEAMING = 0.3

/** Where the steam rises from, and while the coffee boils; the wisps curl together, so that none meet. */
const WISPS = [4, 7]
const BOILING_WISPS = [4, 6, 8]

/** Whether steam is seen `above` the coffee, which it leaves in curls. */
function isSteam(column: number, above: number, time: number, heat: number, rise: number) {
  if (heat < STEAMING || above >= rise * clamp(heat / 0.75)) return false

  const curl = Math.round(1.2 * Math.sin(above * 1.1 - time * 3))

  return (heat > BUSY_HEAT ? BOILING_WISPS : WISPS).some(from => from + curl === column)
}

/** Whether a drop runs down the glass at this height. */
const isDrip = (up: number, time: number, side: number, depth: number) =>
  Math.floor(time * 4 + side * 2) % (depth + 2) === FLOOR + depth - up

function look(
  column: number,
  up: number,
  depth: number,
  { time, heat, tint, alarm }: Moment,
): Rgb | undefined {
  // Nearly drunk up, to warn.
  const level = alarm ? 1 : depth
  const brim = FLOOR + depth
  const isBoiling = heat > BUSY_HEAT && !alarm
  const isInside = column > LEFT && column < RIGHT

  if (up === 0) return column >= LEFT - 1 && column <= RIGHT + 1 ? SAUCER : undefined
  // A ring of three dots, which in a low mug reaches down to its bottom.
  const ring = up - (brim - 2)
  const isHandle = Math.abs(ring) === 1 ? column === RIGHT + 1 : ring === 0 && column === RIGHT + 2
  if (up === 1) return isInside || isHandle ? GLASS : undefined
  if (isInside && up < FLOOR + level) {
    return tintRgb(up === FLOOR + level - 1 ? CREMA : COFFEE, tint)
  }
  if (isBoiling) {
    if (up === brim && isInside && (column + Math.floor(time * 5)) % 3 !== 0) {
      return tintRgb(CREMA, tint)
    }
    if ((column === LEFT || column === RIGHT) && isDrip(up, time, column === LEFT ? 0 : 1, depth)) {
      return tintRgb(CREMA, tint)
    }
  }
  if (up < brim) {
    if (column === LEFT || column === RIGHT || isHandle) return GLASS
  }

  return isSteam(column, up - FLOOR - level, time, heat, 5) ? STEAM : undefined
}

/** The mug in lines: its coffee, and the steam that curls above it. */
function lettersAt({ time, heat, alarm }: Moment, rows: number): string[] | undefined {
  if (rows < 3) return undefined
  const isOdd = Math.floor(time * 3) % 2 === 1
  const isBoiling = heat > BUSY_HEAT && !alarm
  const steam =
    heat < STEAMING
      ? ''
      : isBoiling
        ? isOdd ? '   ( ) ( )' : '    ) ( )'
        : isOdd ? '    (  (' : '    )  )'
  // The foam drifts over the coffee.
  const drift = Math.floor(time * 5) % 3
  const full = isBoiling ? 'oO~oO~oO~'.slice(drift, drift + 6) : '~~~~~~'
  const left = isBoiling && isOdd ? '!' : '|'
  const empty = ' '.repeat(6)
  const cup =
    rows === 3
      ? [`  ${left}${alarm ? empty : full}|-.`, `  \\${alarm ? '~~~~~~' : '______'}/-'`]
      : [
          `  ${left}${alarm ? empty : full}|-.`,
          `  |${alarm ? '~~~~~~' : empty}| |`,
          "  \\______/-'",
        ]

  return [steam, ...cup].map(row => row.padEnd(COLUMNS))
}

/** A mug with room for coffee `depth` dots deep. */
const scene = (rows: number, depth: number): Scene => ({
  rows,
  columns: COLUMNS,
  width: COLUMNS,
  at: moment => (x, y) =>
    look(columnAt(x, COLUMNS), Math.floor(y), depth, moment),
  letters: lettersAt,
})

/** A glass of coffee: cold at rest, steaming at work, boiling over with many tokens. */
export const COFFEE_MUG: Scene = { ...scene(4, 3), short: scene(3, 2) }
