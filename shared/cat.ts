import type { Rgb } from './rgb'
import type { Scene } from './scene'
import { tintRgb } from './tint'

/** What each letter of the pictures below is painted in. */
const PAINTS: Record<string, Rgb> = {
  // The fur and its stripes, which take the tint.
  O: [0xf2, 0x9a, 0x3e],
  D: [0xb8, 0x5e, 0x1c],
  W: [0xff, 0xf4, 0xe4],
  // The eyes.
  K: [0x2a, 0x1c, 0x18],
  // The nose.
  P: [0xff, 0x7c, 0x96],
  // The keyboard, and a key that is pressed.
  G: [0x6c, 0x78, 0x90],
  L: [0x7c, 0xf0, 0xd0],
  Z: [0x9c, 0xc4, 0xf4],
}
const FUR = 'OD'

const COLUMNS = 14

/** A cat in dots, a letter to each: two, one above the other, a character. */
type Pictures = {
  asleep: string[]
  /** From its ears down to its chest; the paws and the keyboard go below. */
  awake: string[]
}

const WHOLE: Pictures = {
  asleep: [
    '         ZZZZ ',
    '           Z  ',
    '          Z   ',
    ' O     O ZZZZ ',
    ' OOODOOO      ',
    ' ODDODDOODOD  ',
    ' OWWPWWOODODO ',
    '  OOODDDDDDDO ',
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
    '         ZZZZ ',
    '           Z  ',
    ' O     O  Z   ',
    ' OOODOOO ZZZZ ',
    ' ODDODDOODOD  ',
    ' OWWPWWODDDDO ',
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
      const letter = letterAt(last - Math.floor(y), Math.floor(x + COLUMNS / 2))
      const paint = letter && PAINTS[letter]
      if (!paint) return undefined

      return FUR.includes(letter) ? tintRgb(paint, tint) : paint
    }
  },
})

/** A cat that types away at work, and sleeps curled up at rest. */
export const CAT: Scene = {
  ...scene(4, WHOLE),
  short: scene(3, LOW),
}
