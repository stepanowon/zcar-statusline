import type { Rgb } from './rgb'
import { BUSY_HEAT, MOVING_HEAT, type Moment, type Scene, SOLID, columnAt } from './scene'
import { tintRgb } from './tint'

/** What each letter of the pictures below is painted in. */
export const PAINTS: Record<string, Rgb> = {
  // The feathers and the wings, which take the tint.
  O: [0xa8, 0x78, 0x48],
  D: [0x78, 0x50, 0x2c],
  // The breast.
  W: [0xf0, 0xdc, 0xb8],
  // The eyes and their pupils.
  G: [0xff, 0xcc, 0x3c],
  K: [0x24, 0x1a, 0x18],
  // The eyes shut in sleep.
  E: [0x40, 0x26, 0x10],
  // The beak and the feet.
  P: [0xff, 0x96, 0x30],
  // The branch and its leaf.
  B: [0x7a, 0x56, 0x34],
  L: [0x5c, 0xb0, 0x58],
}
const FEATHERS = 'OD'
/** What it says in its sleep, beside its head. */
const SNORE = 'ZZZ'
const SNORE_COLOR: Rgb = [0x9c, 0xc4, 0xf4]

const COLUMNS = 14

/**
 * An owl in dots, a letter to each: two, one above the other, a character. Its
 * pupils and the branch it sits on are added to it.
 */
export const WHOLE = [
  '  O     O     ',
  '  OOOOOOO     ',
  ' OGGGOGGGO    ',
  ' OGGGPGGGO    ',
  ' OOWWWWWOO    ',
  ' DOWDWDWOD    ',
  '  OOWWWOO   L ',
]
const LOW = [
  '  O     O     ',
  ' OGGGOGGGO    ',
  ' OGGGPGGGO    ',
  ' OOWWWWWOO    ',
  '  OWDWDWO   L ',
]

/** The columns of its pupils as it looks ahead, and of its feet. */
const PUPILS = [3, 7]
const FEET = [4, 6]
/** The columns its wings reach when they are out. */
const WINGS = [0, 10]

/** Looks per second of burning, and beats of its wings: an odd number a second. */
const TEMPO = 0.8
const FLAPS = 3
/** Where it looks in turn: ahead, to the left, ahead, to the right. */
const LOOKS = [0, -1, 0, 1]

/** What it does at a moment. */
function poseAt(time: number, heat: number) {
  const isFast = heat > BUSY_HEAT

  return {
    isAwake: heat > MOVING_HEAT,
    isFast,
    look: LOOKS[Math.floor(time * TEMPO) % LOOKS.length]!,
    isBlinking: time % 5 > 4.8,
    // With many tokens it beats its wings.
    isFlapping: isFast && Math.floor(time * FLAPS) % 2 === 0,
  }
}

/** The owl in lines, on its branch. */
function lettersAt({ time, heat }: Moment, rows: number): string[] | undefined {
  if (rows < 3) return undefined
  const { isAwake, isFast, look: turned, isBlinking, isFlapping } = poseAt(time, heat)
  const look = isAwake ? turned : 0
  const eye = !isAwake || isBlinking ? '-' : isFast ? '@' : 'O'
  const eyes = `${eye},${eye}`
  const pad = (count: number) => SOLID.repeat(count)
  const branch = Array.from({ length: COLUMNS }, (_, column) =>
    column === 0 || column === COLUMNS - 1 ? ' ' : FEET.includes(column) ? '"' : '-',
  ).join('')
  const lines =
    rows === 3
      ? [
          // Too low to turn its head in, it moves it.
          `${' '.repeat(2 + look)},(${eyes}),`,
          isFlapping ? '  \\)___(/' : '  /)___(\\',
        ]
      : [
          '  ,_____,',
          `${isFlapping ? ' \\' : '  '}(${pad(1 + look)}${eyes}${pad(1 - look)})${isFlapping ? '/' : ''}`,
          isFlapping ? '  \\)___(/' : isFast ? ' //)___(\\\\' : '  /)___(\\',
        ]

  return [...lines.map(line => line.padEnd(COLUMNS)), branch]
}

/** The stars beside it: their column, how far up from 0 to 1, and when they twinkle. */
const STARS = [
  [10.5, 0.95, 0],
  [12.5, 0.7, 2],
  [11.5, 0.45, 4],
] as const

const scene = (rows: number, picture: string[]): Scene => ({
  rows,
  columns: COLUMNS,
  width: COLUMNS,
  at: ({ time, heat, tint }) => {
    const { isAwake, look, isBlinking, isFlapping } = poseAt(time, heat)
    const last = rows * 2 - 1
    /** The upper row of its eyes; they are two high. */
    const eyes = picture.findIndex(row => row.includes('G'))
    const areShut = !isAwake || isBlinking
    // At the top of its head they would look like bites out of it.
    const pupils = picture[eyes - 1]?.includes('OOO') ? eyes : eyes + 1

    const letterAt = (row: number, column: number): string | undefined => {
      if (row === last) return FEET.includes(column) ? 'P' : 'B'
      if (isFlapping && WINGS.includes(column) && (row === eyes || row === eyes + 1)) return 'O'
      if (isFlapping && row === eyes + 2 && (column === 1 || column === 9)) return 'D'
      const letter = picture[row]?.[column]
      if (letter !== 'G') return letter
      if (areShut) return row === eyes ? 'O' : 'E'

      return row === pupils && PUPILS.includes(column - look) ? 'K' : 'G'
    }

    return (x, y) => {
      const seen = letterAt(last - Math.floor(y), columnAt(x, COLUMNS))
      // A shut eye is a thin line: the lower half of its dot, feathers above it.
      // In the upper dot of a character it is a whole one, or its color would blur.
      const isThin = eyes % 2 === 0
      const letter = seen === 'E' && isThin && y % 1 > 0.5 ? 'O' : seen
      const paint = letter && PAINTS[letter]
      if (!paint) return undefined

      return FEATHERS.includes(letter) ? tintRgb(paint, tint) : paint
    }
  },
  letters: lettersAt,
  sparks: ({ time, heat }) =>
    heat > MOVING_HEAT
      ? STARS.map(([column, up, phase]) => {
          const light = 0.5 + 0.5 * Math.sin(time * 1.7 + phase)

          return {
            x: column - COLUMNS / 2,
            y: up * (rows * 2 - 1),
            light: 0.3 + 0.7 * light,
            glyph: light > 0.6 ? '+' : '.',
          }
        })
      : Array.from(SNORE, (glyph, i) => ({
          x: 10.5 + i - COLUMNS / 2,
          // The top row.
          y: rows * 2 - 1,
          light: 1,
          glyph,
        })),
  sparkColor: SNORE_COLOR,
})

/** An owl on its branch that looks about at work, and sleeps at rest. */
export const OWL: Scene = { ...scene(4, WHOLE), short: scene(3, LOW) }
