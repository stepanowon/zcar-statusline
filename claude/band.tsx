import type { Elements, RenderChildren } from 'claude-code'

import { type ColorPair, type Paint, paint } from '../shared/colors'
import { type Figure, figureValue, toneColor } from '../shared/display'
import type { Part } from '../shared/items'
import { color, halo } from '../shared/scanner'
import type { Cell, Emoji } from '../shared/scene'
import type { Tint } from '../shared/tint'
import { THEME_TONES } from './theme'

export type Band = {
  surface: 'desktop' | 'vscode'
  lit: number[]
  /** The lamps' colors, if a signal gives them its own. */
  tint: Tint
  /** The scene's dots, two rows to a line, in place of the scanner, and what lies over them. */
  fire: { dots: (string | undefined)[][]; emoji: Emoji[] } | undefined
  /** The sign's rows, in the scanner's place as well. */
  sign: Cell[][] | undefined
  colors: ColorPair | undefined
  lines: Part[][][]
  /** The session's state, before the figures. */
  state: Part[]
  figures: Figure[]
  /** The items that go on after the figures. */
  after: Part[][]
}

/** Wider than any dot in whatever font the surface has; the dot cuts it off. */
const FILL = ' '.repeat(8)

/**
 * The status line for the desktop app and VS Code, which have no such row of
 * their own. Their font is proportional, so the lamps are boxes, not letters.
 */
export function drawBand(
  { Box, Text }: Pick<Elements['desktop'], 'Box' | 'Text'>,
  { surface, lit, tint, fire, sign, colors, lines, state, figures, after }: Band,
) {
  // VS Code rounds the corners of every Box with a background, which turns a
  // dot this small into an oval. It leaves a Text's square, so that is painted.
  const dot = (height: number, back: string | undefined) =>
    surface === 'vscode' && back !== undefined ? (
      <Box width={1} height={height} flexShrink={0} overflow="hidden">
        <Text wrap="clip" backgroundColor={back}>
          {FILL}
        </Text>
      </Box>
    ) : (
      <Box width={1} height={height} flexShrink={0} backgroundColor={back} />
    )

  const isBeside = fire !== undefined || sign !== undefined
  const behind = halo(lit, tint)
  const lamps = (
    <Box flexShrink={0}>
      {lit.map((level, i) => (
        <Box flexDirection="column" flexShrink={0}>
          {dot(0.4, behind[i])}
          {dot(0.4, color(level, tint))}
        </Box>
      ))}
    </Box>
  )

  const frame = (painted: Paint | undefined, words: RenderChildren) => (
    <Box paddingX={1} flexShrink={0} backgroundColor={painted?.back}>
      <Text
        tabular
        wrap="truncate-end"
        color={painted?.text}
        dimColor={painted === undefined}
      >
        {words}
      </Text>
    </Box>
  )

  const item = (parts: Part[], painted: Paint | undefined) =>
    frame(
      painted,
      parts.map(({ label, value, tone }, i) => (
        <Text>
          {i > 0 && ' '}
          {label && `${label} `}
          <Text
            bold={painted !== undefined}
            color={toneColor(tone, painted, THEME_TONES) ?? painted?.text}
          >
            {value}
          </Text>
        </Text>
      )),
    )

  const body = (
    <Box flexDirection="column">
      {lines.map((line, at) => (
        <Box flexWrap="wrap" minHeight={isBeside ? 1 : undefined}>
          {line.map((parts, place) => item(parts, paint(colors, at, place)))}
        </Box>
      ))}
      <Box flexWrap="wrap" alignItems="center">
        {!isBeside && lamps}
        {/* The state and the figures take their turn as the line below the items. */}
        {item(state, paint(colors, lines.length, 0))}
        {figures.map((figure, i) =>
          frame(
            paint(colors, lines.length, i + 1),
            `${figure.label ? `${figure.label} ` : ''}${figureValue(figure)}`,
          ),
        )}
        {after.map((parts, i) =>
          item(parts, paint(colors, lines.length, figures.length + 1 + i)),
        )}
      </Box>
    </Box>
  )
  if (!isBeside) return body

  // VS Code wraps a row unless told not to, which put the items below the fire.
  // The outer Box still wraps: by that it knows to leave room for its close button.
  return (
    <Box>
      <Box flexWrap="nowrap" gap={1} alignItems="flex-end">
        <Box flexDirection="column" flexShrink={0}>
          {fire?.dots.map(row => (
            <Box>{row.map(back => dot(0.5, back))}</Box>
          ))}
          {fire?.emoji.map(({ glyph, column, row }) => (
            <Box position="absolute" top={row} left={column} width={2} height={1} overflow="hidden">
              <Text wrap="clip">{glyph}</Text>
            </Box>
          ))}
          {sign?.map(row => (
            <Box height={1} flexShrink={0} overflow="hidden">
              {row.map(({ glyph, color, back }) =>
                // Empty board is as wide as its columns in any font.
                glyph.trim() === '' && !back ? (
                  <Box width={glyph.length} height={1} flexShrink={0} />
                ) : (
                  <Box flexShrink={0} backgroundColor={back}>
                    <Text wrap="clip" color={color}>
                      {glyph}
                    </Text>
                  </Box>
                ),
              )}
            </Box>
          ))}
        </Box>
        {body}
      </Box>
    </Box>
  )
}
