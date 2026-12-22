import type { Elements, RenderChildren } from 'claude-code'

import type { Cell } from '../shared/scene'
import { type ColorPair, type Paint, paint } from '../shared/colors'
import {
  ALERT_COLOR,
  type Figure,
  RATE_COLUMNS,
  SEPARATOR,
  figureValue,
  toneColor,
} from '../shared/display'
import type { Part } from '../shared/items'
import { color, halo, shade } from '../shared/scanner'
import type { Tint } from '../shared/tint'
import { THEME_TONES } from './theme'

export type StatusLine = {
  lit: number[]
  /** The lamps' colors, if a signal gives them its own. */
  tint: Tint
  /** The scene's rows, drawn in place of the scanner; shades if colorless. */
  fire: Cell[][] | undefined
  /** The sign's rows, in the scanner's place as well. */
  sign: Cell[][] | undefined
  /** NO_COLOR: the lamps are told apart by shape alone. */
  isColorless: boolean
  colors: ColorPair | undefined
  lines: Part[][][]
  /** The session's state, before the figures. */
  state: Part[]
  figures: Figure[]
  /** The items that go on after the figures. */
  after: Part[][]
  /** The person's own status line, if it is shown, and other mods' rows. */
  own: RenderChildren
  /** Whether a row is left for the figures; else they go beside `own`. */
  isStacked: boolean
}

/** The status line for the terminal. */
export function drawStatusLine(
  { Box, Text }: Pick<Elements['terminal'], 'Box' | 'Text'>,
  { lit, tint, fire: scene, sign, isColorless, colors, lines, state, figures, after, own, isStacked }: StatusLine,
) {
  const fire = scene ?? sign
  const pair = isColorless ? undefined : colors
  const isPlain = pair === undefined
  const behind = halo(lit, tint)
  const lamps = isColorless ? (
    <Text>[{lit.map(shade).join('')}]</Text>
  ) : (
    // Half blocks: a slim light strip, its glow on the housing above it.
    <Text>
      <Text dimColor>[</Text>
      {lit.map((level, i) => (
        <Text color={color(level, tint)} backgroundColor={behind[i]}>
          ▄
        </Text>
      ))}
      <Text dimColor>]</Text>
    </Text>
  )

  /** Sets an item apart: by its background, or else by a separator. */
  const frame = (
    painted: Paint | undefined,
    place: number,
    words: RenderChildren,
  ) =>
    // Backgrounds that meet need no separator.
    painted ? (
      <Text color={painted.text} backgroundColor={painted.back}>
        {' '}
        {words}{' '}
      </Text>
    ) : (
      <Text>
        {place > 0 && <Text dimColor>{SEPARATOR}</Text>}
        {words}
      </Text>
    )

  const item = (parts: Part[], painted: Paint | undefined) =>
    parts.map(({ label, value, tone }, i) => (
      <Text>
        {i > 0 && ' '}
        {label && (
          <Text dimColor={!painted} color={painted?.text}>
            {label}{' '}
          </Text>
        )}
        {/* A tone warns, so it goes before the chosen colors. */}
        <Text
          bold={painted !== undefined}
          color={toneColor(tone, painted, THEME_TONES) ?? painted?.text}
        >
          {value}
        </Text>
      </Text>
    ))

  const speed = (figure: Figure, painted: Paint | undefined) => {
    const pad = ' '.repeat(
      Math.max(0, RATE_COLUMNS - figureValue(figure).length),
    )
    if (figure.isAtRest) {
      return <Text dimColor={isPlain}>{pad + figureValue(figure)}</Text>
    }

    return (
      <Text>
        <Text bold color={painted?.text ?? ALERT_COLOR}>
          {pad + figure.value}
        </Text>
        <Text dimColor={isPlain}>{figure.unit}</Text>
      </Text>
    )
  }
  const total = ({ label, mark, value, unit }: Figure) => (
    <Text>
      <Text dimColor={isPlain}>{label ? `${label} ` : mark}</Text>
      <Text bold={!isPlain}>{value}</Text>
      {unit && <Text dimColor={isPlain}>{unit}</Text>}
    </Text>
  )

  const stateColors = paint(pair, lines.length, 0)
  const scanner = (
    <Box flexShrink={0}>
      {/* The figures come first, so a narrow terminal cuts the items. */}
      <Text wrap={isStacked ? 'truncate-end' : undefined}>
        {!fire && lamps}
        {/* A background is padded already. */}
        {!fire && isPlain && ' '}
        {/* The state and the figures take their turn as the line below the items. */}
        {frame(stateColors, 0, item(state, stateColors))}
        {figures.map((figure, i) => {
          const painted = paint(pair, lines.length, i + 1)

          return frame(
            painted,
            i + 1,
            i === 0 ? speed(figure, painted) : total(figure),
          )
        })}
        {after.map((parts, i) => {
          const place = figures.length + 1 + i
          const painted = paint(pair, lines.length, place)

          return frame(painted, place, item(parts, painted))
        })}
      </Text>
    </Box>
  )

  const body = isStacked ? (
    <Box flexDirection="column">
      {own}
      {lines.map((line, at) => (
        <Text wrap="truncate-end">
          {/* Beside the fire an empty line keeps its row. */}
          {line.length === 0 && ' '}
          {line.map((parts, i) => {
            const painted = paint(pair, at, i)

            return frame(painted, i, item(parts, painted))
          })}
        </Text>
      ))}
      {scanner}
    </Box>
  ) : (
    <Box gap={1}>
      {scanner}
      {own}
    </Box>
  )
  if (!fire) return body

  return (
    <Box gap={1} alignItems="flex-end">
      <Box flexDirection="column" flexShrink={0}>
        {fire.map(row => (
          <Text>
            {row.map(({ glyph, color, back }) => (
              <Text color={color} backgroundColor={back}>
                {glyph}
              </Text>
            ))}
          </Text>
        ))}
      </Box>
      {body}
    </Box>
  )
}
