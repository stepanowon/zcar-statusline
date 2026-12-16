import { type ColorPair, isPair } from './colors'
import { ITEM_IDS, type ItemId } from './items'

/** The engine gives a status line five rows; the scanner and one more need room. */
export const MAX_LINES = 3

export type Layout = {
  /** Always `MAX_LINES` long; an empty line is not drawn. */
  lines: ItemId[][]
  /** Whether the person's own `statusLine` output is left out. */
  isOwnHidden: boolean
  /** The colors the items take in turn; absent, they are not colored. */
  colors?: ColorPair
}

export const EMPTY: Layout = { lines: [[], [], []], isOwnHidden: false }

export const SUGGESTED: ItemId[][] = [
  ['model', 'effort', 'branch', 'diff', 'cwd'],
  ['context', '5h', '5h-reset', 'week', 'week-reset'],
  [],
]

const isItem = (id: unknown): id is ItemId =>
  (ITEM_IDS as unknown[]).includes(id)

/** What the store holds, which another version may have written. */
export function readLayout(stored: unknown): Layout {
  const { lines, isOwnHidden, colors } = (stored ?? {}) as Partial<Layout>

  return {
    lines: EMPTY.lines.map((_, i) => {
      const line: unknown = Array.isArray(lines) ? lines[i] : undefined

      return Array.isArray(line) ? line.filter(isItem) : []
    }),
    isOwnHidden: isOwnHidden === true,
    colors: isPair(colors) ? colors : undefined,
  }
}

/** Moves an item on: off, line 1, line 2, line 3, off. It joins a line's end. */
export function cycle(lines: ItemId[][], id: ItemId): ItemId[][] {
  const next = lines.findIndex(line => line.includes(id)) + 1

  return lines.map((line, i) => {
    const others = line.filter(one => one !== id)

    return i === next ? [...others, id] : others
  })
}

/** Reads `model effort / context 5h`, a slash between lines. */
export function parseLines(text: string): ItemId[][] | { error: string } {
  const lines = text
    .split('/')
    .map(line => line.split(/[\s,]+/).filter(word => word !== ''))
  const words = lines.flat()
  const unknown = words.filter(word => !isItem(word))

  if (unknown.length > 0) {
    return {
      error: `Unknown item: ${unknown.join(', ')}\nItems: ${ITEM_IDS.join(' ')}`,
    }
  }
  if (new Set(words).size < words.length) {
    return { error: 'Each item can be listed once.' }
  }
  if (lines.length > MAX_LINES) {
    return { error: `At most ${MAX_LINES} lines fit.` }
  }

  return EMPTY.lines.map((_, i) => (lines[i] ?? []) as ItemId[])
}
