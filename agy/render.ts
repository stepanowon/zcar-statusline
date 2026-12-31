import { type ColorPair, type Tones, paint } from '../shared/colors'
import { RATE_COLUMNS, SEPARATOR, drawFigures, figureValue, placeLines, toneColor } from '../shared/display'
import { type Facts, type Part, contextUsed, drawState, limitLeft } from '../shared/items'
import { type Light, SCENES } from '../shared/layout'
import { color, glow, shade } from '../shared/scanner'
import { type Cell, type Moment, drawCells, drawShades, heatFor } from '../shared/scene'
import { drawSign, lettersOf } from '../shared/sign'
import type { Tint } from '../shared/tint'
import type { Config } from './config'

/** As in Claude Code: three lines of items, and the figures. agy names no limit. */
export const ROWS = 4
/**
 * The moments of the poses of what blinks. A pose may stand for long, as agy
 * draws only when the agent's state changes, so none has its eyes shut: it
 * would seem asleep.
 */
const POSES: Partial<Record<Light, number[]>> = {
  cat: [0.1, 0.4, 1.1, 1.45],
  owl: [0.1, 1.5, 2.6, 4],
}
/** How far each run moves the others on: enough that every one shows. */
const STEP = 1.3
/** The train moves by whole columns, one every 2.5. */
const LONG_STEP = 2.7
/** The speed whose afterglow the scanner has, as in Codex. */
const GLOW = 20
/** Shown until the person writes a sign: how to. */
const SAMPLE_SIGN = ['Your words here', '/zcar sign one / two']
/** The figure is left out where the items would have fewer columns than this. */
const MIN_ITEM_COLUMNS = 40
const TONES: Tones = { success: '#3fb950', warning: '#d29922', error: '#f0443a' }

const RESET = '\x1b[0m'

/** Names of folders and branches must not reach the terminal as commands. */
export const clean = (text: string) => text.replace(/\p{Cc}/gu, '')

export function style(text: string, color?: string, back?: string, isBold = false): string {
  const rgb = (hex: string) => [1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16)).join(';')
  const codes = [
    ...(isBold ? ['1'] : []),
    ...(color ? [`38;2;${rgb(color)}`] : []),
    ...(back ? [`48;2;${rgb(back)}`] : []),
  ]

  return codes.length > 0 ? `\x1b[${codes.join(';')}m${text}${RESET}` : text
}

export const widthOf = (text: string) =>
  lettersOf(text).reduce((sum, { columns }) => sum + columns, 0)

/** A line of items; those from the first that does not fit are left out. */
function drawLine(items: Part[][], line: number, room: number, colors: ColorPair | undefined, isColorless: boolean): string {
  let drawn = ''
  let used = 0
  for (const [place, parts] of items.entries()) {
    const painted = paint(isColorless ? undefined : colors, line, place)
    const words = parts.map(({ label, value, tone }) => ({
      label: label ? `${label} ` : '',
      value: clean(value),
      color: toneColor(tone, painted, TONES) ?? painted?.text,
    }))
    const plain = words.map(({ label, value }) => label + value).join(' ')
    const lead = painted || place === 0 ? '' : SEPARATOR
    used += widthOf(lead + plain) + (painted ? 2 : 0)
    if (used > room) break

    const pad = painted ? style(' ', painted.text, painted.back) : ''
    const body = words.map(({ label, value, color }) =>
      isColorless
        ? label + value
        : style(label, painted?.text, painted?.back) + style(value, color, painted?.back, true),
    )
    drawn += lead + pad + body.join(painted ? pad : ' ') + pad
  }

  return drawn
}

const drawRow = (cells: Cell[]) =>
  cells.map(({ glyph, color, back }) => style(glyph, color, back)).join('')

function timeAt(light: Light, pose: number): number {
  const poses = POSES[light]
  if (poses) return poses[pose % poses.length]!

  return pose * (light === 'train' || light === 'scanner' ? LONG_STEP : STEP)
}

/** What stands beside the rows; the scanner stands in the last one alone. */
function drawFigure({ light, sign, colors }: Config, moment: Moment, rows: number, isColorless: boolean): Cell[][] {
  const scene = SCENES[light]
  if (scene) return (isColorless ? drawShades : drawCells)(scene, rows, moment)
  // The words stay in the middle: passing by, they could stop cut off.
  if (light === 'sign') {
    return drawSign(sign ?? SAMPLE_SIGN, isColorless ? undefined : colors, 0, 0, rows)
  }
  const lamps = glow(moment.time, moment.heat > 0 ? GLOW : 0).map((level): Cell => ({
    glyph: shade(level),
    color: isColorless ? undefined : color(Math.max(0.3, level), moment.tint),
  }))

  const row = [{ glyph: '[' }, ...lamps, { glyph: ']' }]

  return Array.from({ length: rows }, (_, at) => (at === rows - 1 ? row : []))
}

const cellsWidth = (cells: Cell[]) => cells.reduce((sum, { glyph }) => sum + widthOf(glyph), 0)

/** What a status line is drawn from, besides the settings. */
export type View = {
  facts: Facts
  /** Tokens a second; undefined at rest. */
  rate: number | undefined
  /** Whether the figure moves, rather than rests. */
  isAwake: boolean
  /** How many poses the figure has taken. */
  pose: number
  tint?: Tint
  total: number
  costUsd?: number
  columns: number
  /** All the rows there are; the last holds the figures, and the lines without one. */
  rows: number
}

/** The figure with the session beside it, as rows of text for the terminal. */
export function render(view: View, config: Config, isColorless: boolean): string[] {
  const { facts, rate, isAwake, pose, tint, total, costUsd, columns, rows } = view
  const moment = {
    time: timeAt(config.light, pose),
    // No run follows the last of a turn, so the figure rests at once.
    heat: isAwake ? heatFor(rate ?? 0) : 0,
    tint,
    left: limitLeft(facts),
    used: contextUsed(facts),
  }
  const figures = drawFigures(rate, total, costUsd)
  const lines = [
    ...placeLines(
      Array.from({ length: rows - 1 }, (_, at) => config.lines[at] ?? []),
      facts,
    ),
    [
      drawState(facts),
      ...figures.map((figure, at): Part[] => [
        { label: figure.label, value: figureValue(figure).padStart(at === 0 ? RATE_COLUMNS : 0) },
      ]),
      ...placeLines(config.lines.slice(rows - 1), facts).flat(),
    ],
  ]
  const drawn = drawFigure(config, moment, rows, isColorless)
  const hasFigure = columns - 1 - Math.max(...drawn.map(cellsWidth)) >= MIN_ITEM_COLUMNS

  return lines.flatMap((items, at) => {
    const row = hasFigure && drawn[at]!.length > 0 ? drawn[at]! : undefined
    // An empty line has a row only where the figure needs it.
    if (!row && items.length === 0) return []
    const room = columns - (row ? cellsWidth(row) + 1 : 0)

    // Opens with a code, so that a row's leading spaces are not trimmed away.
    return `${RESET}${row ? `${drawRow(row)} ` : ''}${drawLine(items, at, room, config.colors, isColorless)}`
  })
}
