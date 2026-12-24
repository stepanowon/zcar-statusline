import type { ClientModule } from 'claude-code'

import { type ViewProps, drawStage } from './stage'

const FRAME_MS = 100
/** A time of play, in seconds, at which every figure is out on the stage. */
const STILL_TIME = 2

/** One object for as long as the stage is shown, for its timer to find. */
type Show = { light: string; time: number; isResting: boolean; owner?: object }

/** This copy of the module: after a reload, a new copy starts a timer of its own. */
const OWNER = {}

/** The light's figures at play, drawn apart from the hooks so that they move on their own. */
const StageView: ClientModule<ViewProps, { show: Show }> = (props, surface) => {
  const { Box, Text } = surface.elements
  const { columns, rows } = surface
  const { light, isPlaying } = props
  // A figure makes its entrance, but at rest it stands there already.
  const start = isPlaying ? 0 : STILL_TIME
  const show = surface.state?.show ?? { light, time: start, isResting: false }

  if (show.owner !== OWNER) {
    show.owner = OWNER
    surface.setState({ show })
    const stop = surface.every(FRAME_MS, () => {
      // A new copy has taken over, and this timer would run on beside its own.
      if (show.owner !== OWNER) return stop()
      if (show.isResting) return
      show.time += FRAME_MS / 1000
      surface.setState({ show })
    })
  }
  if (show.light !== light) {
    show.light = light
    show.time = start
  }
  // No work is done, nobody is looking, or they asked for less motion: it stands still.
  show.isResting =
    !isPlaying || !surface.isWindowFocused || surface.isMotionReduced || columns === 0
  if (columns === 0 || rows === 0) return <Box />

  // Still, it shows them on the stage, not before their entrance.
  const time = surface.isMotionReduced ? STILL_TIME : show.time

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
