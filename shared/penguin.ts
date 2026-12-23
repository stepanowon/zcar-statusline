import type { Rgb } from './rgb'
import { BUSY_HEAT, MOVING_HEAT, type Moment, type Scene, SOLID, hash, roamFor } from './scene'
import { tintRgb } from './tint'

/** What each letter of the pictures below is painted in. */
const PAINTS: Record<string, Rgb> = {
  // Not black, which a dark terminal would swallow.
  B: [0x34, 0x46, 0x78],
  W: [0xfa, 0xfa, 0xff],
  // The eyes.
  K: [0x1c, 0x22, 0x38],
  // The cheeks.
  P: [0xff, 0xa0, 0xb4],
  O: [0xff, 0xa6, 0x30],
}
const ICE: Rgb = [0x8c, 0xc8, 0xec]
const SNOW: Rgb = [0xf0, 0xf6, 0xff]

/**
 * The penguin from the front without its wings and feet, a letter to a square
 * dot, so that its colors stay clear of each other: two dots, one above the
 * other, make one character.
 */
const WHOLE = [
  ' BBBBB ',
  'BBWBWBB',
  'BWKWKWB',
  'BWPOPWB',
  'BBWWWBB',
  'BWWWWWB',
]
const LOW = [' BBBBB ', 'BWKWKWB', 'BWPOPWB', 'BWWWWWB']

const COLUMNS = 15
/** The columns to each side of its middle that the penguin needs, wings out. */
const REACH = 4
const PATH = COLUMNS - 1 - 2 * REACH

/**
 * Steps per second of burning: about three a second at work, an odd number, so
 * that it leans the other way each time even when redrawn once a second.
 */
const TEMPO = 2

/** Where it is at a moment, and how it stands. */
function poseAt(time: number, heat: number) {
  const isWalking = heat > MOVING_HEAT
  const step = Math.floor(time * TEMPO)
  // To and fro, a column a step.
  const along = step % (2 * PATH)
  const place = (along < PATH ? along : 2 * PATH - along) - PATH / 2

  return {
    // It comes back to the middle as the work dies down, and stands there.
    middle: REACH + PATH / 2 + Math.round(place * roamFor(heat)),
    // It stands on one foot and lifts the wing on that side.
    lean: isWalking ? (step % 2 === 0 ? -1 : 1) : 0,
    // With many tokens it flaps as it goes.
    isFlapping: heat > BUSY_HEAT && (time * TEMPO) % 1 < 0.5,
  }
}

/** The penguin in lines, on its ice. */
function lettersAt({ time, heat }: Moment, rows: number): string[] | undefined {
  if (rows < 3) return undefined
  const { middle, lean, isFlapping } = poseAt(time, heat)
  const left = isFlapping || lean < 0 ? '\\' : '/'
  const right = isFlapping || lean > 0 ? '/' : '\\'
  const body = [
    ...(rows === 3 ? [] : ['  .---.  ']),
    ` (o${SOLID}v${SOLID}o) `,
    `${left}(${SOLID.repeat(5)})${right}`,
  ].map(row => ' '.repeat(middle - REACH) + row.padEnd(COLUMNS - middle + REACH))
  const ice = Array.from({ length: COLUMNS }, (_, column) => {
    const across = column - middle
    const isFoot = Math.abs(across) === 1 || Math.abs(across) === 2

    return isFoot && lean !== -Math.sign(across) ? '^' : '_'
  })

  return [...body, ice.join('')]
}

const scene = (rows: number, picture: string[]): Scene => ({
  rows,
  columns: COLUMNS,
  width: COLUMNS,
  at: ({ time, heat, tint }) => {
    const { middle, lean, isFlapping } = poseAt(time, heat)
    const last = picture.length - 1

    return (x, y) => {
      const column = Math.floor(x + COLUMNS / 2)
      const up = Math.floor(y)
      if (up < 1) return tintRgb(ICE, tint)

      const across = column - middle
      const side = Math.sign(across)
      if (up === 1) {
        const isFoot = Math.abs(across) === 1 || Math.abs(across) === 2

        return isFoot && lean !== -side ? PAINTS.O : undefined
      }
      const row = last + 2 - up
      if (Math.abs(across) === 4) {
        const lift = isFlapping || lean === side ? 2 : lean === 0 ? 0 : 1

        return row === last - lift ? tintRgb(PAINTS.B!, tint) : undefined
      }
      const letter = picture[row]?.[across + 3]
      const paint = letter && PAINTS[letter]
      if (!paint) return undefined

      return letter === 'B' ? tintRgb(paint, tint) : paint
    }
  },
  letters: lettersAt,
  // Snowfall, thicker once many tokens are used.
  sparks: ({ time, heat }) =>
    Array.from({ length: 6 }, (_, i) => {
      const fall = time * (0.4 + 0.06 * i) + i * 0.29
      const age = fall - Math.floor(fall)

      return {
        x: (hash(Math.floor(fall), i + 60) - 0.5) * (COLUMNS - 0.1),
        y: rows * 2 * (1 - age) - 0.01,
        light: 0.5 + 0.5 * hash(i, 3),
        isFalling: heat > (i < 3 ? 0.5 : BUSY_HEAT),
      }
    }).filter(({ isFalling, y }) => isFalling && y >= 0),
  sparkColor: SNOW,
})

/** A plump penguin that waddles to and fro on the ice. */
export const PENGUIN: Scene = {
  ...scene(4, WHOLE),
  short: scene(3, LOW),
}
