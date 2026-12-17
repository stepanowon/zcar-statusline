/** The stretch of recent usage that sets the speed. */
export const WINDOW_MS = 5000
export const TRACK_CELLS = 24

/** Cells per second while working with no tokens moving, and at full speed. */
const MIN_SPEED = 4
const MAX_SPEED = 44
/** Tokens per second that reach full speed. */
const MAX_RATE = 5000

/**
 * Log scale: streamed output runs at tens of tokens a second while a large
 * prompt lands thousands at once, and both should be visible as a change.
 */
export function speedFor(tokensPerSecond: number): number {
  const level = Math.log1p(Math.max(0, tokensPerSecond)) / Math.log1p(MAX_RATE)

  return MIN_SPEED + (MAX_SPEED - MIN_SPEED) * Math.min(1, level)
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

type Ramp = readonly (readonly [number, number, number, number])[]

/** An unlit lamp, its embers, deep red, full red, and the white-hot core. */
const LAMP: Ramp = [
  [0, 0x2a, 0x06, 0x09],
  [0.2, 0x5c, 0x06, 0x0c],
  [0.5, 0xc4, 0x0c, 0x12],
  [0.78, 0xff, 0x24, 0x18],
  [0.92, 0xff, 0x7a, 0x48],
  [1, 0xff, 0xd9, 0xb8],
]

/** The dark housing, and the red light the lamps throw on it. */
const HOUSING: Ramp = [
  [0, 0x0a, 0x0a, 0x0c],
  [0.4, 0x1e, 0x06, 0x09],
  [1, 0x6e, 0x10, 0x10],
]

function blend(ramp: Ramp, level: number): string {
  const upper = ramp.findIndex(stop => stop[0] >= level)
  const to = ramp[upper] ?? ramp[ramp.length - 1]!
  const from = ramp[upper - 1] ?? to
  const share = to === from ? 0 : (level - from[0]) / (to[0] - from[0])

  return `#${([1, 2, 3] as const)
    .map(i => Math.round(from[i] + (to[i] - from[i]) * share))
    .map(part => part.toString(16).padStart(2, '0'))
    .join('')}`
}

export function color(level: number): string {
  return blend(LAMP, level)
}

/** The housing behind each lamp, lit by that lamp and its neighbours. */
export function halo(lit: number[]): string[] {
  return lit.map((level, i) =>
    blend(
      HOUSING,
      level * 0.5 + ((lit[i - 1] ?? 0) + (lit[i + 1] ?? 0)) * 0.25,
    ),
  )
}

/** A lamp drawn by density alone, for terminals that show no color. */
export function shade(level: number): string {
  if (level < 0.12) return '·'
  if (level < 0.35) return '░'
  if (level < 0.6) return '▒'

  return level < 0.85 ? '▓' : '█'
}

/** A rough count for text still streaming; the API's own count corrects it. */
export function estimateTokens(text: string): number {
  let ascii = 0
  let other = 0

  for (const char of text) {
    if (char.charCodeAt(0) < 128) ascii++
    else other++
  }

  return ascii / 4 + other * 0.8
}
