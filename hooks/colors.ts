/** How an item is painted: its background and the text on it. */
export type Paint = { back: string; text: string }

/**
 * Deep backgrounds under pale text, set together so that an item reads the
 * same on dark and light terminals.
 */
export const COLORS = {
  cyan: { back: '#0c4f63', text: '#d5f6ff' },
  blue: { back: '#1d4a94', text: '#dce9ff' },
  teal: { back: '#0a5247', text: '#d0fbf1' },
  purple: { back: '#4b3394', text: '#ebe2ff' },
  pink: { back: '#7a2257', text: '#ffe0f0' },
} satisfies Record<string, Paint>

/**
 * The warning colors on those backgrounds. The theme's own are made for the
 * terminal's background, and a light theme's would be too dark here.
 */
export const TONES = {
  success: '#7ee787',
  warning: '#ffd75f',
  error: '#ffa8a8',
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

/** What the items take until the person chooses. */
export const DEFAULT_COLORS: ColorPair = ['cyan', 'pink']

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

/** An item's paint: neighbors differ, beside each other and line to line. */
export function paint(
  pair: ColorPair | undefined,
  line: number,
  place: number,
): Paint | undefined {
  return pair && COLORS[pair[(line + place) % 2]!]
}
