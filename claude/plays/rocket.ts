import { HULL, PORTHOLE, RED, SHADED_HULL } from '../../shared/rocket'
import { clamp, flameColor, noise } from '../../shared/scene'
import { ride } from '../ride'
import { type Draw, type Paints, type Play, twinkle } from './kit'

const ROCKET = [
  'RRR              ',
  ' RRR             ',
  ' HHHHHHHHHHHRR   ',
  ' HHHPPHHPPHHRRRR ',
  ' SSSPPSSPPSSRRRRR',
  ' SSSSSSSSSSSRR   ',
  ' RRR             ',
  'RRR              ',
]
const ROCKET_PAINTS: Paints = { R: RED, H: HULL, S: SHADED_HULL, P: PORTHOLE }

/** The rocket weaves among the stars on its flame. */
const fly: Draw = (stage, time) => {
  const { x, isBack, gone, behind } = ride(stage.columns, time * 24, 17)
  const up = Math.round(((stage.height - ROCKET.length) / 2) * (1 + Math.sin(gone / 11)))
  stage.sprite(ROCKET, x, up, ROCKET_PAINTS, isBack)
  ;[0.35, 1, 1, 0.35].forEach((share, i) => {
    const long = share * (10 + 5 * noise(time * 9, i))
    for (let far = 0; far < long; far++) stage.put(behind(far), up + 2 + i, flameColor(clamp(1.1 - far / long)))
  })
  twinkle(stage, time, 1)
}

export const ROCKET_PLAY: Play = {
  draw: fly,
  holes: [PORTHOLE],
}
