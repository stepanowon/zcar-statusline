import type { ClientModule } from 'claude-code'

import { type StageProps, drawStage } from './stage'

const FRAME_MS = 100

/** One object for as long as the stage is shown, for its timer to find. */
type Show = { light: string; time: number; pace: number; isResting: boolean; owner?: object }

/** This copy of the module: after a reload, a new copy takes the timer over. */
const OWNER = {}

/** The light's figures at play, drawn apart from the hooks so that they move on their own. */
const StageView: ClientModule<StageProps, { show: Show }> = (props, surface) => {
  const { Box, Text } = surface.elements
  const { columns, rows } = surface
  const { light, pace } = props
  const show = surface.state?.show ?? { light, time: 0, pace, isResting: false }

  if (show.owner !== OWNER) {
    show.owner = OWNER
    surface.setState({ show })
    surface.every(FRAME_MS, () => {
      if (show.isResting || show.owner !== OWNER) return
      show.time += (show.pace * FRAME_MS) / 1000
      surface.setState({ show })
    })
  }
  if (show.light !== light) {
    show.light = light
    // The new figure makes its entrance.
    show.time = 0
  }
  show.pace = pace
  // Nobody is looking, or they asked for less motion: it stands still.
  show.isResting = !surface.isWindowFocused || surface.isMotionReduced || columns === 0
  if (columns === 0 || rows === 0) return <Box />

  // Still, it shows them on the stage, not before their entrance.
  const time = surface.isMotionReduced ? 2 : show.time

  return (
    <Box flexDirection="column" width={columns} height={rows}>
      {drawStage(props, time, columns, rows).map(runs => (
        <Text wrap="clip">
          {runs.map(({ text, color, back }) =>
            color === undefined ? text : (
              <Text color={color} backgroundColor={back}>
                {text}
              </Text>
            ),
          )}
        </Text>
      ))}
    </Box>
  )
}

export default StageView
