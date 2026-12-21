export type Rgb = readonly [number, number, number]

/** Colors at points from 0 to 1, in order, blended in between. */
export type Ramp = readonly (readonly [number, Rgb])[]

export const mix = (from: Rgb, to: Rgb, share: number): Rgb => [
  from[0] + (to[0] - from[0]) * share,
  from[1] + (to[1] - from[1]) * share,
  from[2] + (to[2] - from[2]) * share,
]

/** The ramp's color at `level`; beyond its ends, the color at that end. */
export function ramp(stops: Ramp, level: number): Rgb {
  const upper = stops.findIndex(([at]) => at >= level)
  const to = stops[upper] ?? stops[stops.length - 1]!
  const from = stops[upper - 1] ?? to

  return to === from
    ? to[1]
    : mix(from[1], to[1], (level - from[0]) / (to[0] - from[0]))
}

export const hex = (rgb: Rgb) =>
  `#${rgb.map(part => Math.round(part).toString(16).padStart(2, '0')).join('')}`
