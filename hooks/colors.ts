/**
 * Middle tones that read on dark and light terminals alike. Green, yellow, red
 * and orange are left out: they say how full a limit is.
 */
export const COLORS = {
  cyan: '#1fa8c9',
  blue: '#4a8df0',
  teal: '#12a594',
  purple: '#9a6cf0',
  pink: '#e0559f',
}

export type ColorName = keyof typeof COLORS
/** The two colors the items take in turn. */
export type ColorPair = [ColorName, ColorName]

/** The pairs the settings pane offers, in order. */
const PAIRS: ColorPair[] = [
  ['cyan', 'pink'],
  ['blue', 'pink'],
  ['teal', 'purple'],
  ['cyan', 'purple'],
  ['blue', 'teal'],
]

/** Whether this is two different colors, as typed or as stored. */
export function isPair(value: unknown): value is ColorPair {
  return (
    Array.isArray(value) &&
    value.length === 2 &&
    value[0] !== value[1] &&
    value.every(name => typeof name === 'string' && Object.hasOwn(COLORS, name))
  )
}

/** The next pair the pane offers, off after the last one. */
export function nextPair(pair: ColorPair | undefined): ColorPair | undefined {
  if (pair === undefined) return PAIRS[0]
  const at = PAIRS.findIndex(one => one.join() === pair.join())

  // A pair of the person's own, set by the command, is followed by the first.
  return PAIRS[at + 1]
}

/** Reads `cyan pink`, or `off`. */
export function parseColors(
  text: string,
): { colors: ColorPair | undefined } | { error: string } {
  const words = text.split(/[\s,+]+/).filter(word => word !== '')
  if (words.join() === 'off') return { colors: undefined }
  if (isPair(words)) return { colors: words }

  return {
    error: `Name two different colors, or off.\nColors: ${Object.keys(COLORS).join(' ')}`,
  }
}

/** An item's color: neighbors differ, beside each other and line to line. */
export function tint(
  pair: ColorPair | undefined,
  line: number,
  place: number,
): string | undefined {
  return pair && COLORS[pair[(line + place) % 2]!]
}
