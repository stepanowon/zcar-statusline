import { BUBBLE, PAINTS as SCALES, SAND, SURFACE, WATER, WEED } from '../../shared/fish'
import type { Rgb } from '../../shared/rgb'
import { hash } from '../../shared/scene'
import { turnOf } from '../ride'
import type { Draw, Play } from './kit'

const FISH = [
  [
    'OO   OOOO   ',
    'OOO OOWWOOO ',
    ' OOOOOWWOOKO',
    ' OOOOOWWOOOO',
    'OOO OOWWOOO ',
    'OO   OOOO   ',
  ],
  [
    '     OOOO   ',
    ' OO OOWWOOO ',
    ' OOOOOWWOOKO',
    ' OOOOOWWOOOO',
    ' OO OOWWOOO ',
    '     OOOO   ',
  ],
]
const FISH_COLORS: readonly Rgb[] = [SCALES.O!, [0xff, 0xcc, 0x3c], [0xff, 0x6c, 0x98]]
/** The columns from one weed to the next. */
const WEEDS = 17

/** Fish swim past each other in a tank as wide as the stage, up and down as they go. */
const swim: Draw = (stage, time) => {
  const { columns, height } = stage
  const surface = height - 1
  stage.line(0, () => SAND)
  for (let up = 1; up < surface; up++) stage.line(up, () => WATER)
  stage.line(surface, () => SURFACE)
  for (let at = 6; at < columns; at += WEEDS) {
    for (let up = 1; up < 4 + 3 * hash(at, 1); up++) stage.put(at + ((up + Math.floor(time * 1.5)) % 2), up, WEED)
  }
  for (let i = 0; i < 9; i++) {
    const beat = time * (0.25 + 0.1 * hash(i, 11)) + hash(i, 12)
    const x = hash(Math.floor(beat), i + 20) * columns + Math.sin(time * 2 + i)
    stage.put(x, 1 + (beat % 1) * (surface - 1), BUBBLE)
  }
  FISH_COLORS.forEach((color, i) => {
    const lap = columns + 14
    const gone = time * (9 + 4 * hash(i, 2)) + (i * lap) / FISH_COLORS.length
    const isBack = i % 2 === 1
    const along = Math.floor(gone % lap) - 12
    const low = 1 + Math.round((surface - 7) * (0.5 + 0.5 * Math.sin(time * 0.9 + i * 2.3)))
    stage.sprite(FISH[turnOf(gone / 3, 2)]!, isBack ? columns - 12 - along : along, low, { ...SCALES, O: color }, isBack)
  })
}

export const FISH_PLAY: Play = {
  draw: swim,
  holes: [SCALES.K, SCALES.W, WATER],
}
