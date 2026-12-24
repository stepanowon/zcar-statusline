import { type Rgb, mix } from './rgb'
import { BUSY_HEAT, type Moment, type Scene, clamp, flameColor, hash, noise } from './scene'
import { type Tint, tintRgb } from './tint'

export const HULL: Rgb = [0xe4, 0xe8, 0xf0]
export const SHADED_HULL: Rgb = [0x8c, 0x94, 0xa8]
export const RED: Rgb = [0xd8, 0x30, 0x30]
export const PORTHOLE: Rgb = [0x3c, 0x9c, 0xe8]
const PAD: Rgb = [0x60, 0x66, 0x74]
const STAR: Rgb = [0xe0, 0xe6, 0xff]

/** The fuel lamp above the engine, lit once the tank is nearly empty. */
const FUEL_LAMP: Rgb = [0xff, 0x5a, 0x00]

/**
 * Half the hull's width, and how far the fins stand out of it. It is drawn in
 * whole dots, as a character shows two colors: parts of a dot run together.
 */
const RADIUS = 1.5
const FINS = 2.5
/** The height of the red nose, and of its tip. */
const NOSE = 2
const TIP = 1
/** The launch pad's height: the rocket stands on it. */
const GROUND = 1

/** The rocket at a point, `up` from its engine. */
function rocket(x: number, up: number, tall: number, tint: Tint, isLampOn: boolean): Rgb | undefined {
  const off = Math.abs(x)
  const nose = tall - NOSE
  if (up < 0 || up >= tall) return undefined
  if (up >= nose) {
    // Drawn in to a point.
    return off < (up < tall - TIP ? RADIUS : 0.5) ? RED : undefined
  }
  if (off >= RADIUS) return up < 1 && off < FINS ? RED : undefined
  // Its light tells the signals, so that a rocket at rest still shows them.
  if (off < 0.5 && up >= nose - 1) return tintRgb(PORTHOLE, tint)
  if (isLampOn && off < 0.5 && up < 1) return FUEL_LAMP

  return mix(HULL, SHADED_HULL, clamp((x + RADIUS) / (2 * RADIUS)))
}

/** The stars that go by, and how many at once. */
const STARS = 6
/**
 * How often each goes by in a second of burning, whatever the heat: a pace
 * that changed with it would throw them about.
 */
const STAR_PACE = 0.8

const starsAt = (rows: number) => ({ time, heat }: Moment) =>
  Array.from({ length: STARS }, (_, i) => {
    const beat = time * STAR_PACE + i / STARS
    const age = beat - Math.floor(beat)

    return {
      x: (hash(Math.floor(beat), i + 30) - 0.5) * 8.9,
      y: rows * 2 * (1 - age) - 0.01,
      light: 0.4 + 0.6 * hash(i, 7),
    }
  }).filter(({ y }) => heat > 0.3 && y >= 0)

/** The rocket in lines: on its pad, or above its flame. */
function lettersAt({ time, heat, alarm }: Moment, rows: number): string[] | undefined {
  if (rows < 3) return undefined
  const none = ' '.repeat(9)
  const hull = rows === 3 ? ['   /o\\   '] : ['    ^    ', '   |o|   ']
  const lamp = alarm?.isOn ? '!' : '_'
  if (heat < 0.3) return [none, ...hull, ` _/|${lamp}|\\_ `]
  const isOdd = Math.floor(time * 6) % 2 === 1
  const flame = alarm
    ? alarm.isOn ? '    |    ' : '    .    '
    : heat > BUSY_HEAT
      ? isOdd ? '  ((|))  ' : '  )\\|/(  '
      : isOdd ? '   (|)   ' : '   \\|/   '

  return [...hull, `  /|${lamp}|\\  `, flame]
}

/**
 * A rocket `tall` high: it stands on its pad at rest, and at work it flies
 * `lift` above it on a flame that is longer the hotter it burns.
 */
const scene = (rows: number, tall: number, lift: number): Scene => ({
  rows,
  columns: 9,
  width: 9,
  at: ({ time, heat, tint, alarm }) => {
    const flight = clamp(heat / 0.75)
    const base = GROUND + Math.round(lift * flight)
    // On its last fuel the flame only sputters.
    const fuel = alarm ? (alarm.isOn ? 0.55 : 0.25) : 1
    const flame =
      fuel * base * clamp(0.6 * flight + 1.6 * (heat - 0.75)) * (0.9 + 0.25 * noise(time * 7, 4))
    const width = 0.8 + 0.6 * heat ** 4

    return (x, y) => {
      const hull = rocket(x, y - base, tall, tint, alarm?.isOn === true)
      if (hull) return hull
      // The flame goes by the middle of each dot, or it would stain the hull above it.
      const [across, up] = [Math.round(x), Math.floor(y) + 0.5]
      const down = (base - up) / Math.max(0.01, flame)
      if (down >= 0 && down < 1 && heat > 0) {
        const inside = 1 - Math.abs(across + 0.4 * down * noise(time * 6, up)) / (width * (1 - down) ** 0.6)
        if (inside > 0) return flameColor(clamp(0.45 + 0.8 * inside - 0.6 * down), tint)
      }

      // The pad is left behind once it has taken off.
      return y < GROUND && flight < 0.3 && Math.abs(x) < 3.5 ? PAD : undefined
    }
  },
  sparks: starsAt(rows),
  letters: lettersAt,
  sparkColor: STAR,
})

export const ROCKET: Scene = { ...scene(4, 5, 2), short: scene(3, 4, 1) }
