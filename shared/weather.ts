import { type Ramp, type Rgb, mix, ramp } from './rgb'
import { BUSY_HEAT, MOVING_HEAT, type Moment, type Scene, columnAt, hash } from './scene'
import { tintRgb } from './tint'

/** What each part of the weather is painted in. */
export const PAINTS = {
  /** The sun and its rays, which take the tint. */
  S: [0xff, 0xd8, 0x48],
  R: [0xff, 0xf0, 0xa8],
  /** A cloud, its shaded foot, and both in a storm. */
  C: [0xf4, 0xf8, 0xff],
  D: [0xb8, 0xc4, 0xd8],
  T: [0x74, 0x7c, 0x94],
  U: [0x50, 0x58, 0x70],
  /** The rain and the lightning, which take the tint as well. */
  W: [0xa8, 0xdc, 0xff],
  L: [0xff, 0xf4, 0x90],
  G: [0x4c, 0xa8, 0x50],
} as const satisfies Record<string, Rgb>
/** The sky by the share of the 5h limit that is left: by day, at dusk and as the light goes. */
const SKY: Ramp = [
  [0, [0x88, 0x20, 0x48]],
  [0.1, [0xd0, 0x40, 0x48]],
  [0.25, [0xf0, 0x90, 0x50]],
  [0.45, [0xb0, 0x9c, 0xd0]],
  [0.65, [0x58, 0xa4, 0xe8]],
  [1, [0x40, 0x9c, 0xf0]],
]
/** The share shown while the limit is not known: a clear day warns of nothing. */
const UNKNOWN_SHARE = 1
/** What the sky darkens to, and how much of it at work and in a storm. */
const GLOOM: Rgb = [0x20, 0x28, 0x40]
const RAIN_GLOOM = 0.25
const STORM_GLOOM = 0.55

const COLUMNS = 15

/** The sky while this share of the 5h limit is left, darker by `gloom`. */
export const skyColor = (left: number, gloom = 0): Rgb => mix(ramp(SKY, left), GLOOM, gloom)

const SUN = [
  '    R    ',
  ' R     R ',
  '   SSS   ',
  'R  SSS  R',
  '   SSS   ',
  ' R     R ',
  '    R    ',
]
/** The columns to the left of it. */
const SUN_LEFT = 3

/** The clouds that go round, from above, and as they close up in a storm. */
const CLOUDS = [
  '   CCC            CC    ',
  ' CCCCCCC        CCCCCC  ',
  'DDDDDDDDD      DDDDDDDD ',
]
const STORM = [
  'TTTTTTTTTTTTTTTTTTTTTTTT',
  'TTTTTTTTTTTTTTTTTTTTTTTT',
  'UUUUUU UUUUUUU UUUUUUU U',
]
const LAP = CLOUDS[0]!.length
/** Columns a second that they go by, whatever the work, or they would jump as it changes. */
const DRIFT = 2.2
/** Rows a second that the rain falls. */
const FALL = 7

/** The letter of a ring of clouds that is over a column. */
const overAt = (ring: string, column: number, time: number) =>
  ring[(((column - Math.floor(time * DRIFT)) % LAP) + LAP) % LAP]!

/** Strikes a second, and the share of the time to the next that each is seen. */
const STRIKES = 1.1
const STRIKE_SHARE = 0.55
/** The columns of a strike in each row from the clouds down, from where it starts. */
const STRIKE = [[2, 3], [1, 2], [0, 1, 2, 3], [2], [1]]

/** Where lightning strikes now, if it does. */
function strikeAt(time: number): number | undefined {
  const beat = time * STRIKES

  return beat % 1 < STRIKE_SHARE ? 2 + Math.floor(hash(Math.floor(beat), 17) * (COLUMNS - 6)) : undefined
}

/** Whether a drop is here; in a storm they are closer, and the wind drives them. */
const isDrop = (column: number, up: number, time: number, isStorm: boolean) =>
  isStorm
    ? (Math.floor(time * FALL) + up + 2 * column) % 5 === 0
    : (Math.floor(time * FALL) + up + Math.floor(hash(column, 5) * 4)) % 4 === 0 && column % 2 === 0

/** The clouds in lines, those of a storm after them. */
const CLOUD_LINES = ['   .--.          .-.    ', '  (____)       _(___)_  ']
const STORM_LINES = ['.--..---..-..----..--.._', ')__(_____)___(____)__(__']

/** The weather in lines. */
function lettersAt({ time, heat }: Moment, rows: number): string[] | undefined {
  if (rows < 3) return undefined
  const ground = '_'.repeat(COLUMNS)
  if (heat <= MOVING_HEAT) {
    return ['     \\ | /     ', '    -- O --    ', ...(rows > 3 ? ['     / | \\     '] : []), ground]
  }
  const isStorm = heat > BUSY_HEAT
  const line = (letterAt: (column: number) => string) => Array.from({ length: COLUMNS }, (_, i) => letterAt(i)).join('')
  const [top, foot] = (isStorm ? STORM_LINES : CLOUD_LINES) as [string, string]
  const strike = isStorm ? strikeAt(time) : undefined

  return [
    ...(rows > 3 ? [line(column => overAt(top, column, time))] : []),
    line(column => overAt(foot, column, time)),
    line(column => {
      if (strike !== undefined && (column === strike || column === strike + 1)) return column === strike ? '/' : '_'
      if (overAt(foot, column, time) === ' ' || !isDrop(column, 1, time, isStorm)) return ' '

      return isStorm ? '/' : "'"
    }),
    ground,
  ]
}

const scene = (rows: number, sun: readonly string[]): Scene => ({
  rows,
  columns: COLUMNS,
  width: COLUMNS,
  at: ({ time, heat, tint, left = UNKNOWN_SHARE }) => {
    const isMoving = heat > MOVING_HEAT
    const isStorm = heat > BUSY_HEAT
    const top = rows * 2 - 1
    const sky = skyColor(left, isStorm ? STORM_GLOOM : isMoving ? RAIN_GLOOM : 0)
    const clouds = isStorm ? STORM : CLOUDS
    // A small sky has thinner clouds.
    const rings = rows > 3 ? clouds : clouds.slice(1)
    const strike = isStorm ? strikeAt(time) : undefined

    return (x, y) => {
      const column = columnAt(x, COLUMNS)
      const up = Math.floor(y)
      if (up === 0) return PAINTS.G
      const down = top - up
      const ring = isMoving ? rings[down] : undefined
      const cloud = ring === undefined ? ' ' : overAt(ring, column, time)
      if (cloud !== ' ') return PAINTS[cloud as 'C' | 'D' | 'T' | 'U']

      if (strike !== undefined && STRIKE[down - rings.length]?.includes(column - strike)) return tintRgb(PAINTS.L, tint)
      if (isMoving && down >= rings.length && overAt(rings.at(-1)!, column, time) !== ' ' && isDrop(column, up, time, isStorm)) {
        return tintRgb(PAINTS.W, tint)
      }
      const ray = isStorm ? ' ' : (sun[down]?.[column - SUN_LEFT] ?? ' ')

      return ray === ' ' ? sky : tintRgb(PAINTS[ray as 'S' | 'R'], tint)
    }
  },
  letters: lettersAt,
})

/**
 * The sun in a clear sky at rest; at work clouds pass by and it rains, and with
 * many tokens there is a storm. The sky goes from day to dusk to a deep red as
 * the 5h limit is used up.
 */
export const WEATHER: Scene = {
  ...scene(4, SUN),
  short: scene(3, SUN.slice(1, -1)),
}
