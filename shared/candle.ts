import { type Rgb, mix } from './rgb'
import { type Alarm, BUSY_HEAT, type Scene, clamp, flameColor, noise } from './scene'
import { type Tint, tintRgb } from './tint'

const WAX: Rgb = [0xd8, 0xc8, 0xa8]
const SHADED_WAX: Rgb = [0x9a, 0x86, 0x68]
/** Wax the flame shines through. */
const LIT_WAX: Rgb = [0xff, 0xc8, 0x78]
const BRASS: Rgb = [0x9c, 0x70, 0x2c]
const EMBER: Rgb = [0xd8, 0x44, 0x14]

/** Half the candle's width. */
const RADIUS = 1.5
/** The heat below which the wick shows through the flame. */
const LOW_HEAT = 0.2
/** The dish it stands in. */
const DISH = { radius: 3.1, height: 0.5 }
/** The flame: how far above the wax it starts, and half its width at full heat. */
const FLAME = { foot: 0.3, half: 1.25 }

function look(
  x: number,
  y: number,
  heat: number,
  top: number,
  height: number,
  sway: number,
  tint: Tint,
): Rgb | undefined {
  const t = (y - top - FLAME.foot) / Math.max(0.01, height)
  if (t > 0 && t < 1) {
    // A drop: round below, drawn out to a point above, which bends the most.
    const half =
      FLAME.half * (0.6 + 0.4 * heat) * Math.min(1, (t / 0.28) ** 0.5) *
      (t < 0.28 ? 1 : (1 - (t - 0.28) / 0.72) ** 0.8)
    const inside = 1 - Math.abs(x - sway * t * t) / half
    if (inside > 0) return flameColor(clamp(0.3 + 1.1 * inside - 0.4 * t), tint)
  }
  // The wick glows on when the flame has gone out.
  // It is as wide and tall as a square dot, or its color would blur.
  if (heat < LOW_HEAT && y >= top && y < top + 1 && Math.abs(x) < 0.5) {
    return tintRgb(EMBER, tint)
  }
  if (y < DISH.height && Math.abs(x) < DISH.radius) return BRASS
  if (y < top && Math.abs(x) < RADIUS) {
    const body = mix(WAX, SHADED_WAX, clamp((x + RADIUS) / (2 * RADIUS)))

    return mix(body, LIT_WAX, heat * clamp(1 - (top - y) / 2.4))
  }

  return undefined
}

/** The candle in lines: its flame leans and leaps, or its wick glows. */
function lettersAt(time: number, heat: number, rows: number, alarm?: Alarm): string[] | undefined {
  if (rows < 3) return undefined
  const wax = ['  | |  ', ' _|_|_ ']
  const none = ' '.repeat(7)
  const isHot = heat > BUSY_HEAT
  const lean = noise(time * 1.3, 9) + 0.5 * noise(time * 4, 5)
  const heart =
    lean < -0.15 ? '\\' : lean > 0.15 ? '/' : noise(time * 3.2, 3) > 0 ? '*' : '^'
  const flame =
    heat < LOW_HEAT ? '   .   ' : isHot ? `  {${heart}}  ` : `  (${heart})  `
  const tip =
    heat < 0.5 ? none : isHot ? '  /^\\  ' : lean < -0.15 ? '  \\    ' : lean > 0.15 ? '    /  ' : '   ^   '

  // Burnt down to its dish, which leaves the flame a row lower.
  if (alarm) return [...(rows === 3 ? [] : [none]), tip, flame, wax[1]!]

  return rows === 3 ? [flame, ...wax] : [tip, flame, ...wax]
}

/** Where the wax ends once it has burnt down, to warn. */
const STUB = 1

/**
 * A candle whose wax ends at `top`: one quiet flame, taller up to its `reach`
 * and less steady the hotter it burns.
 */
const candle = (rows: number, top: number, reach: number): Scene => ({
  rows,
  columns: 7,
  width: 7,
  at: (time, heat, tint, alarm) => {
    const flicker = 0.05 + 0.12 * heat ** 4
    const height =
      reach * heat * (1 - flicker + flicker * noise(time * 3.2, 3))
    const sway =
      (0.5 + 0.6 * heat ** 4) * noise(time * 1.3, 9) + 0.25 * noise(time * 4, 5)

    return (x, y) => look(x, y, heat, alarm ? STUB : top, height, sway, tint)
  },
  letters: lettersAt,
})

export const CANDLE: Scene = { ...candle(4, 3, 4.8), short: candle(3, 2, 3.8) }
