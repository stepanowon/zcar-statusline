import type { EffectLevel, Light } from '../shared/layout'
import { type Rgb, hex, ramp } from '../shared/rgb'
import { LAMP } from '../shared/scanner'
import { clamp, flameColor, hash, noise } from '../shared/scene'
import { lettersOf } from '../shared/sign'

/** The rows the figures play in above the prompt, and the fewest they fit into. */
export const STAGE_ROWS = 4
export const MIN_STAGE_ROWS = 3

/** How many figures are out at each level. */
const COUNTS: Record<EffectLevel, number> = { light: 1, normal: 2, heavy: 3, storm: 5 }

/** Everything the module that draws the stage is told; plain data, as it has to be. */
export type StageProps = {
  light: Light
  count: number
  /** Seconds of play in a second. */
  pace: number
  /** The sign's words. */
  words: string
  isColorless: boolean
}

/** The stage of a light at a level; `heat` is the light's own, 0 to 1. */
export const stageProps = (
  light: Light,
  level: EffectLevel,
  heat: number,
  words: string,
  isColorless: boolean,
): StageProps => ({
  light,
  count: COUNTS[level],
  // In steps, so that the drawing is not handed new props with every frame.
  pace: Math.round((0.5 + 1.5 * heat) * 4) / 4,
  words,
  isColorless,
})

/** An emoji or a letter, which takes a cell or two, not a dot. */
type Glyph = { text: string; width: number; color?: string }

/** Square dots, two to a cell one above the other; `up` counts from the ground. */
class Stage {
  readonly dots: (Rgb | undefined)[][]
  readonly glyphs: (Glyph | 'covered' | undefined)[][]

  constructor(
    readonly columns: number,
    readonly rows: number,
  ) {
    this.dots = Array.from({ length: rows * 2 }, () => [])
    this.glyphs = Array.from({ length: rows }, () => [])
  }

  get height() {
    return this.rows * 2
  }

  dot(x: number, up: number, color: Rgb | undefined) {
    const column = Math.floor(x)
    const row = this.height - 1 - Math.floor(up)
    if (color && column >= 0 && column < this.columns) {
      const line = this.dots[row]
      if (line) line[column] = color
    }
  }

  glyph(x: number, row: number, text: string, width: number, color?: Rgb) {
    const column = Math.floor(x)
    const line = this.glyphs[row]
    if (!line || column < 0 || column + width > this.columns) return
    if (line[column] || (width === 2 && line[column + 1])) return
    line[column] = { text, width, color: color && hex(color) }
    if (width === 2) line[column + 1] = 'covered'
  }

  /** A picture of letters that looks to the right, its lowest row at `low`. */
  picture(picture: readonly string[], x: number, low: number, isBack = false) {
    const wide = Math.max(...picture.map(row => row.length))
    picture.forEach((row, at) =>
      Array.from(row).forEach((letter, column) =>
        this.dot(
          Math.floor(x) + (isBack ? wide - 1 - column : column),
          Math.floor(low) + picture.length - 1 - at,
          PAINTS[letter],
        ),
      ),
    )
  }
}

/** What each letter of the pictures below is painted in. */
const PAINTS: Record<string, Rgb> = {
  // Eyes, dark: they are holes where there is no color.
  K: [0x2a, 0x1c, 0x18],
  W: [0xff, 0xf4, 0xe4],
  // The car.
  H: [0x6a, 0x76, 0x8c],
  B: [0x48, 0x52, 0x66],
  G: [0x7c, 0xa4, 0xc4],
  T: [0x70, 0x70, 0x7a],
  t: [0xb4, 0xbc, 0xcc],
  F: [0xff, 0xd8, 0x70],
  // The cat.
  O: [0xf2, 0x9a, 0x3e],
  D: [0xb8, 0x5e, 0x1c],
  P: [0xff, 0x7c, 0x96],
  // The puppy.
  U: [0xd2, 0x96, 0x5a],
  E: [0x8a, 0x50, 0x28],
  N: [0x6e, 0x4a, 0x48],
  // The red of a collar, a rocket or a train.
  R: [0xd8, 0x34, 0x34],
  // The penguin.
  I: [0x34, 0x46, 0x78],
  // The rocket's hull and its shade, and the coffee's mug.
  L: [0xd4, 0xdc, 0xe8],
  S: [0x8c, 0x94, 0xa8],
  // The dolphin.
  A: [0x7c, 0x8c, 0xa8],
  // The coffee and what floats on it.
  C: [0x86, 0x4a, 0x20],
  M: [0xd8, 0x9c, 0x50],
  // The train's windows, and its dome.
  Y: [0xff, 0xd0, 0x6c],
  Q: [0x5c, 0x66, 0x7c],
}
const SMOKE: Rgb = [0xa0, 0xa8, 0xb8]
const YARN: Rgb = [0xe6, 0x49, 0x80]
const TENNIS: Rgb = [0xb8, 0xd4, 0x30]
const ICE: Rgb = [0x8c, 0xc8, 0xec]
const SEA: Rgb = [0x2c, 0x74, 0xc8]
const SHALLOWS: Rgb = [0x5a, 0xa0, 0xe6]
const FOAM: Rgb = [0xc4, 0xe4, 0xfa]
const WAX: Rgb = [0xd8, 0xc8, 0xa8]
const STAR: Rgb = [0xd9, 0xa8, 0x30]
const PARTY: readonly Rgb[] = [
  [0xe6, 0x49, 0x80],
  [0x2f, 0x9e, 0x44],
  [0x1c, 0x7e, 0xd6],
  [0xe8, 0xa3, 0x17],
  [0x9c, 0x5f, 0xd6],
]

type Rider = {
  /** The left column of its picture. */
  x: number
  /** Whether it is on its way back, to the left. */
  isBack: boolean
  /** Columns behind it, seen from where it goes: 1 is right behind its tail. */
  behind: (distance: number) => number
  /** Columns before it: 1 is right before its nose. */
  ahead: (distance: number) => number
  /** How far it has come. */
  gone: number
}

/**
 * `count` figures in a row that cross the stage, then come back the other way.
 * `path` tells how far one has come once it is `along`, for those that do not
 * go evenly; it has to rise, and `length` is where it leaves the stage.
 */
function ride(
  { columns }: Stage,
  distance: number,
  width: number,
  count: number,
  { gap = 8, path = (along: number) => along, length = columns + width } = {},
): Rider[] {
  const spacing = width + gap
  const lap = length + (count - 1) * spacing
  const isBack = Math.floor(distance / lap) % 2 === 1

  return Array.from({ length: count }, (_, i) => {
    const gone = path((distance % lap) - i * spacing)
    const x = Math.floor(isBack ? columns - gone : gone - width)

    return {
      x,
      isBack,
      gone,
      behind: (far: number) => (isBack ? x + width - 1 + far : x - far),
      ahead: (far: number) => (isBack ? x - far : x + width - 1 + far),
    }
  })
}

/** Time that goes in fits and starts, for what stops and runs on again. */
const inBursts = (time: number, beat: number) => time + (0.95 * Math.sin(time * beat)) / beat
/** How fast that goes: 0 as it stops, 1 at its fastest. */
const burstAt = (time: number, beat: number) => (1 + Math.cos(time * beat)) / 2

/** Which of `many` drawings is shown after `steps`, which is below 0 before the entrance. */
const turnOf = (steps: number, many: number) => ((Math.floor(steps) % many) + many) % many

type Play = (stage: Stage, time: number, count: number, words: string) => void

const CAR = [
  '      HHHHHHH     ',
  '     HGGHGGGH     ',
  ' BBBBBBBBBBBBBBB  ',
  'RBBBBBBBBBBBBBBBBF',
  'BBTTBBBBBBBTTBBBB ',
  '  TT       TT     ',
]

/** The car races by, and leaps in the middle of the stage. */
const drive: Play = (stage, time, count) => {
  for (const { x, isBack, gone, behind, ahead } of ride(stage, time * 26, 18, count, { gap: 12 })) {
    const leap = (gone - 9 - stage.columns / 2) / 16
    const up = Math.abs(leap) < 1 ? Math.round(2.4 * (1 - leap * leap)) : 0
    // The wheels turn.
    const isOdd = turnOf(gone / 2, 2) === 1
    stage.picture(
      CAR.map((row, at) => (at < 4 ? row : row.replaceAll('TT', isOdd === (at === 4) ? 'Tt' : 'tT'))),
      x,
      up,
      isBack,
    )
    // The scanner in its nose, and what the wheels throw up.
    const glow = 0.5 + 0.5 * Math.sin(time * 9)
    stage.dot(ahead(-1), up + 1, ramp(LAMP, 0.35 + 0.65 * glow))
    stage.dot(ahead(-2), up + 1, ramp(LAMP, 1 - 0.65 * glow))
    for (let i = 0; i < 5; i++) {
      if (up > 0) stage.dot(behind(1 + i), up + 1, flameColor(0.9 - 0.15 * i))
      else if (hash(Math.floor(gone / 2), i) > 0.5) stage.dot(behind(2 + i * 2), i % 2, SMOKE)
    }
  }
}

const CAT = [
  '         O  O ',
  '         OOOO ',
  '  ODODOOOOKOK ',
  '  OOOOOOOOWPW ',
  '  OWWWOOO     ',
]
const CAT_RUN = ['  O O   O O   ', '   OO  OO     ']
const CAT_LEAP = ' OO       OO  '

/** The cat stalks a ball of yarn, stops short, and leaps after it. */
const hunt: Play = (stage, time, count) => {
  const beat = 1.6
  const speed = burstAt(time, beat)
  for (const { x, isBack, gone, ahead } of ride(stage, inBursts(time, beat) * 13, 22, count)) {
    const isLeaping = speed > 0.6
    const up = isLeaping ? Math.round(((speed - 0.6) / 0.4) * 2) : 0
    const left = isBack ? x + 8 : x
    const legs = isLeaping ? CAT_LEAP : speed < 0.1 ? '  O O  O O    ' : CAT_RUN[turnOf(gone / 2, 2)]!
    stage.picture([...CAT, legs], left, up, isBack)
    // The tail stands up, and sways as the cat waits.
    const sway = speed < 0.3 ? Math.floor(time * 5) % 2 : 0
    const tail = (column: number, height: number) =>
      stage.dot(isBack ? left + 13 - column : left + column, up + height, PAINTS[height % 2 ? 'O' : 'D'])
    tail(1, 3)
    tail(1 - sway, 4)
    tail(1 - sway, 5)
    // The yarn, its thread showing how it rolls.
    const turn = turnOf(gone / 2, 4)
    for (let i = 0; i < 9; i++) {
      const [across, high] = [i % 3, Math.floor(i / 3)]
      const isThread = [0, 2, 8, 6][turn] === i
      stage.dot(ahead(across - 2), high, isThread ? PAINTS.W : YARN)
    }
    for (let i = 2; i < 5; i++) stage.dot(ahead(-1 - i), 0, YARN)
  }
}

const PUPPY = [
  '        UUU   ',
  '       EUUUU  ',
  '       EEUKUUN',
  '   UUUUREWWWW ',
  '   UUUUUUWW   ',
  '   UWWWWWU    ',
]
const PUPPY_LEGS = ['  U U   U U   ', '    UU UU     ']

/** The puppy runs after a ball that bounces ever ahead of it. */
const chase: Play = (stage, time, count) => {
  for (const { x, isBack, gone, ahead } of ride(stage, time * 18, 24, count)) {
    const step = turnOf(gone / 3, 4)
    const left = isBack ? x + 10 : x
    const up = step % 2
    stage.picture([...PUPPY, PUPPY_LEGS[step % 2]!], left, up, isBack)
    // The tail wags.
    const tail = (column: number, height: number) =>
      stage.dot(isBack ? left + 13 - column : left + column, up + height, PAINTS.U)
    tail(2, 4)
    tail(step % 2 ? 1 : 2, 5)
    if (step < 2) stage.dot(isBack ? left + 2 : left + 11, up + 2, PAINTS.P)
    const bounce = Math.abs(Math.sin(time * 3.1)) * (stage.height - 2)
    for (let i = 0; i < 4; i++) stage.dot(ahead(-(i % 2)), bounce + (i >> 1), TENNIS)
  }
}

const PENGUIN = [' IIII ', 'IIWKI ', 'IIWWOO', 'IIIWWI', 'IIWWWW', ' IWWW ']
const PENGUIN_FEET = [' OO   ', '   OO ']
const SLIDING = ['       IIII ', ' IIIIIIWKI  ', 'OIIIIIIIWWOO', 'O WWWWWWWW  ']

/** The penguin waddles in, throws itself on its belly and slides away. */
const slide: Play = (stage, time, count) => {
  const width = 12
  const middle = Math.floor(stage.columns * 0.25) + width
  const boost = 2.5
  const riders = ride(stage, time * 12, width, count, {
    path: along => (along < middle ? along : middle + (along - middle) * boost),
    length: middle + (stage.columns + width - middle) / boost,
  })
  for (const { x, isBack, gone, behind } of riders) {
    if (gone >= middle) {
      stage.picture(SLIDING, x, 0, isBack)
      for (let i = 0; i < 6; i++) {
        stage.dot(behind(1 + i * 2), hash(Math.floor(gone), i) * (3 - i / 2), ICE)
      }
      continue
    }
    const step = turnOf(gone / 2, 2)
    const left = x + 3
    stage.picture([PENGUIN_FEET[step]!], left, 0, isBack)
    // It leans from one foot to the other.
    stage.picture(PENGUIN.slice(3), left, 1, isBack)
    stage.picture(PENGUIN.slice(0, 3), left + (step ? 1 : 0), 4, isBack)
    stage.dot(left + (step ? -1 : 6), 3, PAINTS.I)
  }
}

const ROCKET = ['RRR          ', ' RLLLLLLLR   ', 'SLLLLLLGLRRR ', ' RSSSSSSSR   ', 'RRR          ']

/** The rocket weaves among the stars on its flame. */
const fly: Play = (stage, time, count) => {
  for (let i = 0; i < stage.columns / 9; i++) {
    const x = (((hash(i, 5) * stage.columns - time * (3 + 5 * hash(i, 6))) % stage.columns) + stage.columns) % stage.columns
    const isBright = Math.sin(time * 3 + i * 2) > 0
    stage.glyph(x, Math.floor(hash(i, 7) * stage.rows), isBright ? '+' : '·', 1, STAR)
  }
  ride(stage, time * 24, 13, count, { gap: 14 }).forEach(({ x, isBack, gone, behind }, i) => {
    const room = stage.height - ROCKET.length
    const up = Math.round((room / 2) * (1 + Math.sin(gone / 11 + i)))
    stage.picture(ROCKET, x, up, isBack)
    const long = 6 + 4 * noise(time * 9, i)
    for (let far = 1; far < long; far++) {
      const half = far < long / 2 ? 1 : 0
      for (let off = -half; off <= half; off++) {
        stage.dot(behind(far - 1), up + 2 + off, flameColor(clamp(1 - far / long - 0.2 * Math.abs(off) + 0.15)))
      }
    }
  })
}

const ENGINE = ['     K  Q ', 'QQQQ Y  Q ', 'RYYR RRRRR', 'RRRRRRRRRR', ' T T T T T']
const COACH = ['          ', 'QQQQQQQQQ ', 'RYYRYYRYR ', 'RRRRRRRRRQ', ' T T  T T ']

/** The train passes with more coaches the more there is to see, under its smoke. */
const haul: Play = (stage, time, count) => {
  const picture = ENGINE.map((row, at) => COACH[at]!.repeat(count + 1) + row.replace('K', ' '))
  const width = picture[0]!.length
  for (const { x, isBack, gone, ahead } of ride(stage, time * 18, width, 1)) {
    const isOdd = turnOf(gone / 2, 2) === 1
    stage.picture(
      picture.map((row, at) =>
        at < 4 ? row : row.replace(/T/g, (_, column: number) => ((column >> 1) % 2 === Number(isOdd) ? 't' : 'T')),
      ),
      x,
      0,
      isBack,
    )
    // The puffs stay where they left the chimney, rise and thin out.
    for (let i = 0; i < 9; i++) {
      const far = i * 4 + (gone % 4)
      const up = 5 + Math.min(2, far / 7)
      stage.dot(ahead(-2 - far), up, SMOKE)
      if (far < 22) stage.dot(ahead(-3 - far), up, SMOKE)
      if (far > 6 && far < 16) stage.dot(ahead(-2 - far), up + 1, SMOKE)
    }
  }
}

const DOLPHIN = ['    A      ', 'A  AAAAAA  ', 'AAAAAAAAKA ', 'A   WWWWWAA']

/** Waves roll along, and dolphins leap out of them. */
const surf: Play = (stage, time, count) => {
  for (let i = 0; i < count; i++) {
    const beat = time * 0.45 + i / count
    const age = beat % 1
    const isBack = (Math.floor(beat) + i) % 2 === 1
    const start = hash(Math.floor(beat), i + 3) * Math.max(1, stage.columns - 40)
    const x = isBack ? start + 29 * (1 - age) : start + 29 * age
    const up = -5 + (stage.height + 1) * Math.sin(age * Math.PI)
    // Its nose points the way it goes: up, then down.
    const tilt = Math.cos(age * Math.PI) * 1.4
    DOLPHIN.forEach((row, at) =>
      Array.from(row).forEach((letter, column) =>
        stage.dot(
          Math.floor(x) + (isBack ? 10 - column : column),
          Math.round(up + 3 - at + tilt * (column / 5 - 1)),
          PAINTS[letter],
        ),
      ),
    )
  }
  for (let x = 0; x < stage.columns; x++) {
    const level = 2 + 1.1 * Math.sin(x / 6 - time * 2.4) + 0.6 * Math.sin(x / 2.7 - time * 3.7)
    const top = Math.max(0, Math.round(level))
    for (let up = 0; up <= top; up++) {
      stage.dot(x, up, up < top ? SEA : level > 2.8 ? FOAM : SHALLOWS)
    }
  }
}

/** Fires run to and fro along the ground, and leave embers behind. */
const blaze: Play = (stage, time, count) => {
  for (let i = 0; i < count; i++) {
    const phase = time * (0.55 + 0.08 * i) + i * 2.1
    const reach = stage.columns / 2 - 6
    const middle = stage.columns / 2 + reach * Math.sin(phase)
    const lean = Math.cos(phase)
    for (let across = -6; across <= 6; across++) {
      const edge = 1 - (Math.abs(across) / 6.5) ** 1.6
      const high = stage.height * edge * (0.65 + 0.5 * noise(time * 7 + across * 0.7, i))
      for (let up = 0; up < high; up++) {
        // The flames trail behind.
        stage.dot(middle + across - lean * up * 0.7, up, flameColor(clamp(1.05 * edge - 0.55 * (up / high) + 0.1)))
      }
    }
    for (let far = 0; far < 6; far++) {
      const row = Math.floor(hash(Math.floor(time * 4) + far, i) * stage.rows)
      stage.glyph(middle - Math.sign(lean) * (9 + far * 3), row, far < 3 ? '*' : '·', 1, flameColor(0.6 - 0.07 * far))
    }
  }
}

/** One flame hops along a row of candles: it lights them, and on its way back puts them out. */
const kindle: Play = (stage, time, count) => {
  const spacing = Math.max(7, 19 - 3 * count)
  const candles = Math.max(2, Math.floor(stage.columns / spacing))
  const margin = Math.floor((stage.columns - (candles - 1) * spacing) / 2)
  const hops = candles - 1
  const along = (time * 1.7) % (2 * hops)
  const isBack = along >= hops
  const place = isBack ? 2 * hops - along : along
  const flame = (x: number, low: number, seed: number) => {
    const isTall = noise(time * 6, seed) > 0
    stage.dot(x, low, flameColor(0.75))
    stage.dot(x, low + 1, flameColor(1))
    stage.dot(x + (isTall ? 0 : 1), low + 2, flameColor(0.5))
    stage.dot(x + 1, low, flameColor(0.75))
    stage.dot(x + 1, low + 1, flameColor(0.8))
  }
  for (let i = 0; i < candles; i++) {
    const x = margin + i * spacing
    for (let up = 0; up < 3; up++) {
      stage.dot(x, up, WAX)
      stage.dot(x + 1, up, WAX)
    }
    if (i <= place - 0.5) flame(x, 3, i)
  }
  const hop = place - Math.floor(place)
  flame(margin + place * spacing, 3 + (stage.height - 6) * Math.sin(hop * Math.PI), 99)
}

const MUG = ['LMMMMMML  ', 'LCCCCCCLLL', 'LCCCCCCL L', 'LCCCCCCLLL', ' LLLLLL   ']

/** The coffee is slid along the bar: it stops, steams, and is slid on. */
const serve: Play = (stage, time, count) => {
  const beat = 1.3
  const speed = burstAt(time, beat)
  ride(stage, inBursts(time, beat) * 15, 10, count, { gap: 12 }).forEach(({ x, isBack, behind }, i) => {
    stage.picture(MUG, x, 0)
    // It sloshes back as it sets off.
    if (speed > 0.6) stage.dot(isBack ? x + 6 : x + 1, 5, PAINTS.M)
    for (let wisp = 0; wisp < 3; wisp++) {
      for (let up = 0; up < stage.height - 5; up++) {
        const curl = Math.sin(up * 1.3 - time * 4 + wisp * 2 + i)
        const drift = speed * (up + 1) * 2 * (isBack ? 1 : -1)
        stage.dot(x + 2 + wisp * 2 + curl + drift, 5 + up, SMOKE)
      }
    }
    if (speed > 0.5) for (let far = 2; far < 9; far += 2) stage.dot(behind(far), far % 3, SMOKE)
  })
}

const FISH = [' O   OLO  ', ' OO OOLOKO', '  OOOOLOOO', ' OO  OLO  ']
const TURNED_FISH = ['     OLO  ', '  OOOOLOKO', ' OOOOOLOOO', '     OLO  ']

/** Bubbles that wobble their way up. */
function bubble(stage: Stage, time: number, many: number) {
  for (let i = 0; i < many; i++) {
    const beat = time * (0.25 + 0.1 * hash(i, 11)) + hash(i, 12)
    const age = beat % 1
    const x = hash(Math.floor(beat), i + 20) * stage.columns + Math.sin(time * 2 + i)
    stage.glyph(x, Math.floor((1 - age) * stage.rows), age < 0.4 ? '·' : age < 0.75 ? 'o' : 'O', 1, SHALLOWS)
  }
}

/** Fish swim past each other, up and down as they go. */
const swim: Play = (stage, time, count) => {
  bubble(stage, time, 3 + 3 * count)
  for (let i = 0; i < count * 2; i++) {
    const lap = stage.columns + 14
    const gone = time * (9 + 5 * hash(i, 2)) + (i * lap) / (count * 2)
    const isBack = i % 2 === 1
    const along = (gone % lap) - 10
    const up = (stage.height - 4) * (0.5 + 0.5 * Math.sin(time * 1.1 + i * 2.3))
    stage.picture(Math.floor(gone / 3) % 2 ? FISH : TURNED_FISH, isBack ? stage.columns - 10 - along : along, Math.round(up), isBack)
  }
}

const SCHOOL = ['🐠', '🐟', '🐡']

/** The emoji fish swim by to the left, the way they look. */
const school: Play = (stage, time, count) => {
  for (let i = 0; i < count * 3; i++) {
    const lap = stage.columns + 6
    const gone = time * (6 + 6 * hash(i, 2)) + (i * lap) / (count * 3)
    const row = (stage.rows - 1) * (0.5 + 0.5 * Math.sin(time * 0.9 + i * 1.9))
    stage.glyph(stage.columns - (gone % lap), Math.round(row), SCHOOL[i % 3]!, 2)
  }
  bubble(stage, time, 3 + 3 * count)
}

/** The scanner's light sweeps the whole stage, its glow behind it. */
const sweep: Play = (stage, time, count) => {
  const reach = stage.columns - 1
  const tail = Math.min(34, stage.columns / 2)
  // Where two lights meet, the brighter one is seen.
  const levels: number[] = []
  for (let i = 0; i < count; i++) {
    const passed = time * 48 + (i * 2 * reach) / count
    for (let far = Math.floor(tail); far >= 0; far--) {
      const at = Math.max(0, passed - far) % (2 * reach)
      const x = at < reach ? at : 2 * reach - at
      const level = (1 - far / tail) ** 1.7
      const column = Math.floor(x)
      levels[column] = Math.max(levels[column] ?? 0, level)
    }
  }
  levels.forEach((level, x) => {
    if (level < 0.06) return
    const half = level > 0.55 ? 2 : 1
    for (let up = -half; up < half; up++) stage.dot(x, stage.height / 2 + up, ramp(LAMP, level))
  })
}

/** The sign's words dance by, each letter on its own beat. */
const dance: Play = (stage, time, count, words) => {
  const letters = lettersOf(words)
  const long = letters.reduce((sum, { columns }) => sum + columns, 0)
  const lap = Math.max(stage.columns + long, count * (long + 6))
  for (let i = 0; i < count; i++) {
    let x = stage.columns - ((time * 12 + (i * lap) / count) % lap)
    letters.forEach(({ segment, columns }, at) => {
      const row = ((stage.rows - 1) / 2) * (1 + Math.sin(time * 4 - at * 0.55))
      if (segment.trim()) stage.glyph(x, Math.round(row), segment, columns, PARTY[(at + i) % PARTY.length])
      x += columns
    })
  }
}

const PLAYS: Record<Light, Play> = {
  scanner: sweep,
  kitt: drive,
  fire: blaze,
  candle: kindle,
  wave: surf,
  rocket: fly,
  penguin: slide,
  cat: hunt,
  puppy: chase,
  coffee: serve,
  fish: swim,
  'emoji-fish': school,
  train: haul,
  sign: dance,
}

export type Run = { text: string; color?: string; back?: string }

/** Without color the dark dots, as the eyes, are left out to be seen at all. */
const isDark = ([red, green, blue]: Rgb) => red + green + blue < 0x80

/** The stage after `time` seconds of play: rows of runs, each as wide as it. */
export function drawStage(
  { light, count, words, isColorless }: Omit<StageProps, 'pace'>,
  time: number,
  columns: number,
  rows: number,
): Run[][] {
  const stage = new Stage(columns, rows)
  PLAYS[light](stage, time, count, words)

  return Array.from({ length: rows }, (_, row) => {
    const runs: Run[] = []
    const add = (text: string, color?: string, back?: string) => {
      const last = runs[runs.length - 1]
      if (last && last.color === color && last.back === back) last.text += text
      else runs.push({ text, color, back })
    }
    const seen = (line: number, column: number) => {
      const rgb = stage.dots[line]![column]

      return rgb && !(isColorless && isDark(rgb)) ? hex(rgb) : undefined
    }
    for (let column = 0; column < columns; column++) {
      const [top, low] = [seen(row * 2, column), seen(row * 2 + 1, column)]
      const glyph = stage.glyphs[row]![column]
      const isFree = !top && !low
      if (glyph && glyph !== 'covered' && isFree) {
        const isWhole =
          glyph.width === 1 || !(seen(row * 2, column + 1) || seen(row * 2 + 1, column + 1))
        if (isWhole) {
          add(glyph.text, isColorless ? undefined : glyph.color)
          column += glyph.width - 1
          continue
        }
      }
      if (isFree) add(' ')
      else if (isColorless) add(top && low ? '█' : top ? '▀' : '▄')
      else if (top && low) add('▀', top, low)
      else add(top ? '▀' : '▄', top ?? low)
    }

    return runs
  })
}
