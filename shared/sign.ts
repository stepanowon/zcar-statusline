import { type ColorPair, paint } from './colors'
import { columnsOf } from './messages'
import { type Cell, clamp, roamFor } from './scene'

/** The person's own words: one line or two. */
export type Sign = string[]

const SIGN_LINES = 2
/** The widest a line may be, so that the items beside it keep some room. */
export const SIGN_COLUMNS = 30
/** Why a sign was not taken, for where there is room for one line alone. */
export const SIGN_LIMITS = `The sign takes 1 or 2 lines of up to ${SIGN_COLUMNS} columns`
/** Shown until the person writes a sign: how to, where `/zcar` is a command. */
export const SAMPLE_SIGN: Sign = ['Your words here', '/zcar sign one / two']

/** Seconds of burning that the words take to come, stand and leave. */
const PASS = 6
/** The share of a pass spent coming, and again leaving. */
const SLIDE = 0.3
/** Where the words go on each pass, across and down: down, up, left, right. */
const WAYS = [
  [0, 1],
  [0, -1],
  [-1, 0],
  [1, 0],
] as const

const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' })

/** What is read as one letter, with the columns it takes. */
export const lettersOf = (text: string) =>
  Array.from(graphemes.segment(text), ({ segment }) => ({
    segment,
    columns:
      columnsOf(String.fromCodePoint(segment.codePointAt(0)!)) === 2 ||
      /\p{Emoji_Presentation}|\ufe0f/u.test(segment)
        ? 2
        : 1,
  }))

export const widthOf = (text: string) =>
  lettersOf(text).reduce((sum, { columns }) => sum + columns, 0)

/** Without what would move the cursor or turn the text around, or the quotes. */
const clean = (line: string) =>
  line
    .normalize('NFC')
    .replace(/[\p{Cc}\u2028\u2029]+/gu, ' ')
    .replace(/[\u200b\u200e\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, '')
    .trim()
    .replace(/^"(.*)"$/, '$1')
    .trim()

/**
 * Two lines are parted by a line break or a slash between spaces. A lone slash
 * without spaces parts them too, but those of an address do not.
 */
function split(text: string): string[] {
  const lines = text.split(/\r?\n|\s\/\s/)
  if (lines.length > 1) return lines
  const parts = text.split('/')

  return parts.length === 2 ? parts : lines
}

/** Reads a sign as typed, `one / two`, or as stored; undefined if it does not fit. */
export function readSign(value: unknown): Sign | undefined {
  const given: unknown[] =
    typeof value === 'string' ? split(value) : Array.isArray(value) ? value : []
  if (!given.every(line => typeof line === 'string')) return undefined
  const lines = given.map(clean).filter(line => line !== '')

  return lines.length > 0 &&
    lines.length <= SIGN_LINES &&
    lines.every(line => widthOf(line) <= SIGN_COLUMNS)
    ? lines
    : undefined
}

/** How far the words are from the middle, -1 to 1 each way: 1 is out of sight. */
function offsetAt(time: number): [number, number] {
  // The first pass begins with the words in the middle, where they rest.
  const passes = time / PASS + 0.5
  const [across, down] = WAYS[Math.floor(passes) % WAYS.length]!
  const at = passes % 1
  const along = clamp((at - 1 + SLIDE) / SLIDE) - clamp((SLIDE - at) / SLIDE)

  return [across * along, down * along]
}

/** A line of the sign as it stands `start` columns in, cut off at the edges. */
function drawLine(
  text: string,
  start: number,
  columns: number,
  painted: ReturnType<typeof paint>,
): Cell[] {
  let x = start
  let shown = ''
  for (const { segment, columns: width } of lettersOf(text)) {
    const seen = Math.min(columns, x + width) - Math.max(0, x)
    // Half a wide letter cannot be drawn, so its place is left empty.
    if (seen > 0) shown += seen === width ? segment : ' '.repeat(seen)
    x += width
  }
  const left = Math.min(columns, Math.max(0, start))
  const right = Math.min(columns, Math.max(0, columns - x))

  return [
    { glyph: ' '.repeat(left) },
    { glyph: shown, color: painted?.text, back: painted?.back },
    { glyph: ' '.repeat(right) },
  ].filter(({ glyph }) => glyph !== '')
}

/**
 * The sign as rows of runs, each as wide as the others: a run without a color
 * is empty board. At work the words pass by down, up, left and right, standing
 * still in the middle each time; at rest they stay there. Each line takes one
 * of the items' two colors.
 */
export function drawSign(
  sign: Sign,
  colors: ColorPair | undefined,
  time: number,
  heat: number,
  rows: number,
): Cell[][] {
  const lines = sign.map(line => ` ${line} `)
  const columns = Math.max(...lines.map(widthOf))
  const reach = roamFor(heat)
  const [across, down] = offsetAt(time)
  const top =
    Math.max(0, Math.floor((rows - lines.length) / 2)) +
    Math.round(down * reach * rows)
  const shift = Math.round(across * reach * columns)

  return Array.from({ length: rows }, (_, row) => {
    const at = row - top
    const line = lines[at]
    if (line === undefined) return [{ glyph: ' '.repeat(columns) }]
    const start = Math.floor((columns - widthOf(line)) / 2) + shift

    return drawLine(line, start, columns, paint(colors, 0, at))
  })
}
