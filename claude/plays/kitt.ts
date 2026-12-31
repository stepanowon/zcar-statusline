import { PAINTS as BODY } from '../../shared/kitt'
import { ramp } from '../../shared/rgb'
import { HULL, RED } from '../../shared/rocket'
import { LAMP, glow } from '../../shared/scanner'
import { flameColor, hash } from '../../shared/scene'
import { SMOKE } from '../../shared/train'
import { ride, turnOf } from '../ride'
import type { Draw, Play } from './kit'

const CAR = [
  '          HHHHHHHHHHH         ',
  '        HGGGGGHGGGGGGH        ',
  '      HHGGGGGGHGGGGGGGHH      ',
  ' HHHHHHHHHHHHHHHHHHHHHHHHHHH  ',
  'HHHHHHHHHHHHHHHHHHHHHHHHHHHHH ',
  'RRBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
  'BBBTTTTBBBBBBBBBBBBBTTTTBBBFFB',
  ' DDTXOTDDDDDDDDDDDDDTXOTDDDDD ',
  '   TTTT             TTTT      ',
]
const NOSE_LAMPS = 6

/** The car races by, and leaps in the middle of the stage. */
const drive: Draw = (stage, time) => {
  const width = 30
  const { x, isBack, gone, behind, ahead } = ride(stage.columns, time * 26, width)
  const leap = (gone - width / 2 - stage.columns / 2) / 18
  const up = Math.abs(leap) < 1 ? Math.round((stage.height - CAR.length) * (1 - leap * leap)) : 0
  const isTurned = turnOf(gone / 2, 2) === 1
  const hubs = { X: isTurned ? HULL : BODY.B!, O: isTurned ? BODY.B! : HULL }
  stage.sprite(CAR, x, up, { ...BODY, R: RED, ...hubs }, isBack)
  // The scanner in its nose goes to and fro.
  glow(time * 14, 14, NOSE_LAMPS).forEach((level, i) => {
    // Without color it is a gap that goes to and fro.
    const lamp = stage.isColorless && level > 0.6 ? BODY.G : ramp(LAMP, level)
    stage.put(ahead(-1 - i), up + 3, lamp)
  })
  for (let i = 0; i < 10; i++) {
    if (up > 0) {
      for (const high of i < 5 ? [2, 3] : [2]) stage.put(behind(1 + i), up + high, flameColor(0.95 - 0.08 * i))
    } else if (hash(Math.floor(gone / 2), i) > 0.5) stage.put(behind(1 + i * 2), hash(i, Math.floor(gone / 2)) * 3, SMOKE)
  }
}

export const KITT_PLAY: Play = {
  draw: drive,
  holes: [BODY.G, BODY.D, HULL],
}
