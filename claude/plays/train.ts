import { DARK_WHEEL, PAINTS as LIVERY, RAIL, SLEEPER, SMOKE, WHEEL } from '../../shared/train'
import { ride, turnOf } from '../ride'
import type { Draw, Play } from './kit'

const COACH = [
  'KKKKKKKKKKKKKKK ',
  'RRRRRRRRRRRRRRR ',
  'RGGGRRGGGRRGGGR ',
  'RGGGRRGGGRRGGGR ',
  'RRRRRRRRRRRRRRR ',
  'RRRRRRRRRRRRRRRK',
  ' XOX       XOX  ',
  ' OXO       OXO  ',
]
const ENGINE = [
  'KKKKKKKK    KKK    ',
  ' RRRRRR  Y   K     ',
  ' RGGGGR YYY  K     ',
  ' RGGGGRRRRRRRRRRR  ',
  ' RRRRRRRRRRRRRRRRR ',
  'KRRRRRRRRRRRRRRRRRL',
  '  XOX XOX XOX XOX K',
  '  OXO OXO OXO OXO K',
]
const TRAIN = ENGINE.map((row, at) => COACH[at]!.repeat(2) + row)
/** The columns from its lamp back to the chimney. */
const CHIMNEY = 5

/** The train passes on its track, under its smoke. */
const haul: Draw = (stage, time) => {
  const width = TRAIN[0]!.length
  const { x, isBack, gone, ahead } = ride(stage.columns, time * 18, width)
  stage.line(0, column => (column % 4 === 0 ? SLEEPER : RAIL))
  const isTurned = turnOf(gone / 2, 2) === 1
  const wheels = { X: isTurned ? WHEEL : DARK_WHEEL, O: isTurned ? DARK_WHEEL : WHEEL }
  // The puffs stay where they left the chimney, rise and thin out.
  const steps = isBack ? Math.ceil(gone) : Math.floor(gone)
  for (let i = 0; i < 7; i++) {
    const far = i * 6 + (steps % 6)
    const up = 9 + Math.min(4, far / 7)
    const size = far < 6 ? 2 : far < 28 ? 3 : 1
    for (let over = 0; over < size; over++) {
      stage.put(ahead(-CHIMNEY - far - over), up, SMOKE)
      if (over > 0) stage.put(ahead(-CHIMNEY - far - over), up + 1, SMOKE)
    }
  }
  stage.sprite(TRAIN, x, 1, { ...LIVERY, ...wheels }, isBack)
}

export const TRAIN_PLAY: Play = {
  draw: haul,
  holes: [LIVERY.G, RAIL],
}
