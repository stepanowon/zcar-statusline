import type { Light } from '../shared/layout'
import { type Rgb, hex } from '../shared/rgb'
import { clamp, hash, noise } from '../shared/scene'
import { lettersOf } from '../shared/sign'
import { burstAt, inBursts, ride, turnOf, visit } from './ride'
import { type Run, drawDotStage } from './stage-dots'

/** The rows the effect takes above the prompt, how to turn it off in the last. */
export const EFFECT_ROWS = 8
export const HINT_ROWS = 1
/** The fewest it fits into: the tallest pictures take five; what is above is for leaps and smoke. */
export const MIN_EFFECT_ROWS = 5 + HINT_ROWS

/** Everything the module that draws the stage is told; plain data, as it has to be. */
export type StageProps = {
  light: Light
  /** The sign's words. */
  words: string
  isColorless: boolean
}

/** What a letter turns into as a picture looks the other way. */
const MIRRORED: Record<string, string> = Object.fromEntries(
  ['/\\', '()', '[]', '{}', '<>', "`'"].flatMap(([one, other]) => [
    [one, other],
    [other, one],
  ]),
)

type Look = {
  /** Whether it looks to the left; the pictures look to the right. */
  isBack?: boolean
  /** Whether it keeps a cell clear on either side, for its outline not to run into another's. */
  isApart?: boolean
}

/** What stands in a cell; the second cell of a wide letter is covered by it. */
type Cell = { text: string; color?: Rgb } | 'covered'

/** A letter to a cell; `up` counts the rows from the ground. */
class Canvas {
  readonly cells: (Cell | undefined)[][]

  constructor(
    readonly columns: number,
    readonly rows: number,
  ) {
    this.cells = Array.from({ length: rows }, () => [])
  }

  put(x: number, up: number, text: string) {
    const row = this.cells[this.rows - 1 - Math.floor(up)]
    if (!row) return
    Array.from(text).forEach((letter, i) => {
      const column = Math.floor(x) + i
      if (column >= 0 && column < this.columns) row[column] = { text: letter }
    })
  }

  /** A letter that may be two cells wide, where there is room for all of it. */
  glyph(x: number, up: number, text: string, width: number, color?: Rgb) {
    const row = this.cells[this.rows - 1 - Math.floor(up)]
    const column = Math.floor(x)
    if (!row || column < 0 || column + width > this.columns) return
    if (row[column] || (width === 2 && row[column + 1])) return
    row[column] = { text, color }
    if (width === 2) row[column + 1] = 'covered'
  }

  /** A dot of the background, where it touches nothing to its left or right. */
  speck(x: number, up: number, text: string) {
    const row = this.cells[this.rows - 1 - Math.floor(up)]
    const column = Math.floor(x)
    if (row && !row[column - 1] && !row[column] && !row[column + 1]) this.put(x, up, text)
  }

  /** A picture whose lowest row is at `low`; it hides what is behind it, up to its outline. */
  picture(picture: readonly string[], x: number, low: number, { isBack, isApart }: Look = {}) {
    const wide = Math.max(...picture.map(row => row.length))
    picture.forEach((row, at) => {
      const seen = isBack ? Array.from(row.padEnd(wide)).reverse() : Array.from(row)
      const start = seen.findIndex(letter => letter !== ' ')
      const end = seen.findLastIndex(letter => letter !== ' ')
      if (start < 0) return
      const up = Math.floor(low) + picture.length - 1 - at
      for (let i = start; i <= end; i++) {
        const letter = seen[i]!
        this.put(Math.floor(x) + i, up, isBack ? (MIRRORED[letter] ?? letter) : letter)
      }
      if (isApart) for (const i of [start - 1, end + 1]) this.put(Math.floor(x) + i, up, ' ')
    })
  }
}

type Play = (canvas: Canvas, time: number, words: string) => void

/** What a wheel or a ball shows as it turns; a picture has an `@` for it. */
const SPIN = ['|', '/', '-', '\\']
const spun = (picture: readonly string[], gone: number) =>
  picture.map(row => row.replaceAll('@', SPIN[turnOf(gone / 2, 4)]!))

const CAR = [
  '          ___________         ',
  '      ___/   |   |   \\____    ',
  '  ___/_______|___|________`-. ',
  ' [__  .-.          .-.       >',
  "    `-(@)----------(@)------' ",
]

/** The car races by, and leaps in the middle of the stage. */
const drive: Play = (canvas, time) => {
  const width = 30
  const { x, isBack, gone, behind, ahead } = ride(canvas.columns, time * 26, width)
  const leap = (gone - width / 2 - canvas.columns / 2) / 18
  const up = Math.abs(leap) < 1 ? Math.round((canvas.rows - CAR.length) * (1 - leap * leap)) : 0
  canvas.picture(spun(CAR, gone), x, up, { isBack })
  // The scanner in its nose goes to and fro.
  const lamp = Math.abs(turnOf(time * 12, 8) - 4)
  for (let i = 0; i < 5; i++) {
    canvas.put(ahead(-1 - i), up + 1, i === lamp ? '#' : '=')
  }
  for (let i = 0; i < 6; i++) {
    if (up > 0) canvas.put(behind(i), up + 1, '=~-'[i >> 1]!)
    else if (hash(Math.floor(gone / 2), i) > 0.5) canvas.put(behind(1 + i * 2), i % 2, i < 3 ? 'o' : '.')
  }
}

/** As in the status line: its ears stand at the corners of its head, and its front legs are right below. */
const CAT = [
  ' _          |\\_v_/|',
  '( \\         | o o |',
  ' \\ \\________(_=^=_)',
]
const CAT_WAITS = ['  | |-------| || | ', '  (")       (")(") ']
const CAT_RUNS = [
  [' / /--------\\ \\\\ \\ ', '(")          (")(")'],
  ['   \\ \\-----/ // /  ', '    (")   (")(")   '],
]
/** A ball two rows high. */
const BALL = [' _ ', '(@)']

/** The cat stalks a ball of yarn, stops short, and leaps after it. */
const hunt: Play = (canvas, time) => {
  const beat = 1.6
  const speed = burstAt(time, beat)
  const width = 30
  const { x, isBack, gone } = ride(canvas.columns, inBursts(time, beat) * 13, width)
  const up = speed > 0.6 ? Math.round(((speed - 0.6) / 0.4) * (canvas.rows - 5)) : 0
  const isWaiting = speed < 0.15
  const step = turnOf(gone / 4, 2)
  // The tail sways as the cat waits.
  const isSwaying = speed < 0.3 && turnOf(time * 4, 2) === 1
  const place = isBack ? x + 11 : x
  const body = isSwaying ? ['_ ' + CAT[0]!.slice(2), ...CAT.slice(1)] : CAT
  const legs = isWaiting ? CAT_WAITS : CAT_RUNS[step]!
  canvas.picture([...body, ...legs], place, up, { isBack })
  canvas.picture(spun(BALL, gone), isBack ? x : x + 27, 0, { isBack })
  // The thread it leaves behind.
  canvas.put(isBack ? x + 3 : x + 23, 0, '~~~~')
}

const PUPPY = [
  '            ,-.__  ',
  '  /        /| o  \\@',
  '  \\_______/ |_|___/',
  '  (          )  U  ',
]
const PUPPY_LEGS = ['  /_/-----\\_\\', '   \\_\\---/_/']

/** The puppy runs after a ball that bounces ever ahead of it. */
const chase: Play = (canvas, time) => {
  const width = 30
  const { x, isBack, gone } = ride(canvas.columns, time * 18, width)
  const step = turnOf(gone / 4, 2)
  const isWagging = turnOf(time * 6, 2) === 1
  const body = PUPPY.map((row, at) => (at === 1 && isWagging ? row.replace('  /', ' \\ ') : row))
  canvas.picture([...body, PUPPY_LEGS[step]!], isBack ? x + 11 : x, Math.min(step, canvas.rows - 5), { isBack })
  const bounce = Math.round(Math.abs(Math.sin(time * 3.1)) * (canvas.rows - BALL.length))
  canvas.picture(spun(BALL, gone), isBack ? x : x + 27, bounce, { isBack })
}

const PENGUIN = ['   .--.  ', '   | o_> ', '  /|   \\ ', ' ( |   | ']
const PENGUIN_FEET = ["  `-^--^'", "  `^--^-'"]
const SLIDING = ['    _______.--.  ', " .-'  \\\\     o_> ", "<_____________.' "]

/** The penguin waddles in, throws itself on its belly and slides away. */
const slide: Play = (canvas, time) => {
  const width = 17
  const middle = Math.floor(canvas.columns * 0.3) + width
  const boost = 2.5
  const { x, isBack, gone, behind } = ride(canvas.columns, time * 11, width, {
    path: along => (along < middle ? along : middle + (along - middle) * boost),
    length: middle + (canvas.columns + width - middle) / boost,
  })
  const look = { isBack }
  if (gone >= middle) {
    canvas.picture(SLIDING, x, 0, look)
    for (let i = 0; i < 7; i++) {
      canvas.put(behind(1 + i * 2), hash(Math.floor(gone), i) * (3 - i / 3), i % 2 ? "'" : '*')
    }
    return
  }
  // It leans from one foot to the other.
  const step = turnOf(gone / 2, 2)
  canvas.picture([PENGUIN_FEET[step]!], x + 4, 0, look)
  canvas.picture(PENGUIN.slice(2), x + 4, 1, look)
  canvas.picture(PENGUIN.slice(0, 2), x + 4 + step, 3, look)
}

const ROCKET = [
  ' |\\              ',
  ' | \\----------.  ',
  '[|   (o)  (o)  > ',
  " | /----------'  ",
  ' |/              ',
]

/** Stars that twinkle behind what is there already, and pass by to the left at this pace. */
function twinkle(canvas: Canvas, time: number, pace: number) {
  const { columns, rows } = canvas
  for (let i = 0; i < columns / 7; i++) {
    const x = turnOf(hash(i, 5) * columns - time * pace * (3 + 5 * hash(i, 6)), columns)
    canvas.speck(x, hash(i, 7) * rows, Math.sin(time * 3 + i * 2) > 0 ? '+' : '.')
  }
}

/** The rocket weaves among the stars on its flame. */
const fly: Play = (canvas, time) => {
  const { columns, rows } = canvas
  const { x, isBack, gone, behind } = ride(columns, time * 24, 17)
  const up = Math.round(((rows - ROCKET.length) / 2) * (1 + Math.sin(gone / 11)))
  canvas.picture(ROCKET, x, up, { isBack })
  for (const off of [-1, 0, 1]) {
    const long = (off === 0 ? 8 : 3) + 4 * noise(time * 9, off + 1)
    for (let far = 0; far < long; far++) {
      const level = 1 - far / long
      const letter = level > 0.66 ? '#' : level > 0.33 ? '=' : '-'
      canvas.put(behind(far + (off === 0 ? 1 : 0)), up + 2 + off, letter)
    }
  }
  twinkle(canvas, time, 1)
}

/** An owl on its branch, as it looks to the left, ahead and to the right. */
const OWL = [
  ['  /\\_____/\\  ', ' ((O) (O)  ) ', ' (   V     ) ', ' /(  ~~~  )\\ ', '  `--"-"--\'  '],
  ['  /\\_____/\\  ', ' ( (O) (O) ) ', ' (    V    ) ', ' /(  ~~~  )\\ ', '  `--"-"--\'  '],
  ['  /\\_____/\\  ', ' (  (O) (O)) ', ' (     V   ) ', ' /(  ~~~  )\\ ', '  `--"-"--\'  '],
]
/**
 * Its left wing, up, level and down, beside its face from a row above the ears to
 * one below the feet. The face has to stay as large as it is on the branch, and
 * the wings round and full of feathers: with a small head it is a bat or a pigeon.
 */
const OWL_WINGS = [
  [
    '  .--.    ',
    " (::::'-. ",
    "  \\::::::'",
    "   '-.::::",
    "      '-._",
    '          ',
  ],
  [
    '          ',
    '          ',
    ' .--------',
    '(:::::::::',
    " '-'-'-'-'",
    '          ',
  ],
  [
    '          ',
    '          ',
    '     .----',
    "  .-':::::",
    ' (:::::.-\'',
    "  '-'-'   ",
  ],
]
const mirrored = (row: string) => Array.from(row, letter => MIRRORED[letter] ?? letter).reverse().join('')
/** On the wing with its face to us, looking to the right, where it goes. */
const OWL_FLIES = OWL_WINGS.map(wing => {
  const [ears, eyes, beak, , feet] = OWL[2]!.map(row => row.slice(1, -1))

  return ['', ears, eyes, beak, feet, ''].map((face = '', at) =>
    `${wing[at]}${face.padEnd(11)}${mirrored(wing[at]!)}`,
  )
})
/** A slow stroke, up, level and down, and a glide after it. */
const STROKES = [0, 1, 2, 1, 1, 1]
const STROKE_PACE = 6
/** The columns to each side of its middle, wings out. */
const OWL_REACH = 15
/** Where it looks while it sits, one after the other, and for how long each. */
const GLANCES = [1, 0, 0, 1, 2, 2, 1]
const GLANCE_SECONDS = 0.7
const BRANCH = '-'.repeat(33)

/** The owl flies in under the stars, looks about from a branch, and flies off. */
const perch: Play = (canvas, time) => {
  const { columns, rows } = canvas
  const middle = Math.floor(columns / 2)
  canvas.put(middle - (BRANCH.length >> 1), 0, BRANCH)

  const { sat, off, share, isBack } = visit(time, 24, middle + OWL_REACH + 1, GLANCES.length * GLANCE_SECONDS)
  if (sat !== undefined) {
    const owl = OWL[GLANCES[Math.floor(sat / GLANCE_SECONDS)]!]!
    // It blinks now and then.
    const isBlinking = sat % (3 * GLANCE_SECONDS) > 3 * GLANCE_SECONDS - 0.2
    canvas.picture(isBlinking ? owl.map(row => row.replaceAll('O', '-')) : owl, middle - 6, 0)
  } else {
    const up = Math.round(Math.max(0, rows - 6) * Math.sin((share * Math.PI) / 2))
    canvas.picture(OWL_FLIES[STROKES[turnOf(time * STROKE_PACE, STROKES.length)]!]!, middle + off - OWL_REACH, up, { isBack })
  }
  twinkle(canvas, time, 0)
}

const ENGINE = [
  ' ______     __      ',
  ' | __ |  _  )(      ',
  ' ||__||_( )_||___   ',
  '=|              o|> ',
  '  (@)-(@)--(@)-(@)\\\\',
]
const COACH = [
  '                ',
  ' ______________ ',
  ' | []  []  [] | ',
  '=|____________|=',
  '  (@)------(@)  ',
]

/** The train passes under its smoke. */
const haul: Play = (canvas, time) => {
  const picture = ENGINE.map((row, at) => COACH[at]!.repeat(2) + row)
  const width = picture[0]!.length
  const { x, isBack, gone, ahead } = ride(canvas.columns, time * 18, width)
  canvas.picture(spun(picture, gone), x, 0, { isBack })
  // The puffs stay where they left the chimney, rise and thin out.
  const steps = isBack ? Math.ceil(gone) : Math.floor(gone)
  for (let i = 0; i < 9; i++) {
    const far = i * 5 + (steps % 5)
    canvas.put(ahead(-7 - far), 5 + Math.min(1, far / 12), far < 8 ? 'o' : far < 26 ? 'O' : '.')
    if (far > 6 && far < 30) canvas.put(ahead(-9 - far), 5 + Math.min(1, far / 16), 'o')
  }
}

const DOLPHIN = ['       _/|___    ', " \\\\_.-'     o'-. ", ' //-.______,___=>']

/** Waves roll along, and a dolphin leaps out of them. */
const surf: Play = (canvas, time) => {
  const { columns, rows } = canvas
  const beat = time * 0.4
  const age = beat % 1
  const isBack = Math.floor(beat) % 2 === 1
  const start = hash(Math.floor(beat), 3) * Math.max(1, columns - 47)
  const x = start + 30 * (isBack ? 1 - age : age)
  canvas.picture(DOLPHIN, x, Math.round(-3 + rows * Math.sin(age * Math.PI)), { isBack })
  for (let column = 0; column < columns; column++) {
    const level = 1 + 0.7 * Math.sin(column / 6 - time * 2.4) + 0.4 * Math.sin(column / 2.7 - time * 3.7)
    const top = Math.max(0, Math.round(level))
    for (let up = 0; up <= top; up++) {
      const isGap = (column + up * 2 + Math.floor(time * 3)) % 4 === 0
      canvas.put(column, up, up === top ? (level > 1.6 ? '^' : '~') : isGap ? ' ' : '~')
    }
  }
}

const HEAT = '.:^*%#'

/** A fire runs to and fro along the ground, and leaves embers behind. */
const blaze: Play = (canvas, time) => {
  const { columns, rows } = canvas
  const phase = time * 0.55
  const middle = columns / 2 + (columns / 2 - 10) * Math.sin(phase)
  const lean = Math.cos(phase)
  for (let far = 0; far < 7; far++) {
    const up = hash(Math.floor(time * 4) + far, 0) * rows
    canvas.put(middle - Math.sign(lean) * (12 + far * 3), up, far < 3 ? '*' : '.')
  }
  for (let across = -10; across <= 10; across++) {
    const edge = 1 - (Math.abs(across) / 10.5) ** 1.6
    const high = rows * edge * (0.7 + 0.5 * noise(time * 7 + across * 0.6, 0))
    for (let up = 0; up < high; up++) {
      const level = clamp(1.05 * edge - 0.6 * (up / high) + 0.1)
      // The flames trail behind.
      canvas.put(middle + across - lean * up * 1.3, up, HEAT[Math.min(5, Math.floor(level * 6))]!)
    }
  }
}

const CANDLE = [' _i_ ', ' | | ', ' |_| ']

/** One flame hops along a row of candles: it lights them, and on its way back puts them out. */
const kindle: Play = (canvas, time) => {
  const spacing = 13
  const candles = Math.max(2, Math.floor(canvas.columns / spacing))
  const margin = Math.floor((canvas.columns - (candles - 1) * spacing - 5) / 2)
  const hops = candles - 1
  const along = (time * 1.7) % (2 * hops)
  const place = along >= hops ? 2 * hops - along : along
  const flame = (x: number, low: number, seed: number) => {
    canvas.put(x + 2, low + 1, noise(time * 6, seed) > 0.5 ? ')' : '(')
    canvas.put(x + 1, low, '(')
    canvas.put(x + 2, low, '*')
    canvas.put(x + 3, low, ')')
  }
  for (let i = 0; i < candles; i++) {
    const x = margin + i * spacing
    canvas.picture(CANDLE, x, 0)
    if (i <= place - 0.5) flame(x, 3, i)
  }
  const hop = place - Math.floor(place)
  flame(margin + place * spacing, 3 + Math.round((canvas.rows - 5) * Math.sin(hop * Math.PI)), 99)
}

const MUG = ['.-------.   ', '|~~~~~~~|--.', '|       |  |', "'._____.'--'"]

/** The coffee is slid along the bar: it stops, steams, and is slid on. */
const serve: Play = (canvas, time) => {
  const beat = 1.3
  const speed = burstAt(time, beat)
  const { x, isBack, behind } = ride(canvas.columns, inBursts(time, beat) * 15, 12)
  canvas.picture(MUG, x, 0)
  for (let wisp = 0; wisp < 3; wisp++) {
    for (let up = 0; up < canvas.rows - MUG.length; up++) {
      const isLeft = Math.sin(up * 1.6 - time * 4 + wisp * 2) > 0
      const drift = speed * (up + 1) * 2 * (isBack ? 1 : -1)
      canvas.put(x + 2 + wisp * 2 + drift, MUG.length + up, isLeft ? '(' : ')')
    }
  }
  if (speed > 0.5) for (let far = 2; far < 11; far += 2) canvas.put(behind(far), far % 3, '-')
}

const FISH = [
  ['    ,-/\\-.  ', ' |\\/ ))  o\\ ', ' |/\\__vv__/ '],
  ['    ,-/\\-.  ', '  \\/ ))  o\\ ', '  /\\__vv__/ '],
]
const FISH_COUNT = 3

/** Bubbles that wobble their way up, behind what is there already. */
function bubble(canvas: Canvas, time: number) {
  const { columns, rows } = canvas
  for (let i = 0; i < 9; i++) {
    const beat = time * (0.25 + 0.1 * hash(i, 11)) + hash(i, 12)
    const age = beat % 1
    const x = hash(Math.floor(beat), i + 20) * columns + Math.sin(time * 2 + i)
    canvas.speck(x, age * rows, age < 0.4 ? '.' : age < 0.75 ? 'o' : 'O')
  }
}

/** Fish swim past each other among bubbles, up and down as they go. */
const swim: Play = (canvas, time) => {
  const { columns, rows } = canvas
  for (let i = 0; i < FISH_COUNT; i++) {
    const lap = columns + 14
    const gone = time * (9 + 4 * hash(i, 2)) + (i * lap) / FISH_COUNT
    const isBack = i % 2 === 1
    const along = (gone % lap) - 12
    const up = (rows - 3) * (0.5 + 0.5 * Math.sin(time * 0.9 + i * 2.3))
    canvas.picture(FISH[turnOf(gone / 3, 2)]!, isBack ? columns - 12 - along : along, Math.round(up), { isBack, isApart: true })
  }
  bubble(canvas, time)
}

/** The scanner's light sweeps the whole stage in its housing, its glow behind it. */
const sweep: Play = (canvas, time) => {
  const { columns, rows } = canvas
  const low = Math.floor((rows - 5) / 2)
  const edge = '-'.repeat(Math.max(0, columns - 2))
  canvas.put(0, low + 4, `.${edge}.`)
  canvas.put(0, low, `'${edge}'`)
  const reach = Math.max(1, columns - 3)
  const tail = Math.min(34, columns / 2)
  for (let far = Math.floor(tail); far >= 0; far--) {
    const at = Math.max(0, time * 48 - far) % (2 * reach)
    const level = (1 - far / tail) ** 1.7
    if (level < 0.04) continue
    const letter = level > 0.7 ? '#' : level > 0.4 ? '=' : level > 0.15 ? '-' : '.'
    for (let up = 1; up <= 3; up++) {
      canvas.put(1 + (at < reach ? at : 2 * reach - at), low + up, letter)
    }
  }
  for (let up = 1; up <= 3; up++) {
    canvas.put(0, low + up, '|')
    canvas.put(columns - 1, low + up, '|')
  }
}

const PINK: Rgb = [0xe6, 0x49, 0x80]
const GOLD: Rgb = [0xd9, 0xa0, 0x30]
const PARTY: readonly Rgb[] = [PINK, [0x2f, 0x9e, 0x44], [0x1c, 0x7e, 0xd6], GOLD, [0x9c, 0x5f, 0xd6]]

/** The sign's words dance by, each letter on its own beat. */
const dance: Play = (canvas, time, words) => {
  const letters = lettersOf(words)
  const long = letters.reduce((sum, { columns }) => sum + columns, 0)
  let x = canvas.columns - ((time * 12) % (canvas.columns + long))
  letters.forEach(({ segment, columns }, at) => {
    const up = ((canvas.rows - 1) / 2) * (1 - Math.sin(time * 4 - at * 0.28))
    if (segment.trim()) canvas.glyph(x, Math.round(up), segment, columns, PARTY[at % PARTY.length])
    x += columns
  })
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
  owl: perch,
  coffee: serve,
  fish: swim,
  train: haul,
  sign: dance,
}

/** The stage after `time` seconds of play: rows of runs, each as wide as it. */
export function drawStage(
  { light, words, isColorless }: StageProps,
  time: number,
  columns: number,
  rows: number,
): Run[][] {
  // Dots run together without color, where the figures are drawn in letters.
  const dots = isColorless ? undefined : drawDotStage(light, time, columns, rows)
  if (dots) return dots

  const canvas = new Canvas(columns, rows)
  PLAYS[light](canvas, time, words)

  return canvas.cells.map(cells => {
    const runs: Run[] = []
    for (let column = 0; column < columns; column++) {
      const cell = cells[column]
      if (cell === 'covered') continue
      const { text = ' ', color: rgb } = cell ?? {}
      const color = isColorless || !rgb ? undefined : hex(rgb)
      const last = runs[runs.length - 1]
      if (last && last.color === color) last.text += text
      else runs.push({ text, color })
    }

    return runs
  })
}
