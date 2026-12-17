import type { Elements, RenderChildren } from 'claude-code'

import { type ColorPair, type Paint, paint } from '../shared/colors'
import { type Figure, figureValue, toneColor } from '../shared/display'
import type { Part } from '../shared/items'
import { color, halo } from '../shared/scanner'
import { THEME_TONES } from './theme'

export type Band = {
  lit: number[]
  colors: ColorPair | undefined
  lines: Part[][][]
  figures: Figure[]
}

/**
 * The status line for the desktop app and VS Code, which have no such row of
 * their own. Their font is proportional, so the lamps are boxes, not letters.
 */
export function drawBand(
  { Box, Text }: Pick<Elements['desktop'], 'Box' | 'Text'>,
  { lit, colors, lines, figures }: Band,
) {
  const behind = halo(lit)
  const lamps = (
    <Box flexShrink={0}>
      {lit.map((level, i) => (
        <Box
          width={1}
          height={0.8}
          flexShrink={0}
          flexDirection="column"
          justifyContent="flex-end"
          backgroundColor={behind[i]}
        >
          <Box height={0.4} backgroundColor={color(level)} />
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

  return (
    <Box flexDirection="column">
      {lines.map((line, at) => (
        <Box flexWrap="wrap">
          {line.map((parts, place) => {
            const painted = paint(colors, at, place)

            return frame(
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
          })}
        </Box>
      ))}
      <Box flexWrap="wrap" alignItems="center">
        {lamps}
        {figures.map((figure, i) =>
          frame(
            // The figures take their turn as the line below the items.
            paint(colors, lines.length, i),
            `${figure.label ? `${figure.label} ` : ''}${figureValue(figure)}`,
          ),
        )}
      </Box>
    </Box>
  )
}
