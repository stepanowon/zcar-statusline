import { type Paint, type Tones, paint } from '../shared/colors'
import {
  ALERT_COLOR,
  type Figure,
  RATE_COLUMNS,
  SEPARATOR,
  drawFigures,
  drawLines,
  figureValue,
  placeLines,
  toneColor,
} from '../shared/display'
import { type Facts, type Part, contextUsed, drawState, limitLeft } from '../shared/items'
import { OWN_LINES, SCENES } from '../shared/layout'
import { color, shade } from '../shared/scanner'
import type { Burning } from '../shared/scene'
import { drawSign } from '../shared/sign'
import type { Tint } from '../shared/tint'
import { totalTokens } from '../shared/usage'
import type { Config } from './config'
import { drawFire, drawRows } from './fire'
import { type Node, countNodes, text } from './node'

/** Codex cuts a status line below its third row, however tall the window: seen up to 0.180.0. */
export const MAX_ROWS = 3
/** Codex refuses a larger tree. */
const MAX_NODES = 256
const TONES: Tones = { success: 'green', warning: 'yellow', error: 'red' }

/** Shown until the person writes a sign: how to. */
const SAMPLE_SIGN = ['Your words here', '"sign" in zcar.json']

/** One of the light's figures, as an item's part. */
const asPart = (figure: Figure, at: number): Part => ({
  label: figure.label,
  value: figureValue(figure).padStart(at === 0 ? RATE_COLUMNS : 0),
})

/** An item, or one of the light's figures. */
function block(parts: Part[], painted: Paint | undefined, place: number): Node {
  const words = parts.flatMap(({ label, value, tone }, i): Node[] => [
    ...(i > 0 ? [' '] : []),
    ...(label ? [`${label} `] : []),
    text(
      {
        weight: painted ? 'bold' : 'normal',
        color: toneColor(tone, painted, TONES),
      },
      value,
    ),
  ])
  if (!painted) {
    return text({ preserveWhitespace: true }, ...(place > 0 ? [SEPARATOR] : []), ...words)
  }

  return {
    type: 'row',
    props: { gap: 0, background: painted.back },
    children: [
      text({ color: painted.text, preserveWhitespace: true }, ' ', ...words, ' '),
    ],
  }
}

const line = (children: Node[], wrap = 'wrap'): Node => ({
  type: 'row',
  props: { gap: 0, rowGap: 0, wrap },
  children,
})

export function render(
  facts: Facts,
  {
    rate,
    lit,
    fire,
    isColorless,
    costUsd,
    tint,
  }: {
    rate?: number
    lit: number[]
    fire: Burning
    isColorless: boolean
    costUsd?: number
    /** The light's colors, while the context is full. */
    tint?: Tint
  },
  { lines, colors, light, sign = SAMPLE_SIGN, error }: Config,
): Node {
  const scene = SCENES[light]
  const isBeside = light !== 'scanner'
  // Beside a fire each line stands in its own row, and the figures in the last.
  const drawn = isBeside
    ? placeLines(
        Array.from({ length: MAX_ROWS }, (_, at) => lines[at] ?? []),
        facts,
      )
    : drawLines(lines.slice(0, OWN_LINES), facts)
  const rows = drawn.slice(0, MAX_ROWS - 1)
  // A line with no row of its own goes on after the figures, as the last does.
  const rest = [
    ...drawn.slice(MAX_ROWS - 1),
    ...placeLines(lines.slice(OWN_LINES), facts),
  ].flat()
  const figures = drawFigures(rate, totalTokens(facts.tokens), costUsd)
  const lamps = text(
    { preserveWhitespace: true },
    '[',
    // Told apart by shape too, for a terminal without color. Unlit lamps are
    // raised to a red that can be seen on black.
    ...lit.map(level => text({ color: color(Math.max(0.3, level), tint) }, shade(level))),
    // A background is padded already.
    colors ? ']' : '] ',
  )

  const body: Node = {
    type: 'col',
    props: { gap: 0 },
    children: [
      ...rows.slice(0, error ? 1 : undefined).map((row, at) =>
        row.length === 0
          ? text({ preserveWhitespace: true }, ' ')
          : line(
              row.map((parts, i) => block(parts, paint(colors, at, i), i)),
              // A second row of it would push the figures out of sight.
              isBeside ? 'nowrap' : undefined,
            ),
      ),
      // Takes the second line's row, as there is none below the figures.
      ...(error ? [text({ color: ALERT_COLOR, maxLines: 1 }, `zcar: ${error}`)] : []),
      line([
        ...(isBeside ? [] : [lamps]),
        ...[
          drawState(facts),
          ...figures.map((figure, i) => [asPart(figure, i)]),
          ...rest,
        ].map(
          (parts, i) => block(parts, paint(colors, rows.length, i), i),
        ),
      ]),
    ],
  }
  if (light === 'sign') {
    const board = drawSign(sign, colors, fire.burnt, fire.heat, MAX_ROWS)

    return { type: 'row', props: { gap: 1 }, children: [drawRows(board), body] }
  }
  if (!scene) return body

  // The row that holds both takes one node itself.
  const room = MAX_NODES - 1 - countNodes(body)

  return {
    type: 'row',
    props: { gap: 1 },
    children: [drawFire(scene, fire, MAX_ROWS, room, isColorless, tint, { left: limitLeft(facts), used: contextUsed(facts) }), body],
  }
}
