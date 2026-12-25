import type { ClientModule } from 'claude-code'

import { type StageProps, drawStage } from './stage'

/**
 * The time from one drawing to the next: seven a second, as most of the CPU the
 * effect takes goes into the engine's redraws. Nearly all of the fire changes
 * each time, which costs the most, so it is drawn five times a second.
 */
const frameMsOf = (light: string) => Math.round(1000 / (light === 'fire' ? 5 : 7))

/** The timer that moves the figure: whose it is, and how often it runs. */
type Owner = { copy: object; frameMs: number }

/** One object for as long as the stage is shown, for its timer to find. */
type Show = { light: string; time: number; isResting: boolean; owner?: Owner }

/** This copy of the module: after a reload, a new copy starts a timer of its own. */
const OWNER = {}

/** The light's figures at play, drawn apart from the hooks so that they move on their own. */
const StageView: ClientModule<StageProps, { show: Show }> = (props, surface) => {
  const { Box, Text } = surface.elements
  const { columns, rows } = surface
  const { light } = props
  const show = surface.state?.show ?? { light, time: 0, isResting: false }

  const frameMs = frameMsOf(light)
  if (show.owner?.copy !== OWNER || show.owner.frameMs !== frameMs) {
    const owner = { copy: OWNER, frameMs }
    show.owner = owner
    surface.setState({ show })
    const stop = surface.every(frameMs, () => {
      // Another timer has taken over, of a new copy or for a figure drawn at
      // another rate, and this one would run on beside it.
      if (show.owner !== owner) return stop()
      if (show.isResting) return
      show.time += frameMs / 1000
      surface.setState({ show })
    })
  }
  if (show.light !== light) {
    show.light = light
    // The new figure makes its entrance.
    show.time = 0
  }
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
