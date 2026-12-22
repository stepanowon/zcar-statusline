import { type Ramp, type Rgb, mix, ramp } from './rgb'
import { type Scene, SOLID, clamp, hash, noise } from './scene'
import { type Tint, tintRamp } from './tint'

/** The water from the deep up to its surface: navy, clear of a tool's cyan. */
const WATER: Ramp = [
  [0, [0x10, 0x1c, 0x5c]],
  [0.55, [0x1e, 0x3c, 0xa0]],
  [1, [0x4a, 0x78, 0xe6]],
]
const FOAM: Rgb = [0xec, 0xf4, 0xff]

/** Where the water lies when nothing moves it. */
const LEVEL = 2.4

/** How high the swell goes: a calm sea without heat, breakers at the full one. */
const swell = (heat: number) => 0.18 + 2.1 * heat ** 3

/** The height of the surface at `x`: a long swell with shorter waves on it. */
function surface(x: number, time: number, heat: number): number {
  // Leant forward: a wave is steeper on the side it runs to.
  const phase = x * 0.55 - time * 2.4
  const long = Math.sin(phase - 0.45 * Math.cos(phase))
  const short = 0.25 * Math.sin(x * 1.2 - time * 3.7 + 1) + 0.25 * noise(x * 0.5, time * 0.9)

  // The bottom never shows, however deep the trough.
  return Math.max(0.9, LEVEL + swell(heat) * (long + short))
}

function look(x: number, y: number, time: number, heat: number, tint: Tint): Rgb | undefined {
  const top = surface(x, time, heat)
  const under = top - y
  if (under < 0) return undefined

  const water = ramp(tintRamp(WATER, tint), clamp(1 - under / 3.2))
  // Foam on the crests alone, more of it the rougher the sea.
  const crest = clamp((top - LEVEL - 0.7) / 1.4) * clamp(1.6 * heat - 0.5)
  const foam = crest * clamp(1.25 - under / 0.9)

  return foam > 0 ? mix(water, FOAM, foam) : water
}

/** How many drops may be in the air at once. */
const DROPS = 5

/** Spray thrown up from the crests, which falls back. */
function sprayAt(time: number, heat: number) {
  return Array.from({ length: DROPS }, (_, i) => {
    const beat = time * (0.9 + 0.13 * i) + i * 0.41
    const age = beat - Math.floor(beat)
    const x = (hash(Math.floor(beat), i + 80) - 0.5) * 13

    return {
      x: x + age * 1.5,
      y: surface(x, time, heat) + 0.6 + 5 * age * (1 - age),
      light: 1 - 0.6 * age,
      isUp: hash(Math.floor(beat), i + 20) < (heat - 0.6) * 2.2,
    }
  }).filter(({ isUp, y }) => isUp && y < 8)
}

/** The sea in lines: its surface, and ripples in the water below. */
function lettersAt(time: number, heat: number, rows: number): string[] | undefined {
  if (rows < 3) return undefined
  const columns = Math.round((WAVE.columns * rows) / WAVE.rows)
  // The surface over each column, in rows from the bottom.
  const tops = Array.from({ length: columns + 2 }, (_, i) => {
    const x = ((i - 0.5) / columns - 0.5) * WAVE.width

    return Math.min(rows - 0.01, (surface(x, time, heat) * rows) / (WAVE.rows * 2))
  })

  return Array.from({ length: rows }, (_, row) => {
    const up = rows - 1 - row

    return Array.from({ length: columns }, (_, column) => {
      const [before, top, after] = [column, column + 1, column + 2].map(i => tops[i]!) as [number, number, number]
      const level = Math.floor(top)
      if (up > level) return ' '
      if (up < level) return (column + 2 * row) % 4 === 0 ? '~' : SOLID
      if (Math.floor(after) > level) return '/'
      if (Math.floor(before) > level) return '\\'

      return top - level < 0.35 ? '_' : top - level < 0.7 ? '-' : '~'
    }).join('')
  })
}

/** A sea: calm at rest, with higher and faster waves the more tokens are used. */
export const WAVE: Scene = {
  rows: 4,
  columns: 14,
  width: 14,
  at: (time, heat, tint) => (x, y) => look(x, y, time, heat, tint),
  sparks: sprayAt,
  letters: lettersAt,
  sparkColor: FOAM,
}
