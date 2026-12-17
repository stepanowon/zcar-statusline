import type { Elements, RenderChildren } from 'claude-code'

import { type ColorPair, type Paint, paint } from '../shared/colors'
import type { drawItem } from '../shared/items'
import { color, halo } from '../shared/scanner'
import { formatTokens } from '../shared/usage'

type Parts = NonNullable<ReturnType<typeof drawItem>>

export type Band = {
  lit: number[]
  colors: ColorPair | undefined
  lines: Parts[][]
  /** Tokens a second, or undefined while idle. */
  rate: number | undefined
  total: number
  costUsd: number | undefined
}

/**
 * The status line for the desktop app and VS Code, which have no such row of
 * their own. Their font is proportional, so the lamps are boxes, not letters.
 */
export function drawBand(
  { Box, Text }: Pick<Elements['desktop'], 'Box' | 'Text'>,
  { lit, colors, lines, rate, total, costUsd }: Band,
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
  const scannerPaint = (place: number) => paint(colors, lines.length, place)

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
                    color={
                      painted && tone
                        ? painted.tones[tone]
                        : (painted?.text ?? tone)
                    }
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
        {frame(
          scannerPaint(0),
          rate === undefined ? 'idle' : `${formatTokens(rate)} tok/s`,
        )}
        {frame(scannerPaint(1), `total ${formatTokens(total)} tok`)}
        {costUsd !== undefined &&
          frame(scannerPaint(2), `~$${costUsd.toFixed(2)}`)}
      </Box>
    </Box>
  )
}
