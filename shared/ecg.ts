import { BLANK, PAPER_COLUMNS, paperAt } from './paper'
import { type Rgb, mix } from './rgb'
import { MOVING_HEAT, type Moment, type Scene, columnAt, levelOf } from './scene'
import { tintRgb } from './tint'

/** What each part of it is painted in. */
export const PAINTS = {
  /** The heart, where the light falls on it, and its shaded side. */
  O: [0xf0, 0x3e, 0x58],
  L: [0xff, 0xa8, 0xb4],
  D: [0xb0, 0x20, 0x40],
  /** The trace, which takes the tint, as it is new and as it fades. */
  T: [0x3c, 0xe8, 0x88],
  G: [0x14, 0x36, 0x30],
  /** Its newest dot. */
  W: [0xe0, 0xff, 0xec],
} as const satisfies Record<string, Rgb>

/** The heart between two beats, and as it beats; the lowest row is the last. */
const RESTING = [' O O ', 'OLOOO', 'OOOOD', ' OOD ', '  D  ']
const BEATING = [' OO OO ', 'OLLOOOO', 'OLOOOOD', 'OOOOOOD', ' OOOOD ', '  OOD  ', '   D   ']
const HEART_COLUMNS = 7
const COLUMNS = HEART_COLUMNS + 1 + PAPER_COLUMNS
/** The columns for which it stays large after a peak. */
const BEAT_COLUMNS = 2

/** The paper kept from what went on, or else one of even beats. */
const paperOf = ({ time, heat, paper }: Moment) =>
  paper ?? (heat > MOVING_HEAT ? paperAt(time, levelOf(heat)) : BLANK)

/** The heart in lines, between two beats and as it beats. */
const RESTING_LINES = ['  _ _  ', ' ( v ) ', '  \\ /  ', '   v   ']
const BEATING_LINES = [' _   _ ', '(  v  )', ' \\   / ', '   v   ']

/** The heart and its trace in lines. */
function lettersAt(moment: Moment, rows: number): string[] | undefined {
  if (rows < 3) return undefined
  const { marks, since } = paperOf(moment)
  const heart = (since < BEAT_COLUMNS ? BEATING_LINES : RESTING_LINES).slice(-rows)

  return heart.map((line, row) => {
    // The rows above the line, which has one below it.
    const over = rows - 2 - row
    const trace = marks.map(mark => {
      if (over < 0) return mark < 0 ? '|' : ' '
      if (over > 0) return mark > over * 2 ? '|' : ' '

      return mark > 1 ? '|' : mark === 1 ? '^' : mark < 0 ? ' ' : '_'
    })

    return `${line} ${trace.join('')}`
  })
}

/** In so many rows, with the line on this row of dots and the hearts on theirs. */
const scene = (rows: number, line: number, beating: readonly string[]): Scene => ({
  rows,
  columns: COLUMNS,
  width: COLUMNS,
  at: moment => {
    const { marks, since } = paperOf(moment)
    const isBeat = since < BEAT_COLUMNS
    const heart = isBeat ? beating : RESTING
    const [left, low] = isBeat ? [0, rows * 2 - beating.length] : [1, rows * 2 - 1 - RESTING.length]

    return (x, y) => {
      const column = columnAt(x, COLUMNS)
      const up = Math.floor(y)
      if (column < HEART_COLUMNS) {
        const letter = heart[heart.length - 1 - (up - low)]?.[column - left]

        return letter === 'O' || letter === 'L' || letter === 'D' ? PAINTS[letter] : undefined
      }
      const at = column - HEART_COLUMNS - 1
      const mark = marks[at]
      if (mark === undefined) return undefined
      // A small wave leaves the line, and a peak stands on it.
      const [from, to] = mark === 1 ? [1, 1] : [Math.min(0, mark), Math.max(0, mark)]
      if (up < Math.max(0, line + from) || up > line + to) return undefined
      if (at === PAPER_COLUMNS - 1) return tintRgb(PAINTS.W, moment.tint)

      // It fades with age, in steps, as each color of its own is dear to Codex.
      return tintRgb(mix(PAINTS.G, PAINTS.T, 0.55 + 0.15 * Math.floor((at * 4) / PAPER_COLUMNS)), moment.tint)
    }
  },
  letters: lettersAt,
})

/**
 * A heart that beats, and its trace beside it: a flat line at rest, even beats
 * at work, and ever closer and higher ones with more tokens. What went on a
 * moment ago is still on the paper.
 */
export const ECG: Scene = { ...scene(4, 2, BEATING), short: scene(3, 1, BEATING.filter((_, i) => i !== 3)) }
