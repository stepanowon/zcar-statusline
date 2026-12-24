import type { Rgb } from './rgb'
import { BUSY_HEAT, MOVING_HEAT, type Moment, type Scene, columnAt } from './scene'
import { tintRgb } from './tint'

/** What each letter of the pictures below is painted in. */
const PAINTS: Record<string, Rgb> = {
  // The fur and its stripes, which take the tint.
  O: [0xf2, 0x9a, 0x3e],
  D: [0xb8, 0x5e, 0x1c],
  // Its body, so that the head and the paws stand out before it.
  S: [0xd9, 0x80, 0x2c],
  W: [0xff, 0xf4, 0xe4],
  // The eyes.
  K: [0x2a, 0x1c, 0x18],
  // The eyes shut in sleep.
  E: [0x5a, 0x28, 0x0c],
  // The nose.
  P: [0xff, 0x7c, 0x96],
  // The keyboard, and a key that is pressed.
  G: [0x6c, 0x78, 0x90],
  L: [0x7c, 0xf0, 0xd0],
}
const FUR = 'ODS'
/** What it says in its sleep, above its back. */
const SNORE = 'ZZZ'
const SNORE_COLOR: Rgb = [0x9c, 0xc4, 0xf4]

const COLUMNS = 14

/** A cat in dots, a letter to each: two, one above the other, a character. */
type Pictures = {
  asleep: string[]
  /** From its ears down to its body; the paws go over it, the keyboard below. */
  awake: string[]
}

const WHOLE: Pictures = {
  asleep: [
    '              ',
    '              ',
    '              ',
    ' O     O      ',
    ' OOOOOOOSSSS  ',
    ' OEEOEEOSDSDS ',
    ' OWWPWWOSDSDSS',
    '  WWWWWOOOOOO ',
  ],
  awake: [
    ' O     O      ',
    ' OOODOOO      ',
    ' OKOOOKO      ',
    ' OWWPWWO      ',
    '  SSSSSSS     ',
    '  SSSSSSSS    ',
    '  SSSSSSSSS   ',
  ],
}
const LOW: Pictures = {
  asleep: [
    '              ',
    ' O     O      ',
    ' OOOOOOO      ',
    ' OEEOEEO      ',
    ' OWWPWWOSDSDS ',
    '  WWWWWOOOOOO ',
  ],
  awake: [
    ' O     O      ',
    ' OOODOOO      ',
    ' OKOOOKO      ',
    ' OOWPWOOSS    ',
    '  SSSSSSSSS   ',
  ],
}

/** The columns of its paws, and of the eyes that it shuts to blink. */
const PAWS = [2, 6]
const KEYBOARD = 9
/** The column its tail grows from. */
const TAIL = 10

/** Taps per second of burning, and with many tokens. */
const TEMPO = 3
const FAST = 5

/** What it does at a moment. */
function poseAt(time: number, heat: number) {
  const isFast = heat > BUSY_HEAT

  return {
    isAwake: heat > MOVING_HEAT,
    isFast,
    /** Which paw is on its key. */
    tap: Math.floor(time * (isFast ? FAST : TEMPO)) % 2,
    isBlinking: time % 5 > 4.8,
    // The tail sways, and stands up with many tokens.
    sway: Math.floor(time * (isFast ? 3 : 1)) % 2,
  }
}

/** The cat in lines. */
function lettersAt({ time, heat }: Moment, rows: number): string[] | undefined {
  if (rows < 3) return undefined
  const { isAwake, isFast, tap, isBlinking, sway } = poseAt(time, heat)
  const ears = '  /\\_/\\  '
  const none = ' '.repeat(COLUMNS)
  if (!isAwake) {
    const asleep = [ears.padEnd(COLUMNS), ' ( -.- )____  ', ' (_________)~ ']

    return rows === 3 ? asleep : [none, ...asleep]
  }
  // The paw on its key is down, the other raised.
  const [left, right] = tap === 0 ? ['u', 'n'] : ['n', 'u']
  const eyes = isBlinking ? '-.-' : 'o.o'
  const tail = sway === 0 ? ')' : '('
  const keys = Array.from('[========]', (key, i) => (i === PAWS[tap] ? '#' : key)).join('')
  const keyboard = keys.padEnd(COLUMNS)
  if (rows === 3) {
    return [`${ears}  ${tail}  `, ` (${left}${eyes}${right})___/  `, keyboard]
  }

  return [
    `${ears}  ${isFast ? tail : ' '}  `,
    ` ( ${eyes} )   ${isFast ? '|' : tail}  `,
    ` (${left}   ${right})___/  `,
    keyboard,
  ]
}

const scene = (rows: number, { asleep, awake }: Pictures): Scene => ({
  rows,
  columns: COLUMNS,
  width: COLUMNS,
  at: ({ time, heat, tint }) => {
    const { isAwake, isFast, tap, isBlinking, sway } = poseAt(time, heat)
    const last = rows * 2 - 1
    const tip = isFast ? 1 : last - 4

    const letterAt = (row: number, column: number): string | undefined => {
      if (!isAwake) return asleep[row]?.[column]
      if (row === last) {
        if (column > KEYBOARD) return undefined

        return column === PAWS[tap] ? 'L' : 'G'
      }
      // One paw is on its key, at the end of its leg, while the other is raised;
      // under a head that leaves no row for that, it is tucked in instead.
      if (row === last - 1 && column === PAWS[tap]) return 'W'
      if (row === last - 1 && column === PAWS[1 - tap] && rows === 3) return 'O'
      if (row === last - 2 && PAWS.includes(column) && rows > 3) {
        return column === PAWS[tap] ? 'O' : 'W'
      }
      if (row >= tip && column === TAIL + (row === tip ? 2 * sway : 1)) {
        return row % 2 === 0 ? 'D' : 'O'
      }
      const letter = awake[row]?.[column]

      return letter === 'K' && isBlinking ? 'D' : letter
    }

    return (x, y) => {
      const seen = letterAt(last - Math.floor(y), columnAt(x, COLUMNS))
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
          x: 9.5 + i - COLUMNS / 2,
          // The top row.
          y: rows * 2 - 1,
          light: 1,
          glyph,
        })),
  sparkColor: SNORE_COLOR,
})

/** A cat that types away at work, and sleeps curled up at rest. */
export const CAT: Scene = {
  ...scene(4, WHOLE),
  short: scene(3, LOW),
}
