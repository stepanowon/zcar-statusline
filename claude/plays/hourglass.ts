import { SURFACE, WATER } from '../../shared/fish'
import { PAINTS as GLASS, glassOf } from '../../shared/hourglass'
import { hash } from '../../shared/scene'
import { turnOf, visit } from '../ride'
import { type Dots, type Draw, type Paints, type Play, twinkle } from './kit'

/** The rows of a bulb of the hourglass, from its neck outwards. */
const BULB = [0, 1, 3, 3]
/** The dots it is high, and the columns from its middle to its edge. */
const GLASS_HIGH = 10
const GLASS_HALF = 5
/** The seconds it stands, and those of them in which its sand runs. */
const GLASS_SECONDS = 9
const RUN_SECONDS = 8
/** The columns it rolls with each quarter of a turn. */
const QUARTER = 6

/** A palm, its crown as the wind lifts it and lets it go. */
const PALM_CROWNS = [
  ['  LLL   LLL  ', ' LPPPLPLPPPL ', 'LP  PPTPP  PL', 'P   PCTCP   P'],
  [' LLLL   LLLL ', 'LPPPPLPLPPPPL', 'P   PPTPP   P', '   P CTC P   '],
]
const PALM_TRUNK = ['      T      ', '      R      ', '     T       ', '     R       ', '    TT       ']
const PALM_PAINTS: Paints = {
  L: [0x6c, 0xc8, 0x58],
  P: [0x2c, 0x8c, 0x48],
  C: [0x7c, 0x44, 0x1c],
  T: [0xa8, 0x74, 0x48],
  R: [0x80, 0x54, 0x34],
}
const PALM_HALF = 6
/** The columns of the pool beside the palm on the left. */
const POOL = 11

/** Two palms on either side of the middle, and a pool, where there is room for them. */
function oasis(stage: Dots, time: number, low: number) {
  const { columns } = stage
  const places = [Math.floor(columns * 0.18), Math.floor(columns * 0.83)]
  // They keep clear of the glass as it stands.
  if (places[0]! + PALM_HALF >= Math.floor(columns / 2) - GLASS_HALF - 1) return
  places.forEach((place, i) => {
    const isBack = i === 1
    const crown = PALM_CROWNS[turnOf(time * 0.9 + i * 0.6, 2)]!
    stage.sprite([...crown, ...PALM_TRUNK], place - PALM_HALF, low, PALM_PAINTS, isBack)
  })
  if (low === 0) return
  for (let i = 0; i < POOL; i++) stage.put(places[0]! + 2 + i, 0, turnOf(i - time * 2, 4) === 0 ? SURFACE : WATER)
}

/** The hourglass rolls in, stands until its sand has run through, and rolls on. */
const pour: Draw = (stage, time) => {
  const middle = Math.floor(stage.columns / 2)
  const { sat, off, isBack } = visit(time, 14, middle + GLASS_HALF + 1, GLASS_SECONDS)
  const hasGround = stage.height > GLASS_HIGH
  const low = hasGround ? 1 : 0
  if (hasGround) stage.line(0, column => (hash(column, 3) > 0.25 ? GLASS.S : GLASS.L))
  oasis(stage, time, low)
  const run = sat === undefined ? 0 : Math.min(1, sat / RUN_SECONDS)
  // Its sand is above as it comes, and below as it goes.
  const isGoing = off !== 0 && off > 0 !== isBack
  const { neck, partAt } = glassOf(BULB, isGoing ? 0 : 1 - run)
  const turn = turnOf(off / QUARTER + 0.5, 4)
  const flow = Math.floor(time * 8)
  for (let x = -GLASS_HALF; x <= GLASS_HALF; x++) {
    for (let up = 0; up < GLASS_HIGH + 1; up++) {
      // The dot of the standing glass that comes to be here.
      const [across, high] = [
        [x, up],
        [GLASS_HALF - up, x + GLASS_HALF],
        [-x, GLASS_HIGH - 1 - up],
        [up - GLASS_HALF, GLASS_HALF - 1 - x],
      ][turn] as [number, number]
      const part = partAt(across, high)
      const isStream = part === 'I' && sat !== undefined && run < 1 && across === 0 && high < neck
      const color = isStream ? ((high + flow) % 3 === 0 ? GLASS.L : GLASS.S) : part && GLASS[part]
      stage.put(middle + off + x, low + up, color)
    }
  }
  twinkle(stage, time, 0)
}

export const HOURGLASS_PLAY: Play = {
  draw: pour,
  holes: [GLASS.I],
}
