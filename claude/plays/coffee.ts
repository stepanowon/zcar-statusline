import { COFFEE, COFFEE_MUG } from '../../shared/coffee'
import { SHADED_HULL } from '../../shared/rocket'
import { burstAt, inBursts, ride } from '../ride'
import { type Draw, HEAT, type Play } from './kit'

/** The dots from the ground up to the coffee's brim. */
const BRIM = 5

/** The coffee is slid along the bar: it stops, steams, and is slid on. */
const serve: Draw = (stage, time) => {
  const beat = 1.3
  const speed = burstAt(time, beat)
  const { columns } = COFFEE_MUG
  const { x, isBack, behind } = ride(stage.columns, inBursts(time, beat) * 15, columns)
  const mug = COFFEE_MUG.at({ time, heat: HEAT })
  for (let up = 0; up < stage.height; up++) {
    // The steam trails behind.
    const drift = Math.round(speed * Math.max(0, up - BRIM) * (isBack ? 1 : -1))
    for (let column = 0; column < columns; column++) {
      stage.put(x + column + drift, up, mug(column + 0.5 - columns / 2, up + 0.5))
    }
  }
  if (speed > 0.5) {
    for (let far = 1; far < 13; far++) if (far % 4 !== 0) stage.put(behind(far), 1 + 2 * (far >> 2), SHADED_HULL)
  }
}

export const COFFEE_PLAY: Play = {
  draw: serve,
  holes: [COFFEE],
}
