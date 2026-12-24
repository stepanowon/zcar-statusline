import type { Light } from '../shared/layout'
import { type Rgb, hex } from '../shared/rgb'
import { lettersOf } from '../shared/sign'
import { type Run, drawDotStage } from './stage-dots'

/** The rows the effect takes above the prompt, how to turn it off in the last. */
export const EFFECT_ROWS = 8
export const HINT_ROWS = 1
/** The fewest it fits into: the tallest pictures take five; what is above is for leaps and smoke. */
export const MIN_EFFECT_ROWS = 5 + HINT_ROWS

/** Everything the module that draws the stage is told; plain data, as it has to be. */
export type StageProps = {
  light: Light
  /** The sign's words. */
  words: string
  isColorless: boolean
}

/** What the module is told besides: the figure moves only while the session works. */
export type ViewProps = StageProps & { isPlaying: boolean }

const PARTY: readonly Rgb[] = [
  [0xe6, 0x49, 0x80],
  [0x2f, 0x9e, 0x44],
  [0x1c, 0x7e, 0xd6],
  [0xd9, 0xa0, 0x30],
  [0x9c, 0x5f, 0xd6],
]

/** The sign's words dance by, each letter on its own beat. */
function dance(words: string, isColorless: boolean, time: number, columns: number, rows: number): Run[][] {
  const letters = lettersOf(words)
  const long = letters.reduce((sum, letter) => sum + letter.columns, 0)
  const stage = Array.from({ length: rows }, () => ({ runs: [] as Run[], end: 0 }))
  let x = Math.floor(columns - ((time * 12) % (columns + long)))
  letters.forEach(({ segment, columns: width }, at) => {
    const up = Math.round(((rows - 1) / 2) * (1 - Math.sin(time * 4 - at * 0.28)))
    const row = stage[rows - 1 - up]
    // A letter two columns wide needs room for all of it.
    if (row && segment.trim() && x >= 0 && x + width <= columns) {
      const color = isColorless ? undefined : hex(PARTY[at % PARTY.length]!)
      row.runs.push({ text: ' '.repeat(x - row.end) }, { text: segment, color })
      row.end = x + width
    }
    x += width
  })

  return stage.map(({ runs, end }) => [...runs, { text: ' '.repeat(columns - end) }].filter(({ text }) => text !== ''))
}

/** The stage after `time` seconds of play: rows of runs, each as wide as it. */
export const drawStage = (
  { light, words, isColorless }: StageProps,
  time: number,
  columns: number,
  rows: number,
): Run[][] =>
  light === 'sign'
    ? dance(words, isColorless, time, columns, rows)
    : drawDotStage(light, isColorless, time, columns, rows)
