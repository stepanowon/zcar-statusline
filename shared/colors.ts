import { ENGLISH, type Messages } from './messages'

/** The color of each warning, good news included. */
export type Tones<T extends string = string> = {
  success: T
  warning: T
  error: T
}

/** How an item is painted: its background, the text on it and its warnings. */
export type Paint = { back: string; text: string; tones: Tones }

/** The theme's own tones are made for the terminal's background, not these. */
const ON_BRIGHT: Tones = {
  success: '#0b4a1c',
  warning: '#7a3300',
  error: '#8f0018',
}
const ON_DEEP: Tones = {
  success: '#7ee787',
  warning: '#ffb02e',
  error: '#ffa8a8',
}

/**
 * Bright backgrounds under dark text and deep ones under pale text, the text
 * in a hue away from its background's. One of each side by side stands apart
 * by lightness as well as by hue.
 */
export const COLORS = {
  cyan: { back: '#56cfee', text: '#0a1f4d', tones: ON_BRIGHT },
  teal: { back: '#5fe0b8', text: '#3b0a45', tones: ON_BRIGHT },
  amber: { back: '#ffc53d', text: '#1f1147', tones: ON_BRIGHT },
  blue: { back: '#1e3a9e', text: '#fff0c2', tones: ON_DEEP },
  purple: { back: '#54249c', text: '#c8fff0', tones: ON_DEEP },
  pink: { back: '#8a1a56', text: '#d8f7ff', tones: ON_DEEP },
} satisfies Record<string, Paint>

export type ColorName = keyof typeof COLORS
/** The two colors the items take in turn. */
export type ColorPair = [ColorName, ColorName]

/** The pairs the settings pane offers, in order: a bright and a deep one. */
const PAIRS: ColorPair[] = [
  ['amber', 'blue'],
  ['cyan', 'pink'],
  ['teal', 'purple'],
  ['amber', 'purple'],
  ['teal', 'pink'],
  ['cyan', 'purple'],
]

/** What the items take until the person chooses. */
export const DEFAULT_COLORS: ColorPair = ['amber', 'blue']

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

/** Reads `amber blue`, or `off`; `say` words the error. */
export function parseColors(
  text: string,
  say: Messages = ENGLISH,
): { colors: ColorPair | undefined } | { error: string } {
  const words = text.split(/[\s,+]+/).filter(word => word !== '')
  if (words.join() === 'off') return { colors: undefined }
  if (isPair(words)) return { colors: words }

  return {
    error: `${say.twoColors}\n${say.colors}: ${Object.keys(COLORS).join(' ')}`,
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
