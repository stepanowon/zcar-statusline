import { formatTokens } from './usage'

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

/** An unlit lamp, its afterglow, full red, and the hot core. */
const LAMP = [
  [0, 0x24, 0x04, 0x06],
  [0.35, 0x7a, 0x04, 0x08],
  [0.75, 0xff, 0x14, 0x10],
  [1, 0xff, 0x7a, 0x4c],
] as const

export function color(level: number): string {
  const upper = Math.max(1, LAMP.findIndex(stop => stop[0] >= level))
  const from = LAMP[upper - 1] ?? LAMP[0]
  const to = LAMP[upper] ?? LAMP[3]
  const share = (level - from[0]) / (to[0] - from[0])

  return `#${([1, 2, 3] as const)
    .map(i => Math.round(from[i] + (to[i] - from[i]) * share))
    .map(part => part.toString(16).padStart(2, '0'))
    .join('')}`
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

export function formatRate(tokensPerSecond: number): string {
  return `${formatTokens(tokensPerSecond).padStart(5)} tok/s`
}
