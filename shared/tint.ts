import type { Ramp, Rgb } from './rgb'

/**
 * What the light tells beyond its speed, from the most to the least urgent:
 * a prompt waits on the person, the context has reached where it is
 * compacted, a tool runs, a turn has just ended, the 5h limit is nearly used
 * up. That one may hold for hours, so it hides none of the others.
 */
export const SIGNALS = ['waiting', 'context', 'tool', 'done', 'limit'] as const
export type Signal = (typeof SIGNALS)[number]

/** What the session is doing, in words: a signal, or whether anything runs. */
export type State = Signal | 'working' | 'idle'

/** The hue each signal gives the light, in degrees. */
const HUES: Record<Signal, number> = {
  waiting: 40,
  context: 285,
  tool: 195,
  done: 130,
  limit: 330,
}

/**
 * A light's colors in one hue, each keeping its own lightness and saturation,
 * and how bright they are, 0 to 1. Without a tint a light keeps its own.
 */
export type Tint = { hue: number; gain: number } | undefined

/** The most urgent of the signals that hold. */
export function topSignal(
  holds: Partial<Record<Signal, boolean>>,
): Signal | undefined {
  return SIGNALS.find(signal => holds[signal])
}

/** A signal's tint; a waiting prompt pulses once a second while `isPulsing`. */
export function tintFor(
  signal: Signal | undefined,
  now: number,
  isPulsing = true,
): Tint {
  if (signal === undefined) return undefined
  const gain =
    signal === 'waiting' && isPulsing
      ? 0.55 + 0.45 * Math.cos((now / 1000) * 2 * Math.PI)
      : 1

  return { hue: HUES[signal], gain }
}

/** A color's saturation and lightness, 0 to 1: all a tint keeps of it. */
function toSl([r, g, b]: Rgb): [number, number] {
  const [red, green, blue] = [r / 255, g / 255, b / 255]
  const high = Math.max(red, green, blue)
  const low = Math.min(red, green, blue)
  const light = (high + low) / 2
  const chroma = high - low
  const saturation =
    chroma === 0 ? 0 : chroma / (1 - Math.abs(2 * light - 1))

  return [saturation, light]
}

function fromHsl(hue: number, saturation: number, light: number): Rgb {
  const chroma = (1 - Math.abs(2 * light - 1)) * saturation
  const at = (hue / 60) % 6
  const middle = chroma * (1 - Math.abs((at % 2) - 1))
  const [r, g, b] =
    at < 1
      ? [chroma, middle, 0]
      : at < 2
        ? [middle, chroma, 0]
        : at < 3
          ? [0, chroma, middle]
          : at < 4
            ? [0, middle, chroma]
            : at < 5
              ? [middle, 0, chroma]
              : [chroma, 0, middle]
  const lift = light - chroma / 2

  return [(r + lift) * 255, (g + lift) * 255, (b + lift) * 255]
}

/** A color in the tint's hue and brightness. */
export function tintRgb(rgb: Rgb, tint: Tint): Rgb {
  if (!tint) return rgb
  const [saturation, light] = toSl(rgb)
  const [r, g, b] = fromHsl(tint.hue, saturation, light)

  return [r * tint.gain, g * tint.gain, b * tint.gain]
}

/** Ramps already tinted, by ramp and then by hue and brightness. */
const tinted = new WeakMap<Ramp, Map<string, Ramp>>()

/** The ramp in the tint's colors; kept, as it is asked for every frame. */
export function tintRamp(stops: Ramp, tint: Tint): Ramp {
  if (!tint) return stops
  // Brightness in steps of 5%, so that a pulse makes few ramps.
  const gain = Math.round(tint.gain * 20) / 20
  const key = `${tint.hue}:${gain}`
  const byKey = tinted.get(stops) ?? new Map<string, Ramp>()
  tinted.set(stops, byKey)

  let found = byKey.get(key)
  if (!found) {
    found = stops.map(([at, rgb]) => [at, tintRgb(rgb, { hue: tint.hue, gain })] as const)
    byKey.set(key, found)
  }

  return found
}
