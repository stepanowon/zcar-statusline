import { rateLevel } from './rate'
import { type Ramp, hex, ramp } from './rgb'
import { type Tint, tintRamp } from './tint'

export const TRACK_CELLS = 24

/** Cells per second while working with no tokens moving, and at full speed. */
const MIN_SPEED = 4
const MAX_SPEED = 44

export function speedFor(tokensPerSecond: number): number {
  return MIN_SPEED + (MAX_SPEED - MIN_SPEED) * rateLevel(tokensPerSecond)
}

/**
 * Each cell's brightness from 0 to 1 once the head has travelled `distance`,
 * bouncing at both ends: a lamp flares as the head arrives and then dies away
 * slowly. Distances are fractional, so the light glides between cells.
 */
export function glow(
  distance: number,
  speed: number,
  cells = TRACK_CELLS,
): number[] {
  const period = 2 * (cells - 1)
  // Longer when fast, so one frame's jump leaves no gap behind the head.
  const tail = 2.5 + speed * 0.07
  // The lamps go dark as the scanner coasts to a stop.
  const power = Math.min(1, speed / MIN_SPEED)

  return Array.from({ length: cells }, (_, cell) => {
    // The head crosses a cell twice a period: on its way out and back.
    const crossings = [cell, period - cell].map(at => {
      const since = (((distance - at) % period) + period) % period
      const until = period - since

      return Math.max(Math.exp(-since / tail), 1 - until / 1.5)
    })

    return power * Math.max(0, ...crossings)
  })
}

/** An unlit lamp, its embers, deep red, full red, and the white-hot core. */
const LAMP: Ramp = [
  [0, [0x2a, 0x06, 0x09]],
  [0.2, [0x5c, 0x06, 0x0c]],
  [0.5, [0xc4, 0x0c, 0x12]],
  [0.78, [0xff, 0x24, 0x18]],
  [0.92, [0xff, 0x7a, 0x48]],
  [1, [0xff, 0xd9, 0xb8]],
]

/** The dark housing, and the red light the lamps throw on it. */
const HOUSING: Ramp = [
  [0, [0x0a, 0x0a, 0x0c]],
  [0.4, [0x1e, 0x06, 0x09]],
  [1, [0x6e, 0x10, 0x10]],
]

const blend = (stops: Ramp, level: number, tint: Tint) =>
  hex(ramp(tintRamp(stops, tint), level))

export function color(level: number, tint?: Tint): string {
  return blend(LAMP, level, tint)
}

/** The housing behind each lamp, lit by that lamp and its neighbours. */
export function halo(lit: number[], tint?: Tint): string[] {
  return lit.map((level, i) =>
    blend(
      HOUSING,
      level * 0.5 + ((lit[i - 1] ?? 0) + (lit[i + 1] ?? 0)) * 0.25,
      tint,
    ),
  )
}

/** Every lamp at one brightness: the scanner holding still to tell something. */
export const steady = (level: number, cells = TRACK_CELLS) =>
  Array<number>(cells).fill(level)

/** A lamp drawn by density alone, for terminals that show no color. */
export function shade(level: number): string {
  if (level < 0.12) return '·'
  if (level < 0.35) return '░'
  if (level < 0.6) return '▒'

  return level < 0.85 ? '▓' : '█'
}
