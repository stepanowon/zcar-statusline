import type { Rgb } from './rgb'
import { BUSY_HEAT, MOVING_HEAT, type Moment, type Scene, columnAt, hash } from './scene'
import { tintRgb } from './tint'

/** What each letter of the pictures below is painted in. */
export const PAINTS: Record<string, Rgb> = {
  // The fur and the ear, which take the tint.
  O: [0xd2, 0x96, 0x5a],
  D: [0x8a, 0x50, 0x28],
  W: [0xff, 0xf6, 0xea],
  // The eye.
  K: [0x2a, 0x1c, 0x18],
  // The nose: not black, which a dark terminal would swallow.
  N: [0x6e, 0x4a, 0x48],
  // The eye shut in sleep.
  E: [0x5a, 0x34, 0x18],
  // The collar.
  C: [0xe8, 0x3c, 0x4c],
  // The tongue.
  P: [0xff, 0x7c, 0x96],
}
const FUR = 'OD'
export const BALL: Rgb = [0xd8, 0xf0, 0x40]
export const GRASS: Rgb = [0x3c, 0x94, 0x48]
export const TUFT: Rgb = [0x68, 0xc0, 0x58]
/** What it says in its sleep, above its head. */
const SNORE = 'ZZZ'
const SNORE_COLOR: Rgb = [0x9c, 0xc4, 0xf4]

const COLUMNS = 16
/** The left one of the two columns the ball takes. */
const BALL_AT = 13
/** The columns the tail grows from and wags to. */
const TAIL = 1

/** A puppy in dots, a letter to each, facing the ball; the grass goes below. */
type Pictures = {
  asleep: string[]
  /** Down to its belly: the legs go below, and the tail above its back. */
  awake: string[]
  /** The row and column of its tongue. */
  tongue: [number, number]
}

const WHOLE: Pictures = {
  asleep: [
    '',
    '',
    '',
    '        OOO',
    '   OOOODOOOO',
    '  OOOOODDEOON',
    ' OOWWWWWDWWWW',
  ],
  awake: [
    '       OOO',
    '      DOOOO',
    '      DDOKOON',
    '  OOOOCDWWWW',
    '  OOOOOOWW',
    '  OWWWWWO',
  ],
  tongue: [4, 10],
}
const LOW: Pictures = {
  asleep: [
    '',
    '        OOO',
    '   OOOODOOOO',
    '  OOOOODDEOON',
    ' OOWWWWWDWWWW',
  ],
  awake: [
    '      DOOO',
    '      DDOKOON',
    '  OOOOCDWWWW',
    '  OWWWWWO',
  ],
  tongue: [3, 10],
}
/** Its legs as they stretch out and as they meet. */
const LEGS = [' O O   O O', '   OO OO']

/**
 * Steps per second of burning: about five a second at work, an odd number, so
 * that its legs change even when redrawn once a second.
 */
const TEMPO = 3.4

/** What it does at a moment. */
function poseAt(time: number, heat: number) {
  const isFast = heat > BUSY_HEAT

  return {
    isAwake: heat > MOVING_HEAT,
    isFast,
    /** Steps run, which the grass goes by. */
    step: Math.floor(time * TEMPO),
    /** How high the ball is in its bounce, 0 to 1. */
    bounce: heat > MOVING_HEAT ? Math.abs(Math.sin(time * 2.3)) * (isFast ? 1 : 0.6) : 0,
  }
}

/** Whether a tuft of grass stands in a column, after so many steps. */
const isTuft = (column: number, step: number) => hash(column + step, 7) > 0.7

/** The puppy in lines, on its grass. */
function lettersAt({ time, heat }: Moment, rows: number): string[] | undefined {
  if (rows < 3) return undefined
  const { isAwake, isFast, step, bounce } = poseAt(time, heat)
  const isEven = step % 2 === 0
  const body = isAwake
    ? [
        '        __',
        ` ${isEven ? '\\' : '|'}_____/ o\\_`,
        `  (   ,U __${isFast ? 'u' : '/'}`,
      ]
    : ['', '   ____/ -\\_', '  (____U___/']
  const legs = isAwake ? (isEven ? '  /\\   /\\' : '   \\/ \\/') : ''
  const ground = Array.from({ length: COLUMNS }, (_, column) => {
    const leg = legs[column] ?? ' '

    return leg !== ' ' ? leg : isTuft(column, isAwake ? step : 0) ? ',' : '_'
  })
  const lines = [...body.slice(4 - rows).map(row => Array.from(row.padEnd(COLUMNS))), ground]
  lines[rows - 1 - Math.round(bounce * (rows - 1))]![BALL_AT + 1] = 'o'

  return lines.map(line => line.join(''))
}

const scene = (rows: number, { asleep, awake, tongue }: Pictures): Scene => ({
  rows,
  columns: COLUMNS,
  width: COLUMNS,
  at: ({ time, heat, tint }) => {
    const { isAwake, isFast, step, bounce } = poseAt(time, heat)
    const last = rows * 2 - 1
    // The ball's lower dots, up from the grass.
    const low = 1 + Math.round(bounce * (last - 2))

    const letterAt = (row: number, column: number): string | undefined => {
      if (!isAwake) return asleep[row]?.[column]
      if (row === last - 1) return LEGS[step % 2]![column]
      if (isFast && row === tongue[0] && column === tongue[1]) return 'P'
      // The tail wags: it stands up from the back, or leans away.
      const back = awake.length - (rows === 3 ? 2 : 3)
      if (row === back - 1 && column === TAIL + (step % 2)) return 'O'
      if (row === back - 2 && column === TAIL + (step % 2 === 0 ? -1 : 1)) return 'O'

      return awake[row]?.[column]
    }

    return (x, y) => {
      const column = columnAt(x, COLUMNS)
      const up = Math.floor(y)
      if (up === 0) return isTuft(column, isAwake ? step : 0) ? TUFT : GRASS
      if ((column === BALL_AT || column === BALL_AT + 1) && (up === low || up === low + 1)) {
        return BALL
      }
      const seen = letterAt(last - up, column)
      // A shut eye is a thin line: the lower half of its dot, fur above it.
      const letter = seen === 'E' && y % 1 > 0.5 ? 'O' : seen
      const paint = letter && PAINTS[letter]
      if (!paint) return undefined

      return FUR.includes(letter) ? tintRgb(paint, tint) : paint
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

/** A puppy that runs after a bouncing ball at work, and sleeps beside it at rest. */
export const PUPPY: Scene = { ...scene(4, WHOLE), short: scene(3, LOW) }
