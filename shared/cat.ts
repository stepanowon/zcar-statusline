import type { Rgb } from './rgb'
import type { Scene } from './scene'
import { tintRgb } from './tint'

/** What each letter of the pictures below is painted in. */
const PAINTS: Record<string, Rgb> = {
  // The fur and its stripes, which take the tint.
  O: [0xf2, 0x9a, 0x3e],
  D: [0xb8, 0x5e, 0x1c],
  // Its back as it sleeps, so that the head stands out before it.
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
  /** From its ears down to its chest; the paws and the keyboard go below. */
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
    ' OO   OO      ',
    ' OOODOOO      ',
    ' OKOOOKO      ',
    ' OWWPWWO      ',
    '  OWWWOOOO    ',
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
    ' OWWPWWOOO    ',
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

const scene = (rows: number, { asleep, awake }: Pictures): Scene => ({
  rows,
  columns: COLUMNS,
  width: COLUMNS,
  at: (time, heat, tint) => {
    const isAwake = heat > 0.1
    const isFast = heat > 0.88
    const tap = Math.floor(time * (isFast ? FAST : TEMPO)) % 2
    const isBlinking = time % 5 > 4.8
    // The tail sways, and stands up with many tokens.
    const sway = Math.floor(time * (isFast ? 3 : 1)) % 2
    const last = rows * 2 - 1
    const tip = isFast ? 1 : last - 4

    const letterAt = (row: number, column: number): string | undefined => {
      if (!isAwake) return asleep[row]?.[column]
      if (row === last) {
        if (column > KEYBOARD) return undefined

        return column === PAWS[tap] ? 'L' : 'G'
      }
      // One paw is on its key while the other is raised.
      if (column === PAWS[tap] && row === last - 1) return 'W'
      if (column === PAWS[1 - tap] && row === last - 2) return 'W'
      if (row === last - 1) {
        return column > PAWS[0]! && column <= TAIL ? 'O' : undefined
      }
      if (row >= tip && column === TAIL + (row === tip ? 2 * sway : 1)) {
        return row % 2 === 0 ? 'D' : 'O'
      }
      const letter = awake[row]?.[column]

      return letter === 'K' && isBlinking ? 'D' : letter
    }

    return (x, y) => {
      const seen = letterAt(last - Math.floor(y), Math.floor(x + COLUMNS / 2))
      // A shut eye is a thin line: the lower half of its dot, fur above it.
      const letter = seen === 'E' && y % 1 > 0.5 ? 'O' : seen
      const paint = letter && PAINTS[letter]
      if (!paint) return undefined

      return FUR.includes(letter) ? tintRgb(paint, tint) : paint
    }
  },
  sparks: (_, heat) =>
    heat > 0.1
      ? []
      : Array.from(SNORE, (glyph, i) => ({
          x: 9.5 + i - COLUMNS / 2,
          // The second row from the top.
          y: rows * 2 - 3,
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
