import type { Rgb } from './rgb'
import { BUSY_HEAT, MOVING_HEAT, type Moment, type Scene, columnAt } from './scene'
import { tintRgb } from './tint'

/** What each letter of the pictures below is painted in. */
export const PAINTS: Record<string, Rgb> = {
  // The hair: not black, which a dark terminal would swallow.
  H: [0x5c, 0x40, 0x3a],
  // The boy's hat, and the gold on it.
  N: [0x3c, 0x54, 0xa8],
  G: [0xf4, 0xc8, 0x4c],
  // The faces and the hands, the eyes and the cheeks.
  S: [0xff, 0xdc, 0xbc],
  K: [0x2a, 0x1c, 0x18],
  P: [0xff, 0xa0, 0x98],
  // The boy's jacket and trousers.
  B: [0x48, 0xb4, 0xc4],
  T: [0xc4, 0xb0, 0xdc],
  // The girl's jacket and skirt.
  Y: [0xff, 0xdc, 0x64],
  R: [0xe4, 0x48, 0x64],
  // Their collars, and the ends of their sleeves.
  W: [0xff, 0xfa, 0xf0],
  C: [0x54, 0xa8, 0x5c],
}
/** The jackets and the skirt, which take the tint. */
const CLOTHES = 'BYR'
/** The mat they bow on: its straw and its hem. */
export const MAT: Rgb = [0xb8, 0x94, 0x50]
export const HEM: Rgb = [0x8c, 0x3c, 0x48]
/** The sparks of luck above them. */
const LUCK: Rgb = [0xff, 0xd8, 0x6c]

/** The steps of a deep bow: on their feet, hands to the brow, on their knees, head to the floor. */
export type Pose = 'stand' | 'raise' | 'kneel' | 'bow'
const STEPS: Pose[] = ['stand', 'stand', 'raise', 'kneel', 'bow', 'bow', 'bow', 'kneel']

/** The pose after so many beats of bowing again and again. */
export const poseAt = (beat: number): Pose => STEPS[Math.max(0, Math.floor(beat)) % STEPS.length]!

/** Beats per second of burning. */
const TEMPO = 1.1
/** How many beats the girl is behind the boy. */
const LATER = 0.5

/** Both are this wide, with a column between them. */
const WIDTH = 7
const COLUMNS = 2 * WIDTH + 1

type Pictures = Record<Pose, string[]>

/** Seen from the front, a letter to a dot, on the mat that goes below. */
const BOY: Pictures = {
  stand: ['  NNN  ', ' NNGNN ', ' HKSKH ', '  SSS  ', ' BBWBB ', ' BCSCB ', '  T T  '],
  raise: ['  NNN  ', ' NNGNN ', ' CCSCC ', ' BSSSB ', ' BBWBB ', '  BBB  ', '  T T  '],
  kneel: ['  NNN  ', ' NNGNN ', ' HKSKH ', ' BSSSB ', 'TBCSCBT'],
  bow: ['  BBB  ', ' BNNNB ', 'CSNNNSC'],
}
const GIRL: Pictures = {
  stand: ['  HHH  ', ' HHHHH ', ' HKSKH ', '  SSS  ', ' YYWYY ', ' RCSCR ', 'RRRRRRR'],
  raise: ['  HHH  ', ' HHHHH ', ' CCSCC ', ' YSSSY ', ' YYWYY ', ' RRRRR ', 'RRRRRRR'],
  kneel: ['  HHH  ', ' HHHHH ', ' HKSKH ', ' YSSSY ', 'RRCSCRR'],
  bow: ['  YYY  ', ' RHHHR ', 'CSHHHSC'],
}
/** Two rows lower, without the tops of their heads and with shorter clothes. */
const LOW_BOY: Pictures = {
  stand: [' NNGNN ', ' HKSKH ', ' BBWBB ', ' BCSCB ', '  T T  '],
  raise: [' NNGNN ', ' CCSCC ', ' BSSSB ', ' BBWBB ', '  T T  '],
  kneel: [' NNGNN ', ' HKSKH ', ' BSSSB ', 'TBCSCBT'],
  bow: BOY.bow,
}
const LOW_GIRL: Pictures = {
  stand: [' HHHHH ', ' HKSKH ', ' YYWYY ', ' RCSCR ', 'RRRRRRR'],
  raise: [' HHHHH ', ' CCSCC ', ' YSSSY ', ' YYWYY ', 'RRRRRRR'],
  kneel: [' HHHHH ', ' HKSKH ', ' YSSSY ', 'RRCSCRR'],
  bow: GIRL.bow,
}

/** The two in lines, each row of the same width; the last stands on the mat. */
const BOY_LINES: Pictures = {
  stand: ['  _n_  ', ' (o,o) ', ' /[=]\\ ', '__|_|__'],
  raise: ['  _n_  ', ' (\\=/) ', '  [ ]  ', '__|_|__'],
  kneel: ['       ', '  _n_  ', ' (o,o) ', '_/[=]\\_'],
  bow: ['       ', '       ', '  .-.  ', '_=(n)=_'],
}
const GIRL_LINES: Pictures = {
  stand: ['  ,-.  ', ' (o,o) ', ' /(=)\\ ', '_/___\\_'],
  raise: ['  ,-.  ', ' (\\=/) ', '  ( )  ', '_/___\\_'],
  kneel: ['       ', '  ,-.  ', ' (o,o) ', '(_(=)_)'],
  bow: ['       ', '       ', '  .-.  ', '(=(_)=)'],
}

/** What the two do at a moment: they stand and wait at rest, and bow at work. */
function posesAt({ time, heat }: Moment): [boy: Pose, girl: Pose] {
  if (heat <= MOVING_HEAT) return ['stand', 'stand']
  const beat = time * TEMPO

  return [poseAt(beat), poseAt(beat - LATER)]
}

/** Where luck sparkles above them: the column, how far up from 0 to 1, and when. */
const SPARKLES = [
  [7, 0.95, 0],
  [0, 0.8, 2.1],
  [14, 0.8, 4.2],
  [7, 0.5, 1.2],
  [3, 0.95, 3.3],
  [11, 0.95, 5.1],
] as const

const scene = (rows: number, boy: Pictures, girl: Pictures): Scene => ({
  rows,
  columns: COLUMNS,
  width: COLUMNS,
  at: moment => {
    const [his, hers] = posesAt(moment)
    const pictures = [boy[his], girl[hers]]

    return (x, y) => {
      const column = columnAt(x, COLUMNS)
      const up = Math.floor(y)
      if (up === 0) return column === 0 || column === COLUMNS - 1 ? HEM : MAT
      const isHers = column > WIDTH
      const picture = pictures[isHers ? 1 : 0]!
      const letter = picture[picture.length - up]?.[isHers ? column - WIDTH - 1 : column]
      const paint = letter && PAINTS[letter]
      if (!paint) return undefined

      return CLOTHES.includes(letter) ? tintRgb(paint, moment.tint) : paint
    }
  },
  letters: (moment, height) => {
    if (height < 3) return undefined
    const [his, hers] = posesAt(moment)

    return BOY_LINES[his].map((line, row) => `${line}${row === 3 ? '_' : ' '}${GIRL_LINES[hers][row]}`).slice(4 - height)
  },
  // With many tokens there is more luck.
  sparks: ({ time, heat }) =>
    heat <= MOVING_HEAT
      ? []
      : SPARKLES.slice(0, heat > BUSY_HEAT ? undefined : 3).map(([column, up, phase]) => {
          const light = 0.5 + 0.5 * Math.sin(time * 2 + phase)

          return {
            x: column + 0.5 - COLUMNS / 2,
            y: up * (rows * 2 - 1),
            light: 0.3 + 0.7 * light,
            glyph: light > 0.75 ? '*' : light > 0.4 ? '+' : '.',
          }
        }),
  sparkColor: LUCK,
})

/** A boy and a girl in hanbok who make their deep bow of the new year at work, and wait on their mat at rest. */
export const SEBAE: Scene = { ...scene(4, BOY, GIRL), short: scene(3, LOW_BOY, LOW_GIRL) }
