// What the plays above the prompt share.

import { type Rgb, hex } from '../../shared/rgb'
import { hash } from '../../shared/scene'
import { turnOf } from '../ride'

export type Run = { text: string; color?: string; back?: string }

export type Paints = Record<string, Rgb>

/** The heat of a scene of the status line as it plays here: that of plain work. */
export const HEAT = 0.8

/** A stage of square dots, two rows of them to a row of text; `up` counts them from the ground. */
export class Dots {
  private readonly dots: (Rgb | undefined)[][]
  readonly height: number

  constructor(
    readonly columns: number,
    rows: number,
    /** The colors left open where there is no color to show; undefined where there is. */
    private readonly holes?: ReadonlySet<Rgb>,
  ) {
    this.height = rows * 2
    this.dots = Array.from({ length: this.height }, () => [])
  }

  get isColorless() {
    return this.holes !== undefined
  }

  put(x: number, up: number, color: Rgb | undefined) {
    const column = Math.floor(x)
    const row = this.dots[Math.floor(up)]
    if (row && color && column >= 0 && column < this.columns) row[column] = color
  }

  /** A dot of the background, where it touches nothing. */
  speck(x: number, up: number, color: Rgb) {
    const [column, low] = [Math.floor(x), Math.floor(up)]
    const isFree = [-1, 0, 1].every(by =>
      [-1, 0, 1].every(over => !this.dots[low + by]?.[column + over]),
    )
    if (isFree) this.put(column, low, color)
  }

  /** The whole width of the ground, or of something above it. */
  line(up: number, colorAt: (column: number) => Rgb | undefined) {
    for (let column = 0; column < this.columns; column++) this.put(column, up, colorAt(column))
  }

  /** A picture, a letter to a dot, whose lowest row is at `low`; the pictures look to the right. */
  sprite(picture: readonly string[], x: number, low: number, paints: Paints, isBack = false) {
    const wide = Math.max(...picture.map(row => row.length))
    picture.forEach((row, at) => {
      for (let i = 0; i < row.length; i++) {
        this.put(x + (isBack ? wide - 1 - i : i), low + picture.length - 1 - at, paints[row[i]!])
      }
    })
  }

  /** In characters, each with two dots; without color a dot is there or it is not. */
  runs(): Run[][] {
    const inkOf = (rgb: Rgb | undefined) => {
      if (!this.holes) return rgb && hex(rgb)

      return rgb && !this.holes.has(rgb) ? 'ink' : undefined
    }

    return Array.from({ length: this.height / 2 }, (_, row) => {
      const [upper, lower] = [this.dots[this.height - 1 - 2 * row]!, this.dots[this.height - 2 - 2 * row]!]
      const runs: Run[] = []
      for (let column = 0; column < this.columns; column++) {
        const [top, bottom] = [inkOf(upper[column]), inkOf(lower[column])]
        const text = !top && !bottom ? ' ' : top === bottom ? '█' : top ? '▀' : '▄'
        const color = this.isColorless ? undefined : (top ?? bottom)
        const back = text === '▀' ? bottom : undefined
        const last = runs[runs.length - 1]
        if (last && last.color === color && last.back === back) last.text += text
        else runs.push({ text, ...(color && { color }), ...(back && { back }) })
      }

      return runs
    })
  }
}

/** Draws a figure on the stage as it is at a time, in seconds. */
export type Draw = (stage: Dots, time: number) => void

/** How a figure plays above the prompt. */
export type Play = {
  draw: Draw
  /**
   * What is left open without color, so that the figure's shape shows and not
   * its shades: eyes, windows and stripes, and what is behind it.
   */
  holes: readonly (Rgb | undefined)[]
}

const STAR: Rgb = [0xd9, 0xa0, 0x30]
const DIM_STAR: Rgb = [0x7a, 0x5c, 0x24]

/** Stars that twinkle behind what is there already, and pass by to the left at this pace. */
export function twinkle(stage: Dots, time: number, pace: number) {
  const { columns, height } = stage
  for (let i = 0; i < columns / 7; i++) {
    const x = turnOf(hash(i, 5) * columns - time * pace * (3 + 5 * hash(i, 6)), columns)
    stage.speck(x, hash(i, 7) * height, Math.sin(time * 3 + i * 2) > 0 ? STAR : DIM_STAR)
  }
}

/** A ball that rolls: two drawings of it, one after the other. */
export const ROUND = [
  [' OO ', 'OXOO', 'OOXO', ' OO '],
  [' OO ', 'OOXO', 'OXOO', ' OO '],
]
export const BALL_SIZE = 4
