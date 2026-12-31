import { PAINTS as FUR } from '../../shared/cat'
import { burstAt, inBursts, ride, turnOf } from '../ride'
import { type Draw, type Paints, type Play, ROUND } from './kit'

/** The cat of the status line, on its feet; its legs go below. */
const CAT = [
  '            O     O',
  ' O          OO   OO',
  'O           OOODOOO',
  'D           OKOOOKO',
  'O OODOODOOOOOWWPWWO',
  'DOOODOODOOOOOWWWWW ',
  ' OOOOOOOOOOOOOOOOO ',
  '  OOOOOOOOOOOOOOO  ',
]
const CAT_WAITS = ['  OO OO     OO OO  ', '  WW WW     WW WW  ']
const CAT_RUNS = [
  [' OO OO       OO OO ', 'WW WW         WW WW'],
  ['    OO OO OO OO    ', '     WW WW WW WW   '],
]
const YARN: Paints = { O: [0xe6, 0x49, 0x80], X: [0xff, 0x9c, 0xbc] }

/** The cat stalks a ball of yarn, stops short, and leaps after it. */
const hunt: Draw = (stage, time) => {
  const beat = 1.6
  const speed = burstAt(time, beat)
  const width = 30
  const { x, isBack, gone } = ride(stage.columns, inBursts(time, beat) * 13, width)
  const up = speed > 0.6 ? Math.round(((speed - 0.6) / 0.4) * (stage.height - 10)) : 0
  const legs = speed < 0.15 ? CAT_WAITS : CAT_RUNS[turnOf(gone / 4, 2)]!
  // The tail sways as the cat waits.
  const isSwaying = speed < 0.3 && turnOf(time * 4, 2) === 1
  const body = CAT.map((row, at) => (at === 1 && isSwaying ? `O ${row.slice(2)}` : row))
  stage.sprite([...body, ...legs], isBack ? x + 11 : x, up, FUR, isBack)
  stage.sprite(ROUND[turnOf(gone / 3, 2)]!, isBack ? x : x + 26, 0, YARN, isBack)
  // The thread it leaves behind.
  for (let i = 0; i < 5; i++) stage.put(isBack ? x + 4 + i : x + 25 - i, i % 4 === 2 ? 1 : 0, YARN.O)
}

export const CAT_PLAY: Play = {
  draw: hunt,
  holes: [FUR.K, FUR.D, YARN.X],
}
