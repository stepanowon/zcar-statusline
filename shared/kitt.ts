import { type Rgb, ramp } from './rgb'
import { LAMP, glow, shade } from './scanner'
import { type Scene, clamp, columnAt } from './scene'
import { tintRamp } from './tint'

/** What each letter of the pictures below is painted in. */
export const PAINTS: Record<string, Rgb> = {
  // A black car, but light enough to be seen on a black terminal.
  H: [0x6a, 0x76, 0x8c],
  B: [0x3c, 0x44, 0x54],
  D: [0x2a, 0x30, 0x3c],
  // The windshield.
  G: [0x7c, 0xa4, 0xc4],
  // The fog lamps.
  F: [0xe8, 0xb4, 0x58],
  T: [0x50, 0x50, 0x56],
}
/** The fog lamps as hazard lights, lit and between two blinks. */
const HAZARD: Rgb = [0xff, 0x5a, 0x00]
const HAZARD_OFF: Rgb = [0x4c, 0x2c, 0x1c]
/** A lamp of the scanner, in the car's nose. */
const LAMP_LETTER = '='

/** The front of the car in dots: two, one above the other, a character. */
const WHOLE = [
  '   HHHHHHHHHHHHH   ',
  '  HGGGGGGGGGGGGGH  ',
  '  HGGGGGGGGGGGGGH  ',
  ' HHHHHHHHHHHHHHHHH ',
  'BBBBBBBBBBBBBBBBBBB',
  'BFFB===========BFFB',
  'BFFDDDDDDDDDDDDDFFB',
  ' TTT           TTT ',
]
const LOW = [
  '   HHHHHHHHHHHHH   ',
  '  HGGGGGGGGGGGGGH  ',
  ' HHHHHHHHHHHHHHHHH ',
  'BFFB===========BFFB',
  'BFFDDDDDDDDDDDDDFFB',
  ' TTT           TTT ',
]
/** The same without color, as wide: in lines, as its shades would run together. */
const WHOLE_LETTERS = [
  '    ___________    ',
  '  _/           \\_  ',
  '[(O)===========(O)]',
  ' [_]-----------[_] ',
]
const LOW_LETTERS = [
  '  _/-----------\\_  ',
  '[(O)===========(O)]',
  ' [_]-----------[_] ',
]
const COLUMNS = 19
const FIRST_LAMP = 4
const LAMPS = 11

/** The speed whose afterglow the light has: a third of the lamps. */
const GLOW = 14
/** How bright the lamps are held at rest to show a signal. */
const HOLD = 0.7

/** The lamps go dark as the work ends. */
const powerAt = (heat: number) => clamp(heat / 0.6)

const scene = (picture: string[], letters: string[]): Scene => ({
  rows: picture.length / 2,
  columns: COLUMNS,
  width: COLUMNS,
  isSweeping: true,
  at: ({ time: swept, heat, tint, alarm }) => {
    // Dark lamps are lit again if there is a signal to show.
    const power = powerAt(heat)
    const hold = tint ? HOLD * (1 - power) : 0
    const colors = tintRamp(LAMP, tint)
    const lamps = glow(swept, GLOW, LAMPS).map(level =>
      ramp(colors, Math.max(level * power, hold)),
    )

    const fog = alarm ? (alarm.isOn ? HAZARD : HAZARD_OFF) : PAINTS.F

    return (x, y) => {
      const column = columnAt(x, COLUMNS)
      const letter = picture[picture.length - 1 - Math.floor(y)]?.[column]

      return letter === LAMP_LETTER
        ? lamps[column - FIRST_LAMP]
        : letter === 'F'
          ? fog
          : letter
            ? PAINTS[letter]
            : undefined
    }
  },
  letters: ({ time: swept, heat, alarm }, rows) => {
    if (rows !== letters.length) return undefined
    const lamps = glow(swept, GLOW, LAMPS)
      .map(level => shade(level * powerAt(heat)))
      .join('')

    const headlight = alarm ? (alarm.isOn ? '!' : ' ') : 'O'

    return letters.map(row =>
      row.replaceAll('O', headlight).replace(LAMP_LETTER.repeat(LAMPS), lamps),
    )
  },
})

/** A black car seen from the front, the scanner's light running in its nose. */
export const KITT: Scene = {
  ...scene(WHOLE, WHOLE_LETTERS),
  short: scene(LOW, LOW_LETTERS),
}
