import type { Paint, Tones } from './colors'
import { type Facts, type ItemId, type Part, drawItem } from './items'
import { formatTokens } from './usage'

/** Stands between items that have no background to set them apart. */
export const SEPARATOR = ' | '

/** A red that reads on dark and light terminals alike. */
export const ALERT_COLOR = '#f0443a'

/** The chosen lines in their places, without the items that have no value. */
export function placeLines(lines: ItemId[][], facts: Facts): Part[][][] {
  return lines.map(line =>
    line.map(id => drawItem(id, facts)).filter(parts => parts !== undefined),
  )
}

/** The chosen lines, without the items and lines that have no value. */
export function drawLines(lines: ItemId[][], facts: Facts): Part[][][] {
  return placeLines(lines, facts).filter(line => line.length > 0)
}

/**
 * A value's own color, if it warns: its background's tone, or the surface's
 * where nothing is painted. Without a tone it takes the text's color.
 */
export function toneColor<T extends string>(
  tone: Part['tone'],
  painted: Paint | undefined,
  unpainted: Tones<T>,
): T | string | undefined {
  return tone && (painted?.tones ?? unpainted)[tone]
}

/** One of the scanner's figures: only `value` stands out. */
export type Figure = {
  label?: string
  /** Set right before the value, without a space. */
  mark?: string
  value: string
  unit?: string
}

/** The scanner's figures; a rate of undefined is idle. */
export function drawFigures(
  rate: number | undefined,
  total: number,
  costUsd: number | undefined,
): Figure[] {
  return [
    rate === undefined
      ? { value: 'idle' }
      : { value: formatTokens(rate), unit: ' tok/s' },
    { label: 'total', value: formatTokens(total), unit: ' tok' },
    ...(costUsd === undefined
      ? []
      : // Marked as an estimate: priced locally, it is not the bill.
        [{ mark: '~', value: `$${costUsd.toFixed(2)}` }]),
  ]
}

/** A figure's value with what is written against it. */
export const figureValue = ({ mark = '', value, unit = '' }: Figure) =>
  `${mark}${value}${unit}`

/** As wide as any rate or `idle`, so that what follows stays put. */
export const RATE_COLUMNS = 12
