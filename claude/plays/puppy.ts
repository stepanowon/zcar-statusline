import { BALL, GRASS, PAINTS as COAT, TUFT } from '../../shared/puppy'
import { HULL } from '../../shared/rocket'
import { hash } from '../../shared/scene'
import { ride, turnOf } from '../ride'
import { BALL_SIZE, type Draw, type Play, ROUND } from './kit'

const PUPPY = [
  '           OOOOO   ',
  '          DOOOOOO  ',
  '          DDOOKOO  ',
  '          DDOOOOOON',
  '   OOOOOOODDWWWWWW ',
  '  OOOOOOOOCCWWWWW  ',
  '  OOOOOOOOOOOWP    ',
  '  OWWWWWWWWOO      ',
]
const PUPPY_RUNS = [
  [' OO OO    OO OO    ', 'WW WW      WW WW   '],
  ['   OO OO OO OO     ', '    WW WW WW WW    '],
]
/** Its tail, up and to the back, by the dots it takes from its left and from its feet. */
const TAILS = [
  [[1, 5], [0, 6], [0, 7]],
  [[1, 5], [1, 6], [2, 7]],
] as const

/** The puppy runs over the grass after a ball that bounces ever ahead of it. */
const chase: Draw = (stage, time) => {
  const width = 30
  const { x, isBack, gone } = ride(stage.columns, time * 18, width)
  const step = turnOf(gone / 4, 2)
  const left = isBack ? x + 11 : x
  // On the grass, where there is room above it.
  const low = Math.min(1 + step, stage.height - 10)
  stage.line(0, column => (hash(column, 7) > 0.7 ? TUFT : GRASS))
  stage.sprite([...PUPPY, ...PUPPY_RUNS[step]!], left, low, COAT, isBack)
  for (const [over, up] of TAILS[turnOf(time * 6, 2)]!) stage.put(isBack ? left + 18 - over : left + over, low + up, COAT.O)
  const bounce = 1 + Math.round(Math.abs(Math.sin(time * 3.1)) * (stage.height - BALL_SIZE - 1))
  stage.sprite(ROUND[turnOf(gone / 3, 2)]!, isBack ? x : x + 26, bounce, { O: BALL, X: HULL }, isBack)
}

export const PUPPY_PLAY: Play = {
  draw: chase,
  holes: [COAT.K, COAT.D, COAT.C, HULL, GRASS],
}
