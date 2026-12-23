import type { Rgb } from './rgb'
import { type Alarm, type Scene, clamp } from './scene'
import { type Tint, tintRgb } from './tint'

const COFFEE: Rgb = [0x86, 0x4a, 0x20]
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

/** The heat above which it boils over. */
const BOILING = 0.88
/** The heat above which it steams. */
const STEAMING = 0.3

/** Where the steam rises from, the last only while the coffee boils. */
const WISPS = [4, 7, 5.5]

/** Whether steam is seen `above` the coffee, which it leaves in curls. */
function isSteam(column: number, above: number, time: number, heat: number, rise: number) {
  if (heat < STEAMING || above >= rise * clamp(heat / 0.75)) return false

  return WISPS.slice(0, heat > BOILING ? 3 : 2).some(
    (from, i) => Math.round(from + 1.2 * Math.sin(above * 1.1 - time * 3 + i * 2.2)) === column,
  )
}

/** Whether a drop runs down the glass at this height. */
const isDrip = (up: number, time: number, side: number, depth: number) =>
  Math.floor(time * 4 + side * 2) % (depth + 2) === FLOOR + depth - up

function look(
  column: number,
  up: number,
  time: number,
  heat: number,
  depth: number,
  tint: Tint,
  alarm: Alarm,
): Rgb | undefined {
  // Nearly drunk up, to warn.
  const level = alarm ? 1 : depth
  const brim = FLOOR + depth
  const isBoiling = heat > BOILING && !alarm
  const isInside = column > LEFT && column < RIGHT

  if (up === 0) return column >= LEFT - 1 && column <= RIGHT + 1 ? SAUCER : undefined
  if (up === 1) return isInside ? GLASS : undefined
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
    if (column === LEFT || column === RIGHT) return GLASS
    const isHandle =
      up === FLOOR || up === brim - 1 ? column === RIGHT + 1 : column === RIGHT + 2
    if (isHandle) return GLASS
  }

  return isSteam(column, up - FLOOR - level, time, heat, 5) ? STEAM : undefined
}

/** The mug in lines: its coffee, and the steam that curls above it. */
function lettersAt(time: number, heat: number, rows: number, alarm?: Alarm): string[] | undefined {
  if (rows < 3) return undefined
  const isOdd = Math.floor(time * 3) % 2 === 1
  const isBoiling = heat > BOILING && !alarm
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
  at: (time, heat, tint, alarm) => (x, y) =>
    look(Math.floor(x + COLUMNS / 2), Math.floor(y), time, heat, depth, tint, alarm),
  letters: lettersAt,
})

/** A glass of coffee: cold at rest, steaming at work, boiling over with many tokens. */
export const COFFEE_MUG: Scene = { ...scene(4, 3), short: scene(3, 2) }
