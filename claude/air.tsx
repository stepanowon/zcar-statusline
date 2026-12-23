import type { ClientModule } from 'claude-code'

import { type Air, type EffectProps, drawAir, emptyAir, fitAir, stepAir } from './effects'

const FRAME_MS = 110

/** One object for as long as the effect is shown, for its timer to find. */
type Flight = { air: Air; speed: number; isResting: boolean; owner?: object }

/** This copy of the module: after a reload, a new copy takes the timer over. */
const OWNER = {}

/** The effect of a light, drawn apart from the hooks so that it moves on its own. */
const AirEffect: ClientModule<EffectProps, { flight: Flight }> = (
  { light, cells, speed, isColorless },
  surface,
) => {
  const { Box, Text } = surface.elements
  const { columns, rows } = surface
  const flight = surface.state?.flight ?? { air: emptyAir(light), speed, isResting: false }

  if (flight.owner !== OWNER) {
    flight.owner = OWNER
    surface.setState({ flight })
    surface.every(FRAME_MS, () => {
      if (flight.isResting || flight.owner !== OWNER) return
      flight.air = stepAir(flight.air, flight.speed)
      surface.setState({ flight })
    })
  }
  flight.speed = speed
  // Nobody is looking, or they asked for less motion: it stands still.
  flight.isResting = !surface.isWindowFocused || surface.isMotionReduced || columns === 0
  if (columns === 0 || rows === 0) return <Box />

  if (flight.air.light !== light) flight.air = emptyAir(light)
  flight.air = fitAir(flight.air, columns, rows, cells)

  return (
    <Box flexDirection="column" width={columns} height={rows}>
      {drawAir(flight.air).map(runs => (
        <Text wrap="clip">
          {runs.map(({ text, color }) =>
            color === undefined || isColorless ? text : <Text color={color}>{text}</Text>,
          )}
        </Text>
      ))}
    </Box>
  )
}

export default AirEffect
