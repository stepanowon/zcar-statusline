import { CAMPFIRE } from '../shared/campfire'
import { CANDLE } from '../shared/candle'
import { PAINTS as FUR } from '../shared/cat'
import { COFFEE, COFFEE_MUG } from '../shared/coffee'
import { PAINTS as PULSE } from '../shared/ecg'
import { BUBBLE, PAINTS as SCALES, SAND, SURFACE, WATER, WEED } from '../shared/fish'
import { PAINTS as GLASS, glassOf } from '../shared/hourglass'
import { PAINTS as BODY } from '../shared/kitt'
import type { Light } from '../shared/layout'
import { WHOLE as OWL, PAINTS as PLUMAGE } from '../shared/owl'
import { ICE, WHOLE as PENGUIN, PAINTS as TUXEDO } from '../shared/penguin'
import { BALL, GRASS, PAINTS as COAT, TUFT } from '../shared/puppy'
import { type Rgb, hex, mix, ramp } from '../shared/rgb'
import { HULL, PORTHOLE, RED, SHADED_HULL } from '../shared/rocket'
import { LAMP, glow } from '../shared/scanner'
import { HEM, MAT, type Pose, PAINTS as HANBOK, poseAt } from '../shared/sebae'
import { clamp, flameColor, hash, noise } from '../shared/scene'
import { DARK_WHEEL, PAINTS as LIVERY, RAIL, SLEEPER, SMOKE, WHEEL } from '../shared/train'
import { PAINTS as ROCK, volcanoOf } from '../shared/volcano'
import { WAVE } from '../shared/wave'
import { burstAt, inBursts, ride, turnOf, visit } from './ride'

export type Run = { text: string; color?: string; back?: string }

type Paints = Record<string, Rgb>

/** The heat of a scene of the status line as it plays here: that of plain work. */
const HEAT = 0.8

/** A stage of square dots, two rows of them to a row of text; `up` counts them from the ground. */
class Dots {
  private readonly dots: (Rgb | undefined)[][]
  readonly height: number

  constructor(
    readonly columns: number,
    rows: number,
    /** The colors left open where there is no color to show; undefined where there is. */
    private readonly holes?: ReadonlySet<Rgb>,
  ) {
    this.height = rows * 2
    this.dots = Array.from({ length: this.height }, () => [])
  }

  get isColorless() {
    return this.holes !== undefined
  }

  put(x: number, up: number, color: Rgb | undefined) {
    const column = Math.floor(x)
    const row = this.dots[Math.floor(up)]
    if (row && color && column >= 0 && column < this.columns) row[column] = color
  }

  /** A dot of the background, where it touches nothing. */
  speck(x: number, up: number, color: Rgb) {
    const [column, low] = [Math.floor(x), Math.floor(up)]
    const isFree = [-1, 0, 1].every(by =>
      [-1, 0, 1].every(over => !this.dots[low + by]?.[column + over]),
    )
    if (isFree) this.put(column, low, color)
  }

  /** The whole width of the ground, or of something above it. */
  line(up: number, colorAt: (column: number) => Rgb | undefined) {
    for (let column = 0; column < this.columns; column++) this.put(column, up, colorAt(column))
  }

  /** A picture, a letter to a dot, whose lowest row is at `low`; the pictures look to the right. */
  sprite(picture: readonly string[], x: number, low: number, paints: Paints, isBack = false) {
    const wide = Math.max(...picture.map(row => row.length))
    picture.forEach((row, at) => {
      for (let i = 0; i < row.length; i++) {
        this.put(x + (isBack ? wide - 1 - i : i), low + picture.length - 1 - at, paints[row[i]!])
      }
    })
  }

  /** In characters, each with two dots; without color a dot is there or it is not. */
  runs(): Run[][] {
    const inkOf = (rgb: Rgb | undefined) => {
      if (!this.holes) return rgb && hex(rgb)

      return rgb && !this.holes.has(rgb) ? 'ink' : undefined
    }

    return Array.from({ length: this.height / 2 }, (_, row) => {
      const [upper, lower] = [this.dots[this.height - 1 - 2 * row]!, this.dots[this.height - 2 - 2 * row]!]
      const runs: Run[] = []
      for (let column = 0; column < this.columns; column++) {
        const [top, bottom] = [inkOf(upper[column]), inkOf(lower[column])]
        const text = !top && !bottom ? ' ' : top === bottom ? '█' : top ? '▀' : '▄'
        const color = this.isColorless ? undefined : (top ?? bottom)
        const back = text === '▀' ? bottom : undefined
        const last = runs[runs.length - 1]
        if (last && last.color === color && last.back === back) last.text += text
        else runs.push({ text, ...(color && { color }), ...(back && { back }) })
      }

      return runs
    })
  }
}

type Play = (stage: Dots, time: number) => void

const STAR: Rgb = [0xd9, 0xa0, 0x30]
const DIM_STAR: Rgb = [0x7a, 0x5c, 0x24]

/** Stars that twinkle behind what is there already, and pass by to the left at this pace. */
function twinkle(stage: Dots, time: number, pace: number) {
  const { columns, height } = stage
  for (let i = 0; i < columns / 7; i++) {
    const x = turnOf(hash(i, 5) * columns - time * pace * (3 + 5 * hash(i, 6)), columns)
    stage.speck(x, hash(i, 7) * height, Math.sin(time * 3 + i * 2) > 0 ? STAR : DIM_STAR)
  }
}

/** A ball that rolls: two drawings of it, one after the other. */
const ROUND = [
  [' OO ', 'OXOO', 'OOXO', ' OO '],
  [' OO ', 'OOXO', 'OXOO', ' OO '],
]
const BALL_SIZE = 4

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
const drive: Play = (stage, time) => {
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
const hunt: Play = (stage, time) => {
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
const chase: Play = (stage, time) => {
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
const slide: Play = (stage, time) => {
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
const fly: Play = (stage, time) => {
  const { x, isBack, gone, behind } = ride(stage.columns, time * 24, 17)
  const up = Math.round(((stage.height - ROCKET.length) / 2) * (1 + Math.sin(gone / 11)))
  stage.sprite(ROCKET, x, up, ROCKET_PAINTS, isBack)
  ;[0.35, 1, 1, 0.35].forEach((share, i) => {
    const long = share * (10 + 5 * noise(time * 9, i))
    for (let far = 0; far < long; far++) stage.put(behind(far), up + 2 + i, flameColor(clamp(1.1 - far / long)))
  })
  twinkle(stage, time, 1)
}

/**
 * The owl's left wing, up, level and down, from the row of its ears. The face
 * is the one it has on the branch, and the wings are round and full of
 * feathers: with a small head it is a bat or a pigeon.
 */
const OWL_WINGS = [
  [
    ' OOO      ',
    'OOOOOO    ',
    'DOOOOOOO  ',
    ' DOWOOOOOO',
    '  D DOWOOO',
    '     D DOO',
  ],
  [
    '          ',
    '          ',
    '  OOOOOOOO',
    'OOOOOOOOOO',
    'DOWOOWOOWO',
    ' D DD DDOD',
  ],
  [
    '          ',
    '          ',
    '      OOOO',
    '    OOOOOO',
    '  OOOOWOOO',
    ' OOWOOWOOD',
    'OOOWOODD  ',
    'DD DDD    ',
  ],
]
/** A slow stroke, up, level and down, and a glide after it. */
const STROKES = [0, 1, 2, 1, 1, 1]
const STROKE_PACE = 6
/** The columns to each side of its middle, wings out, and without them. */
const WINGSPAN = 14
const OWL_HALF = 4
/** The column of its middle in the picture the status line has. */
const OWL_MIDDLE = 5
/** Where it looks while it sits, one after the other, and for how long each. */
const GLANCES = [0, -1, -1, 0, 1, 1, 0]
const GLANCE_SECONDS = 0.7
const BRANCH_HALF = 16

/** The owl flies in under the stars, looks about from a branch, and flies off. */
const perch: Play = (stage, time) => {
  const middle = Math.floor(stage.columns / 2)
  for (let over = -BRANCH_HALF; over <= BRANCH_HALF; over++) stage.put(middle + over, 0, PLUMAGE.B)
  stage.sprite([' L ', 'LL '], middle + BRANCH_HALF - 4, 1, PLUMAGE)

  const { sat, off, share, isBack } = visit(time, 24, middle + WINGSPAN + 2, GLANCES.length * GLANCE_SECONDS)
  const isSitting = sat !== undefined
  const center = middle + off
  const low = isSitting ? 0 : Math.round(Math.max(0, stage.height - 9) * Math.sin((share * Math.PI) / 2))
  const isBlinking = isSitting && sat % (3 * GLANCE_SECONDS) > 3 * GLANCE_SECONDS - 0.2
  stage.sprite(OWL.map(row => row.slice(0, 11)), center - OWL_MIDDLE, low + 1, isBlinking ? { ...PLUMAGE, G: PLUMAGE.E! } : PLUMAGE)
  const look = isSitting ? GLANCES[Math.floor(sat / GLANCE_SECONDS)]! : isBack ? -1 : 1
  if (!isBlinking) for (const eye of [-2, 2]) stage.put(center + eye + look, low + 4, PLUMAGE.K)
  for (const foot of [-1, 1]) stage.put(center + foot, low, PLUMAGE.P)
  if (!isSitting) {
    const wing = OWL_WINGS[STROKES[turnOf(time * STROKE_PACE, STROKES.length)]!]!
    // The wings start at its ears, seven dots above its feet.
    const wingLow = low + 8 - wing.length
    stage.sprite(wing, center - WINGSPAN, wingLow, PLUMAGE)
    stage.sprite(wing, center + OWL_HALF + 1, wingLow, PLUMAGE, true)
  }
  twinkle(stage, time, 0)
}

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
const haul: Play = (stage, time) => {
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

const DOLPHIN = [
  '       HH           ',
  '       HHH          ',
  '     HHHHHHHHH      ',
  '   HHHHHHHHHHHHH    ',
  '  HHHHHHHHHHHKHHH   ',
  ' HHHHHHWWWWWWWHHHHHH',
  ' HHH  SSWWWWWWWW    ',
  'HHHH   SS           ',
  'H  H                ',
]
const DOLPHIN_PAINTS: Paints = {
  H: [0x8c, 0xa4, 0xc4],
  S: [0x6c, 0x84, 0xa8],
  W: [0xec, 0xf4, 0xff],
  K: [0x1c, 0x22, 0x38],
}

/** The sea of the status line rolls along, and a dolphin leaps out of it. */
const surf: Play = (stage, time) => {
  const { columns, height } = stage
  const beat = time * 0.4
  const age = beat % 1
  const isBack = Math.floor(beat) % 2 === 1
  const start = hash(Math.floor(beat), 3) * Math.max(1, columns - 50)
  const x = Math.floor(start + 30 * (isBack ? 1 - age : age))
  stage.sprite(DOLPHIN, x, Math.round(-DOLPHIN.length + height * Math.sin(age * Math.PI)), DOLPHIN_PAINTS, isBack)
  const sea = WAVE.at({ time, heat: HEAT })
  // A longer swell than there, on so wide a sea.
  for (let up = 0; up < Math.min(height, 7); up++) stage.line(up, column => sea(column * 0.6, up + 0.5))
}

/** The columns from one pile of logs to the next. */
const PILES = 25

/** A fire runs to and fro along piles of logs: they blaze up, and die down to their embers. */
const blaze: Play = (stage, time) => {
  const { columns, height } = stage
  const piles = Math.max(1, Math.floor(columns / PILES))
  const size = Math.min(1.5, height / 9)
  const place = (piles - 1) * (0.5 + 0.5 * Math.sin(time * 0.8))
  const unit = CAMPFIRE.width / CAMPFIRE.columns / size
  for (let i = 0; i < piles; i++) {
    const heat = 0.12 + 0.88 * clamp(1.25 - Math.abs(place - i))
    // Each burns in its own way.
    const moment = { time: time + i * 7, heat }
    const fire = CAMPFIRE.at(moment)
    const middle = Math.floor((columns * (i + 0.5)) / piles)
    for (let over = -PILES >> 1; over <= PILES >> 1; over++) {
      for (let up = 0; up < height; up++) stage.put(middle + over, up, fire(over * unit, (up + 0.5) / size))
    }
    for (const { x, y, light } of CAMPFIRE.sparks!(moment)) {
      stage.speck(middle + x / unit, y * size, flameColor(0.25 + 0.6 * light))
    }
  }
}

/** Where the wax of a candle ends in its own picture. */
const WAX = 3

/** One flame hops along a row of candles: it lights them, and on its way back puts them out. */
const kindle: Play = (stage, time) => {
  const { columns, height } = stage
  const spacing = 13
  const candles = Math.max(2, Math.floor(columns / spacing))
  const margin = Math.floor((columns - (candles - 1) * spacing) / 2)
  const hops = candles - 1
  const along = (time * 1.7) % (2 * hops)
  const place = along >= hops ? 2 * hops - along : along
  // As large as leaves room for the flame to hop over it.
  const size = Math.min(1.6, height / 8.5)
  const wide = Math.ceil(3 * size)
  for (let i = 0; i < candles; i++) {
    const candle = CANDLE.at({ time: time + i * 5, heat: i <= place - 0.5 ? HEAT : 0 })
    for (let over = -wide; over <= wide; over++) {
      for (let up = 0; up < height; up++) stage.put(margin + i * spacing + over, up, candle(over / size, (up + 0.5) / size))
    }
  }
  const foot = Math.ceil(WAX * size)
  const lift = Math.round(Math.max(2, height - foot - 5) * Math.sin((place % 1) * Math.PI))
  const flame = CANDLE.at({ time, heat: HEAT })
  for (let over = -wide; over <= wide; over++) {
    for (let up = foot; up < height; up++) {
      stage.put(margin + place * spacing + over, up + lift, flame(over / size, (up + 0.5) / size))
    }
  }
}

/** The dots from the ground up to the coffee's brim. */
const BRIM = 5

/** The coffee is slid along the bar: it stops, steams, and is slid on. */
const serve: Play = (stage, time) => {
  const beat = 1.3
  const speed = burstAt(time, beat)
  const { columns } = COFFEE_MUG
  const { x, isBack, behind } = ride(stage.columns, inBursts(time, beat) * 15, columns)
  const mug = COFFEE_MUG.at({ time, heat: HEAT })
  for (let up = 0; up < stage.height; up++) {
    // The steam trails behind.
    const drift = Math.round(speed * Math.max(0, up - BRIM) * (isBack ? 1 : -1))
    for (let column = 0; column < columns; column++) {
      stage.put(x + column + drift, up, mug(column + 0.5 - columns / 2, up + 0.5))
    }
  }
  if (speed > 0.5) {
    for (let far = 1; far < 13; far++) if (far % 4 !== 0) stage.put(behind(far), 1 + 2 * (far >> 2), SHADED_HULL)
  }
}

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
const swim: Play = (stage, time) => {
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

/** The boy and the girl from the front, in each pose of their bow. */
const BOY: Record<Pose, string[]> = {
  stand: [
    '    NNN    ',
    '  NNNGNNN  ',
    '  NNGGGNN  ',
    '  HSKSKSH  ',
    '  HPSSSPH  ',
    '   BBWBB   ',
    '  BBBWBBB  ',
    '  BCCSCCB  ',
    '   TT TT   ',
  ],
  raise: [
    '    NNN    ',
    '  NNNGNNN  ',
    '  NNGGGNN  ',
    '  CCSSSCC  ',
    ' BBPSSSPBB ',
    '  BBBWBBB  ',
    '   BBWBB   ',
    '   BBBBB   ',
    '   TT TT   ',
  ],
  kneel: [
    '    NNN    ',
    '  NNNGNNN  ',
    '  NNGGGNN  ',
    '  HSKSKSH  ',
    '  HPSSSPH  ',
    ' BBBBWBBBB ',
    'TTBCCSCCBTT',
  ],
  bow: [
    '   BBBBB   ',
    '  BBNNNBB  ',
    ' BBNNGNNBB ',
    'CSSNNNNNSSC',
  ],
}
const GIRL: Record<Pose, string[]> = {
  stand: [
    '    HHH    ',
    '  HHHHHHH  ',
    '  HHHSHHH  ',
    '  HSKSKSH  ',
    '  HPSSSPH  ',
    '   YYWYY   ',
    '  YYYWYYY  ',
    '  RCCSCCR  ',
    ' RRRRRRRRR ',
  ],
  raise: [
    '    HHH    ',
    '  HHHHHHH  ',
    '  HHHHHHH  ',
    '  CCSSSCC  ',
    ' YYPSSSPYY ',
    '  YYYWYYY  ',
    '   RRRRR   ',
    '  RRRRRRR  ',
    ' RRRRRRRRR ',
  ],
  kneel: [
    '    HHH    ',
    '  HHHHHHH  ',
    '  HHHSHHH  ',
    '  HSKSKSH  ',
    '  HPSSSPH  ',
    ' YYYYWYYYY ',
    'RRRCCSCCRRR',
  ],
  bow: [
    '   YYYYY   ',
    '  RRHHHRR  ',
    ' RRHHHHHRR ',
    'CSSHHHHHSSC',
  ],
}
/** The columns from the middle of each to that of the stage, once they are there. */
const BESIDE = 7
const CHILD_HALF = 5
/** The seconds they stay: for one bow, and the beats of it in a second. */
const BOW_SECONDS = 6
const BOW_BEATS = 1.5

/** The colors a firework has, one after the other. */
const FIREWORKS = [HANBOK.R, HANBOK.G, HANBOK.B, HANBOK.C]
const BURST_SECONDS = 2.4

/** A firework over the stage, which opens and goes out before the next one, elsewhere. */
function burst(stage: Dots, time: number, seed: number) {
  const count = Math.floor(time / BURST_SECONDS)
  const age = (time / BURST_SECONDS) % 1
  const x = (0.1 + 0.8 * hash(count, seed)) * stage.columns
  const up = stage.height - 4
  const color = FIREWORKS[(count + seed) % FIREWORKS.length]!
  if (age > 0.85) return
  for (let i = 0; i < 10; i++) {
    const turn = (i * Math.PI) / 5
    for (const far of age < 0.35 ? [age * 9] : [age * 9, age * 9 - 2]) {
      stage.speck(x + Math.cos(turn) * far * 1.3, up + Math.sin(turn) * far * 0.6, color)
    }
  }
}

/** The two come in from either side, make their deep bow together on the mat, and go again. */
const greet: Play = (stage, time) => {
  const middle = Math.floor(stage.columns / 2)
  const { sat, off } = visit(time, 14, middle - BESIDE + CHILD_HALF + 1, BOW_SECONDS)
  const far = BESIDE + Math.round(Math.abs(off))
  stage.line(0, column => (Math.abs(column - middle) < 2 * BESIDE + 1 ? MAT : Math.abs(column - middle) === 2 * BESIDE + 1 ? HEM : undefined))
  // They hop a little with each step.
  const low = 1 + (sat === undefined ? turnOf(time * 5, 2) : 0)
  const isLow = stage.height < 11
  const pose = sat === undefined ? 'stand' : poseAt(sat * BOW_BEATS)
  stage.sprite(BOY[pose], middle - far - CHILD_HALF, isLow ? 1 : low, HANBOK)
  stage.sprite(GIRL[pose], middle + far - CHILD_HALF, isLow ? 1 : low, HANBOK)
  burst(stage, time, 1)
  burst(stage, time + BURST_SECONDS / 2, 2)
  twinkle(stage, time, 0)
}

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
const pour: Play = (stage, time) => {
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

/** How far the volcano and the hollow in it reach from their middle, from the ground up. */
const SLOPES = [15, 13, 11, 9, 8, 6, 5, 4, 3]
const HOLLOWS = [10, 8, 6, 4, 2, 1, 0, 0, 0]
/** The seconds from one eruption to the next, and when in them it breaks out and is over. */
const ERUPTION_LAP = 14
const OUTBREAK = 3.5
const LULL = 10
/** How fast what it throws is drawn down again, in dots a second, each second. */
const GRAVITY = 13
const BOMBS = 16

/** Lava rises in the volcano until it breaks out, throws rocks far over the ground and runs down it. */
const erupt: Play = (stage, time) => {
  const { columns, height } = stage
  const middle = Math.floor(columns / 2)
  const now = time % ERUPTION_LAP
  const isOut = now >= OUTBREAK && now < LULL
  const high = Math.min(SLOPES.length, height - 5)
  const slopes = SLOPES.slice(-high)
  const used = now < OUTBREAK ? 0.25 + (0.75 * now) / OUTBREAK : isOut ? 1 : 1 - (0.75 * (now - LULL)) / (ERUPTION_LAP - LULL)
  const { partAt } = volcanoOf(slopes, HOLLOWS.slice(-high), used)
  const flow = Math.floor(time * 7)
  const lava = (isHot: boolean) => (isHot ? ROCK.L : ROCK.V)
  // How far the lava has come: down the slopes first, and then over the ground.
  const run = Math.max(0, now < LULL ? (now - OUTBREAK) * 7 : (LULL - OUTBREAK) * 7 - (now - LULL) * 11)
  const reach = slopes[0]! + Math.max(0, run - high)

  stage.line(0, column => {
    const far = Math.abs(column - middle)
    if (far <= reach && run > high) return lava(turnOf(far - time * 5, 5) === 0)

    return hash(column, 9) > 0.6 ? ROCK.R : ROCK.D
  })
  for (let up = 0; up < high; up++) {
    const slope = slopes[up]!
    for (let x = -slope; x <= slope; x++) {
      const part = partAt(x, up)
      const isStream = Math.abs(x) >= slope - 1 && high - up <= run
      const isLava = part === 'V' || isStream
      stage.put(middle + x, 1 + up, isLava ? lava(hash(x + 20, up * 31 + flow) > 0.65) : part && ROCK[part])
    }
  }

  const crater = high + 1
  // Smoke that the wind takes along, in puffs that thin out.
  for (let i = 0; i < 12; i++) {
    const age = (time * 0.16 + i / 12) % 1
    const x = middle + 1 + age * columns * 0.35
    const up = crater + (height - crater) * Math.sqrt(age)
    for (let by = 0; by < 3 - Math.floor(age * 3); by++) stage.put(x + by, up + (by === 1 ? 1 : 0), by === 0 ? ROCK.S : ROCK.D)
  }
  if (isOut) {
    for (let up = crater; up < height; up++) {
      for (let x = -3; x <= 3; x++) {
        const isThere = x === 0 || (Math.abs(x) <= 1 + (up - crater) / 2 && hash(x + 9, flow - up) > 0.4)
        if (isThere) stage.put(middle + x, up, lava((up + flow + x) % 3 === 0))
      }
    }
  }
  for (let i = 0; i < BOMBS; i++) {
    const age = now - OUTBREAK - (i * (LULL - OUTBREAK)) / BOMBS
    if (age < 0) continue
    // Each flies until it is back on the ground, and glows there for a while.
    const lift = 5 + 5 * hash(i, 71)
    const flight = (lift + Math.sqrt(lift * lift + 2 * GRAVITY * crater)) / GRAVITY
    const wide = (i % 2 === 0 ? 1 : -1) * (0.3 + 0.65 * hash(i, 72)) * (columns / 2)
    if (age >= flight) {
      if (age < flight + 1.6) for (const by of [-1, 0, 1]) stage.put(middle + wide + by, 0, lava(by === 0 && age < flight + 0.8))
      continue
    }
    for (const [late, color] of [[0.12, ROCK.S], [0.06, ROCK.V], [0, ROCK.L]] as const) {
      const at = age - late
      if (at > 0) stage.put(middle + (wide * at) / flight, crater + lift * at - (GRAVITY * at * at) / 2, color)
    }
  }
  twinkle(stage, time, 0)
}

/** The heart that the trace draws, between two beats and as it beats. */
const HEARTS = [
  ['  OO   OO  ', ' OLLO OOOO ', 'OLLOOOOOOOO', 'OLOOOOOOOOD', 'OOOOOOOOOOD', ' OOOOOOOOD ', '  OOOOOOD  ', '   OOOOD   ', '    OOD    ', '     D     '],
  [
    '  OOO   OOO  ',
    ' OLLOO OOOOO ',
    'OLLOOOOOOOOOO',
    'OLOOOOOOOOOOD',
    'OOOOOOOOOOOOD',
    'OOOOOOOOOOOOD',
    ' OOOOOOOOOOD ',
    '  OOOOOOOOD  ',
    '   OOOOOOD   ',
    '    OOOOD    ',
    '     OOD     ',
    '      D      ',
  ],
] as const
/** The seconds from one trace to the next, and when in them it is drawn, and begins to go. */
const TRACE_LAP = 12
const TRACE_DRAWN = 4.5
const TRACE_GOES = 10.8
const HEARTBEAT = 0.95
/** One beat on the line, by the dots over it, and the columns from one to the next. */
const WAVEFORM = [0, 1, 1, 0, 0, -1, 6, 3, -3, -1, 0, 0, 1, 2, 1, 0]
const WAVE_COLUMNS = 22
/** The row of the line, and the columns of it that the heart takes to each side of its middle. */
const TRACE_LINE = 4
const HEART_ROOM = 5

/** A trace runs over the stage and draws a heart on its way, which then beats until all is wiped away. */
const beat: Play = (stage, time) => {
  const { columns, height } = stage
  const middle = Math.floor(columns / 2)
  const now = time % TRACE_LAP
  const isDrawn = now > TRACE_DRAWN
  const head = (now / TRACE_DRAWN) * columns
  const tail = now > TRACE_GOES ? ((now - TRACE_GOES) / (TRACE_LAP - TRACE_GOES)) * columns : -1
  const isSeen = (x: number) => x <= head && x > tail
  const since = (now - TRACE_DRAWN) % HEARTBEAT

  // A beat of the line after the other, away from the heart.
  const levelAt = (x: number) => {
    const from = x < middle ? middle - 10 - x : x - middle - 9
    if (from < 0) return TRACE_LINE
    const step = x < middle ? WAVE_COLUMNS - 1 - ((from + 2) % WAVE_COLUMNS) : from % WAVE_COLUMNS

    return TRACE_LINE + (WAVEFORM[step - 3] ?? 0)
  }
  for (let x = 0; x < columns; x++) {
    const far = Math.abs(x - middle)
    if (!isSeen(x) || far <= HEART_ROOM) continue
    // The newest of it is bright, and then each beat of the heart, as it runs outwards.
    const glint = clamp(isDrawn ? 1 - Math.abs(far - HEART_ROOM - since * 55) / 6 : 1 - (head - x) / 5)
    const [before, up] = [x === 0 ? levelAt(0) : levelAt(x - 1), levelAt(x)]
    const [low, high] = up > before ? [before + 1, up] : up < before ? [up, before - 1] : [up, up]
    for (let at = low; at <= high; at++) stage.put(x, at, mix(mix(PULSE.G, PULSE.T, 0.75), PULSE.W, glint))
  }

  // It has no room to grow on a low stage.
  const isBig = isDrawn && since < 0.24 && height >= HEARTS[1].length
  const heart: readonly string[] = HEARTS[isBig ? 1 : 0]
  const half = Math.floor(heart[0]!.length / 2)
  const low = isBig || height <= heart.length ? 0 : 1
  const filled = isDrawn ? heart.length : (heart.length * (head - middle - half)) / (columns - middle - half)
  heart.forEach((row, at) => {
    for (let i = 0; i < row.length; i++) {
      const x = middle - half + i
      const letter = row[i]
      if (!isSeen(x) || (letter !== 'O' && letter !== 'L' && letter !== 'D')) continue
      const up = heart.length - 1 - at
      const isEdge = [heart[at - 1]?.[i], heart[at + 1]?.[i], row[i - 1], row[i + 1]].some(near => (near ?? ' ') === ' ')
      // The trace draws its outline, and it fills up from below.
      stage.put(x, low + up, up < filled ? PULSE[letter] : isEdge ? PULSE.T : undefined)
    }
  })
}

/** The columns of a lamp, with the gap after it. */
const LAMP_COLUMNS = 4

/** The scanner's light sweeps the whole stage in its housing, its glow behind it. */
const sweep: Play = (stage, time) => {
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

/** All but the sign, whose words are letters. */
type Figure = Exclude<Light, 'sign'>

const PLAYS: Record<Figure, Play> = {
  scanner: sweep,
  kitt: drive,
  fire: blaze,
  candle: kindle,
  wave: surf,
  rocket: fly,
  penguin: slide,
  cat: hunt,
  puppy: chase,
  owl: perch,
  coffee: serve,
  fish: swim,
  train: haul,
  sebae: greet,
  hourglass: pour,
  volcano: erupt,
  ecg: beat,
}

/**
 * What is left open in each figure without color, so that its shape shows and
 * not its shades: eyes, windows and stripes, and what is behind it.
 */
const HOLES: Record<Figure, readonly (Rgb | undefined)[]> = {
  scanner: [],
  kitt: [BODY.G, BODY.D, HULL],
  fire: [],
  candle: [],
  wave: [DOLPHIN_PAINTS.K, DOLPHIN_PAINTS.S],
  rocket: [PORTHOLE],
  // Its eyes are seen on its white face.
  penguin: [TUXEDO.W],
  cat: [FUR.K, FUR.D, YARN.X],
  puppy: [COAT.K, COAT.D, COAT.C, HULL, GRASS],
  // As are the owl's pupils in its yellow eyes.
  owl: [PLUMAGE.G, PLUMAGE.D],
  coffee: [COFFEE],
  fish: [SCALES.K, SCALES.W, WATER],
  train: [LIVERY.G, RAIL],
  // Their eyes are seen on their faces, and their hands between their sleeves.
  sebae: [HANBOK.S, HANBOK.P, HANBOK.W, HANBOK.G],
  hourglass: [GLASS.I],
  volcano: [ROCK.H],
  ecg: [PULSE.L],
}

/** The light at play in dots, as it is drawn in the status line. */
export function drawDotStage(light: Figure, isColorless: boolean, time: number, columns: number, rows: number): Run[][] {
  const holes = isColorless ? new Set(HOLES[light].filter(rgb => rgb !== undefined)) : undefined
  const stage = new Dots(columns, rows, holes)
  PLAYS[light](stage, time)

  return stage.runs()
}
