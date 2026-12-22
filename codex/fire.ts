import { type Burning, type Cell, type Scene, drawCells, drawShades, timeOf } from '../shared/scene'
import type { Tint } from '../shared/tint'
import type { Node } from './provider'

export const countNodes = (node: Node): number =>
  typeof node === 'string'
    ? 1
    : node.children.reduce((sum, child) => sum + countNodes(child), 1)

const column = (children: Node[]): Node => ({
  type: 'col',
  props: { gap: 0 },
  children,
})

const words = (glyphs: string, color?: string): Node => ({
  type: 'text',
  props: { preserveWhitespace: true, ...(color && { color }) },
  children: [glyphs],
})

/** A row of cells, those alike drawn as one: nodes are few. */
function drawRow(cells: Cell[]): Node {
  const runs: Cell[] = []
  for (const cell of cells) {
    const run = runs.at(-1)
    if (run && run.color === cell.color && run.back === cell.back) {
      run.glyph += cell.glyph
    } else {
      runs.push({ ...cell })
    }
  }

  return {
    type: 'row',
    props: { gap: 0 },
    children: runs.map(({ glyph, color, back }): Node =>
      // Only a row can have a background.
      back
        ? {
            type: 'row',
            props: { gap: 0, background: back },
            children: [words(glyph, color)],
          }
        : words(glyph, color),
    ),
  }
}

/** The sign, its rows as they are. */
export const drawRows = (rows: Cell[][]): Node => column(rows.map(drawRow))

/** The fire, in shades alone if its colors would take more than `room` nodes. */
export function drawFire(
  scene: Scene,
  fire: Burning,
  rows: number,
  room: number,
  isColorless: boolean,
  tint?: Tint,
): Node {
  const time = timeOf(scene, fire)
  const drawn = drawRows(drawCells(scene, time, fire.heat, rows, tint))
  if (!isColorless && countNodes(drawn) <= room) return drawn

  // Shades have no color, so each row is one run of text.
  return column(
    drawShades(scene, time, fire.heat, rows).map(row =>
      words(row.map(({ glyph }) => glyph).join('')),
    ),
  )
}
