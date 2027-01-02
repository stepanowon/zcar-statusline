import type { Rgb } from '../../shared/rgb'
import { hash } from '../../shared/scene'
import { FENCE, GRASS, PAINTS as FLEECE, TUFT } from '../../shared/sheep'
import { ride, turnOf } from '../ride'
import { type Dots, type Draw, type Paints, type Play, twinkle } from './kit'

const SHEEP = [
  '             HHHH   ',
  '    RRRRRR  HHGGHH  ',
  '  RRRLRRRRRRHGHHGHF ',
  ' RRLRRRLRRLRHGGHFKFF',
  'RRRRRLRRRRRRRHHFFFFF',
  'DRLRRRRRLRRRRRFFFFF ',
  ' DRRRLRRRRLRRR      ',
  '  DDRRDDRRDDR       ',
]
const SHEEP_RUNS = [
  ['   NN NN  NN NN     ', '  NN NN    NN NN    '],
  ['    NNNN  NNNN      ', '     NN    NN       '],
]
const LEAPING = ['  NNN        NNN    ']
/** The lamb that keeps up with it, white yet. */
const LAMB = [
  '       WWW ',
  ' WWWWWWFKF ',
  'WWSWWSWFFFF',
  ' WWWWWWW   ',
]
const LAMB_RUNS = [' N N  N N  ', '  NN  NN   ']
const LAMB_LEAPS = 'NN     NN  '
const LAMB_PAINTS: Paints = { ...FLEECE, W: [0xfa, 0xf0, 0xe0], S: [0xd8, 0xc4, 0xb4] }

const WIDE = SHEEP[0]!.length
const LAMB_WIDE = LAMB[0]!.length
const GAP = 4

/** The digits of the year, and its gold, brighter as it is new. */
const DIGITS: Record<string, string[]> = {
  '2': ['OOO', '  O', 'OOO', 'O  ', 'OOO'],
  '0': ['OOO', 'O O', 'O O', 'O O', 'OOO'],
  '7': ['OOO', '  O', '  O', ' O ', ' O '],
}
const YEAR = '2027'
const GOLD: Rgb = [0xf4, 0xc4, 0x50]
const GLEAM: Rgb = [0xff, 0xf2, 0xb8]

/** The columns to either side of a fence from which it is leapt over. */
const LEAP = 11

/** How high something is, from 0 to 1, its middle this far from the nearest fence. */
const leapAt = (middle: number, fences: number[]) => {
  const far = Math.min(...fences.map(fence => Math.abs(fence - middle)))

  return far < LEAP ? 1 - (far / LEAP) ** 2 : 0
}

/** The year in the columns that `isSeen`, a gleam going over it. */
function writeYear(stage: Dots, time: number, isSeen: (column: number) => boolean) {
  // Twice as large where there is room for it.
  const size = stage.height >= 13 && stage.columns >= 60 ? 2 : 1
  const from = Math.floor((stage.columns - (YEAR.length * 4 - 1) * size) / 2)
  const low = stage.height - 5 * size - 1
  Array.from(YEAR).forEach((digit, at) => {
    DIGITS[digit]!.forEach((row, down) => {
      for (let i = 0; i < 3 * size; i++) {
        if (row[Math.floor(i / size)] !== 'O') continue
        const column = from + at * 4 * size + i
        if (!isSeen(column)) continue
        const isGleaming = turnOf(column + down - time * 14, 46) < 4
        for (let up = 0; up < size; up++) {
          stage.put(column, low + (4 - down) * size + up, isGleaming ? GLEAM : GOLD)
        }
      }
    })
  })
}

/**
 * The red sheep leaps over the fences, its lamb behind it, and leaves the year
 * where it has been; on its way back it takes it along.
 */
const leap: Draw = (stage, time) => {
  const width = WIDE + GAP + LAMB_WIDE
  const { x, isBack, gone } = ride(stage.columns, time * 17, width)
  const step = turnOf(gone / 4, 2)
  const fences = [0.17, 0.83].map(share => Math.floor(stage.columns * share))
  const room = stage.height - SHEEP.length - 2

  const left = isBack ? x : x + LAMB_WIDE + GAP
  const middle = left + WIDE / 2
  writeYear(stage, time, column => column < middle)

  stage.line(0, column => (hash(column, 7) > 0.7 ? TUFT : GRASS))
  for (const fence of fences) {
    for (const over of [-2, 2]) for (const up of [1, 2, 3]) stage.put(fence + over, up, FENCE)
    for (const over of [-3, -1, 0, 1, 3]) stage.put(fence + over, 2, FENCE)
  }

  const high = leapAt(middle, fences)
  const isLeaping = high > 0.3
  const legs = isLeaping ? LEAPING : SHEEP_RUNS[step]!
  // Where the stage is low, its legs give way to the leap.
  const low = isLeaping ? 2 + Math.round(high * Math.max(0, room - 1)) : 1
  const shown = [...SHEEP, ...legs.slice(0, Math.max(0, stage.height - 1 - SHEEP.length))]
  stage.sprite(shown, left, Math.min(low, stage.height - shown.length), FLEECE, isBack)

  const behind = isBack ? x + WIDE + GAP : x
  const lift = leapAt(behind + LAMB_WIDE / 2, fences)
  stage.sprite(
    [...LAMB, lift > 0.3 ? LAMB_LEAPS : LAMB_RUNS[turnOf(gone / 3, 2)]!],
    behind,
    1 + Math.round(lift * 4),
    LAMB_PAINTS,
    isBack,
  )
  twinkle(stage, time, 0)
}

export const SHEEP_PLAY: Play = {
  draw: leap,
  // Its eye and the curl of its horn are seen on it, and it on the grass.
  holes: [FLEECE.K, FLEECE.G, FLEECE.L, GRASS],
}
