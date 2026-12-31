import { PAINTS as BODY } from '../../shared/kitt'
import { ramp } from '../../shared/rgb'
import { LAMP, glow } from '../../shared/scanner'
import { turnOf } from '../ride'
import type { Draw, Play } from './kit'

/** The columns of a lamp, with the gap after it. */
const LAMP_COLUMNS = 4

/** The scanner's light sweeps the whole stage in its housing, its glow behind it. */
const sweep: Draw = (stage, time) => {
  const { columns, height } = stage
  const low = Math.floor((height - 8) / 2)
  const lamps = Math.max(2, Math.floor((columns - 3) / LAMP_COLUMNS))
  const left = Math.floor((columns - lamps * LAMP_COLUMNS + 1) / 2)
  const lit = glow(time * 14, 14, lamps)
  for (let up = 0; up < 8; up++) {
    const isEdge = up === 0 || up === 7
    stage.line(low + up, column => {
      if (isEdge) return column === 0 || column === columns - 1 ? undefined : BODY.H
      if (column === 0 || column === columns - 1) return BODY.H
      const [lamp, over] = [Math.floor((column - left) / LAMP_COLUMNS), turnOf(column - left, LAMP_COLUMNS)]
      const level = lit[lamp] ?? 0
      // Without color a lamp is as tall as it is bright.
      if (stage.isColorless) {
        return over < LAMP_COLUMNS - 1 && up <= Math.round(level * 6) ? ramp(LAMP, level) : undefined
      }
      // The housing around the lamps catches some of their light.
      if (up === 1 || up === 6 || over === LAMP_COLUMNS - 1 || lit[lamp] === undefined) return ramp(LAMP, level * 0.3)

      return ramp(LAMP, level)
    })
  }
}

export const SCANNER_PLAY: Play = {
  draw: sweep,
  holes: [],
}
