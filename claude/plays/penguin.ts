import { ICE, PAINTS as TUXEDO, WHOLE as PENGUIN } from '../../shared/penguin'
import type { Rgb } from '../../shared/rgb'
import { hash } from '../../shared/scene'
import { ride, turnOf } from '../ride'
import type { Draw, Play } from './kit'

const SLIDING = [
  '            BBBBB  ',
  '     BBBBBBBBBWWBB ',
  '  BBBBBBBBBBBBWKWB ',
  ' BBBBBBBBBBBBBWWWOO',
  'OBBWWWWWWWWBBWPWW  ',
  'OO WWWWWWWWWWWWW   ',
]
const SNOW: Rgb = [0xd4, 0xe4, 0xf8]

/** The penguin waddles in over the ice, throws itself on its belly and slides away. */
const slide: Draw = (stage, time) => {
  const width = 19
  const middle = Math.floor(stage.columns * 0.3) + width
  const boost = 2.5
  const { x, isBack, gone, behind } = ride(stage.columns, time * 11, width, {
    path: along => (along < middle ? along : middle + (along - middle) * boost),
    length: middle + (stage.columns + width - middle) / boost,
  })
  stage.line(0, () => ICE)
  if (gone >= middle) {
    stage.sprite(SLIDING, x, 1, TUXEDO, isBack)
    for (let i = 0; i < 8; i++) {
      stage.put(behind(1 + i * 2), 1 + hash(Math.floor(gone), i) * (6 - i / 2), i % 2 ? ICE : SNOW)
    }
  } else {
    // It leans from one foot to the other, and lifts the wing on that side.
    const lean = turnOf(gone / 2, 2) === 0 ? -1 : 1
    const center = x + 9
    stage.sprite(PENGUIN, center - 3, 2, TUXEDO)
    for (const side of [-1, 1]) {
      stage.put(center + 4 * side, lean === side ? 4 : 3, TUXEDO.B)
      if (lean === side) for (const far of [1, 2]) stage.put(center + far * side, 1, TUXEDO.O)
    }
  }
  for (let i = 0; i < stage.columns / 9; i++) {
    const fall = time * (0.25 + 0.05 * (i % 4)) + hash(i, 8)
    stage.speck(hash(Math.floor(fall), i + 60) * stage.columns, 1 + (1 - (fall % 1)) * (stage.height - 1), SNOW)
  }
}

export const PENGUIN_PLAY: Play = {
  draw: slide,
  // Its eyes are seen on its white face.
  holes: [TUXEDO.W],
}
