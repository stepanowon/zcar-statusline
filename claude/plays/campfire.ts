import { CAMPFIRE } from '../../shared/campfire'
import { clamp, flameColor } from '../../shared/scene'
import type { Draw, Play } from './kit'

/** The columns from one pile of logs to the next. */
const PILES = 25

/** A fire runs to and fro along piles of logs: they blaze up, and die down to their embers. */
const blaze: Draw = (stage, time) => {
  const { columns, height } = stage
  const piles = Math.max(1, Math.floor(columns / PILES))
  const size = Math.min(1.5, height / 9)
  const place = (piles - 1) * (0.5 + 0.5 * Math.sin(time * 0.8))
  const unit = CAMPFIRE.width / CAMPFIRE.columns / size
  for (let i = 0; i < piles; i++) {
    const heat = 0.12 + 0.88 * clamp(1.25 - Math.abs(place - i))
    // Each burns in its own way.
    const moment = { time: time + i * 7, heat }
    const fire = CAMPFIRE.at(moment)
    const middle = Math.floor((columns * (i + 0.5)) / piles)
    for (let over = -PILES >> 1; over <= PILES >> 1; over++) {
      for (let up = 0; up < height; up++) stage.put(middle + over, up, fire(over * unit, (up + 0.5) / size))
    }
    for (const { x, y, light } of CAMPFIRE.sparks!(moment)) {
      stage.speck(middle + x / unit, y * size, flameColor(0.25 + 0.6 * light))
    }
  }
}

export const CAMPFIRE_PLAY: Play = {
  draw: blaze,
  holes: [],
}
