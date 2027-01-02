import type { Rgb } from './rgb'
import { BUSY_HEAT, MOVING_HEAT, type Moment, type Scene, columnAt, hash } from './scene'
import { tintRgb } from './tint'

/** What each letter of the pictures below is painted in. */
export const PAINTS: Record<string, Rgb> = {
  // The wool, its curls and its shade, which take the tint: red, for the year 2027.
  R: [0xd8, 0x38, 0x3c],
  L: [0xf4, 0x70, 0x60],
  D: [0x9e, 0x22, 0x30],
  // The horn, and the inside of its curl.
  H: [0xf4, 0xc4, 0x50],
  G: [0xa8, 0x70, 0x24],
  // The face.
  F: [0xff, 0xe4, 0xcc],
  // The eye.
  K: [0x2a, 0x1c, 0x18],
  // The eye shut in sleep.
  E: [0x8a, 0x58, 0x48],
  // The legs: not black, which a dark terminal would swallow.
  N: [0x8a, 0x62, 0x58],
}
const WOOL = 'RLD'
export const GRASS: Rgb = [0x3c, 0x94, 0x48]
export const TUFT: Rgb = [0x68, 0xc0, 0x58]
export const FENCE: Rgb = [0xd8, 0xb0, 0x80]
/** What it says in its sleep, above its head. */
const SNORE = 'ZZZ'
const SNORE_COLOR: Rgb = [0x9c, 0xc4, 0xf4]

const COLUMNS = 16

/** A sheep in dots, a letter to each, from the top row down to its belly; it looks to the right. */
type Pictures = {
  /** Down to the grass, as it lies on its legs. */
  asleep: string[]
  /** With a row free above it, to leap into; the legs go below. */
  awake: string[]
}

const WHOLE: Pictures = {
  asleep: [
    '',
    '',
    '   RRRRR',
    '  RRLRRLRHHH',
    ' RLRRRRRHGGHF',
    ' RRRLRRLHGHEFF',
    ' DRRDRRDRHFFFF',
  ],
  awake: [
    '',
    '   RRRRR HHH',
    '  RRLRRLHGGHF',
    ' RLRRRRRHGHKFF',
    ' RRRLRRLRHFFFF',
    ' DDRRDRRDR',
  ],
}
const LOW: Pictures = {
  asleep: [
    '',
    '   RRRRRHHH',
    '  RRLRRHGGHF',
    ' RLRRLRHGHEFF',
    ' DRRDRRDHFFFF',
  ],
  awake: [
    '',
    '  RRRRRHHHF',
    ' RLRRLRHGKFF',
    ' DRRDRRDHFFF',
  ],
}
/** Its legs in the two steps of its walk. */
const LEGS = ['  N  N  N N', '   NN  NN']

/** Steps per second of burning; an odd number at work, for the legs to change even when redrawn once a second. */
const TEMPO = 3.4
/** The columns from one fence to the next, and those the ground goes by in a step then. */
const FENCES = 26
const STRIDE = 2
/** The columns under it, over which it is in the air. */
const UNDER = [0, 12] as const

/** What it does at a moment. */
function poseAt(time: number, heat: number) {
  const isAwake = heat > MOVING_HEAT
  const isFast = heat > BUSY_HEAT
  const step = isAwake ? Math.floor(time * TEMPO) : 0
  /** The column of the fence that comes by, while there are any. */
  const fence = isFast ? COLUMNS - 1 - ((step * STRIDE) % FENCES) : undefined

  return {
    isAwake,
    step,
    /** How far the ground has gone by. */
    gone: step * (isFast ? STRIDE : 1),
    fence,
    isLeaping: fence !== undefined && fence >= UNDER[0] && fence <= UNDER[1],
  }
}

/** Whether a tuft of grass stands in a column, once the ground has gone by so far. */
const isTuft = (column: number, gone: number) => hash(column + gone, 7) > 0.7

/** The sheep in lines, on its grass. */
function lettersAt({ time, heat }: Moment, rows: number): string[] | undefined {
  if (rows < 3) return undefined
  const { isAwake, step, gone, fence, isLeaping } = poseAt(time, heat)
  const body = isAwake
    ? ['   _____  _', '  (~~~~~)@o\\', '  (~~~~~)__/']
    : ['', '   _____  _', '  (_____)@-\\']
  const legs = isAwake && !isLeaping ? (step % 2 === 0 ? '   /|  /|' : '   |\\  |\\') : ''
  const ground = Array.from({ length: COLUMNS }, (_, column) => {
    const leg = legs[column] ?? ' '
    if (column === fence) return '#'

    return leg !== ' ' ? leg : isTuft(column, gone) ? ',' : '_'
  })

  return [...body.slice(4 - rows).map(row => row.padEnd(COLUMNS)), ground.join('')]
}

const scene = (rows: number, { asleep, awake }: Pictures): Scene => ({
  rows,
  columns: COLUMNS,
  width: COLUMNS,
  at: ({ time, heat, tint }) => {
    const { isAwake, step, gone, fence, isLeaping } = poseAt(time, heat)
    const last = rows * 2 - 1

    const letterAt = (row: number, column: number): string | undefined => {
      if (!isAwake) return asleep[row]?.[column]
      // In the air it is a row higher, its legs drawn up.
      if (isLeaping) return awake[row + 1]?.[column]

      return row === last - 1 ? LEGS[step % 2]![column] : awake[row]?.[column]
    }

    return (x, y) => {
      const column = columnAt(x, COLUMNS)
      const up = Math.floor(y)
      if (up === 0) return isTuft(column, gone) ? TUFT : GRASS
      const seen = letterAt(last - up, column)
      // A shut eye is a thin line: the lower half of its dot, the face above it.
      const letter = seen === 'E' && y % 1 > 0.5 ? 'F' : seen
      const paint = letter && PAINTS[letter]
      if (paint) return WOOL.includes(letter) ? tintRgb(paint, tint) : paint

      return column === fence && up <= 2 ? FENCE : undefined
    }
  },
  letters: lettersAt,
  sparks: ({ heat }) =>
    heat > MOVING_HEAT
      ? []
      : Array.from(SNORE, (glyph, i) => ({
          x: 13.5 + i - COLUMNS / 2,
          // The top row.
          y: rows * 2 - 1,
          light: 1,
          glyph,
        })),
  sparkColor: SNORE_COLOR,
})

/**
 * The red sheep of the year 2027: it walks over the grass at work, leaps over
 * fences with many tokens, and sleeps at rest.
 */
export const SHEEP: Scene = { ...scene(4, WHOLE), short: scene(3, LOW) }
