import { CANDLE } from '../../shared/candle'
import { type Draw, HEAT, type Play } from './kit'

/** Where the wax of a candle ends in its own picture. */
const WAX = 3

/** One flame hops along a row of candles: it lights them, and on its way back puts them out. */
const kindle: Draw = (stage, time) => {
  const { columns, height } = stage
  const spacing = 13
  const candles = Math.max(2, Math.floor(columns / spacing))
  const margin = Math.floor((columns - (candles - 1) * spacing) / 2)
  const hops = candles - 1
  const along = (time * 1.7) % (2 * hops)
  const place = along >= hops ? 2 * hops - along : along
  // As large as leaves room for the flame to hop over it.
  const size = Math.min(1.6, height / 8.5)
  const wide = Math.ceil(3 * size)
  for (let i = 0; i < candles; i++) {
    const candle = CANDLE.at({ time: time + i * 5, heat: i <= place - 0.5 ? HEAT : 0 })
    for (let over = -wide; over <= wide; over++) {
      for (let up = 0; up < height; up++) stage.put(margin + i * spacing + over, up, candle(over / size, (up + 0.5) / size))
    }
  }
  const foot = Math.ceil(WAX * size)
  const lift = Math.round(Math.max(2, height - foot - 5) * Math.sin((place % 1) * Math.PI))
  const flame = CANDLE.at({ time, heat: HEAT })
  for (let over = -wide; over <= wide; over++) {
    for (let up = foot; up < height; up++) {
      stage.put(margin + place * spacing + over, up + lift, flame(over / size, (up + 0.5) / size))
    }
  }
}

export const CANDLE_PLAY: Play = {
  draw: kindle,
  holes: [],
}
