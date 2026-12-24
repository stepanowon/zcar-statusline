import type { Rgb } from './rgb'
import { MOVING_HEAT, type Moment, type Scene, clamp, columnAt } from './scene'
import { tintRgb } from './tint'

/** What each letter of the pictures below is painted in. */
export const PAINTS: Record<string, Rgb> = {
  R: [0xd0, 0x34, 0x34],
  // The roofs, the chimney and the couplings: light enough for a black terminal.
  K: [0x5c, 0x66, 0x7c],
  // The windows.
  G: [0xff, 0xe0, 0x8c],
  // The dome.
  Y: [0xe0, 0xa8, 0x38],
  L: [0xff, 0xf4, 0xc0],
}
export const WHEEL: Rgb = [0xb4, 0xbc, 0xcc]
export const DARK_WHEEL: Rgb = [0x6c, 0x74, 0x88]
export const RAIL: Rgb = [0x78, 0x80, 0x90]
export const SLEEPER: Rgb = [0x8a, 0x5c, 0x34]
export const SMOKE: Rgb = [0xa8, 0xb0, 0xc0]
const TREE: Rgb = [0x3c, 0x98, 0x50]
const POST: Rgb = [0x80, 0x88, 0x98]
const STOP: Rgb = [0xff, 0x30, 0x20]
const STOP_OFF: Rgb = [0x54, 0x20, 0x1c]

/**
 * A coach and its engine, on the way to the right, a letter to a square dot.
 * The wheels, `W`, are the last row, right above the track.
 */
const WHOLE = [
  'KKKK KKKK   K  ',
  'RGGR RGGR Y K  ',
  'RGGR RGGRRRRRR ',
  'RRRRKRRRRRRRRRL',
  'W  W  W W W W  ',
]
const LOW = [
  'KKKK KKKK Y K  ',
  'RGGR RGGRRRRRR ',
  'RRRRKRRRRRRRRRL',
  'W  W  W W W W  ',
]
const COLUMNS = 19
const CHIMNEY = 12
/** The lamp at its front: what goes by behind the train is hidden up to there. */
const FRONT = 14
/** Where the signal stands, two dots wide, and its post. */
const SIGNAL = 17

/** Dots passed for each lamp a sweeping light would pass: under one a frame. */
const PACE = 0.4
/** The dots from one sleeper, and from one tree, to the next. */
const SLEEPERS = 4
const TREES = 23

/** How far the train has come, in dots; it stands still at rest. */
const stepAt = (swept: number, heat: number) => (heat > MOVING_HEAT ? Math.floor(swept * PACE) : 0)

/** The puffs of smoke behind the chimney: how far back, and how old from 0 to 1. */
function puffsAt(swept: number, heat: number) {
  if (heat < 0.2) return []
  // A short trail at work, over the whole train with many tokens.
  const trail = 4 + 9 * clamp((heat - 0.75) / 0.2)
  const moved = (swept * PACE) / 3

  return Array.from({ length: Math.ceil(trail / 3) }, (_, i) => {
    const back = (i + moved - Math.floor(moved)) * 3

    return { back, age: back / trail }
  }).filter(({ age }) => age < 1)
}

const scene = (rows: number, picture: string[]): Scene => ({
  rows,
  columns: COLUMNS,
  width: COLUMNS,
  isSweeping: true,
  at: ({ time: swept, heat, tint, alarm }) => {
    const step = stepAt(swept, heat)
    const puffs = puffsAt(swept, heat)
    const roof = picture.length

    return (x, y) => {
      const column = columnAt(x, COLUMNS)
      const up = Math.floor(y)
      if (up === 0) return (column + step) % SLEEPERS === 0 ? SLEEPER : RAIL

      const letter = picture[roof - up]?.[column]
      if (letter === 'W') return (Math.floor(column / 2) + step) % 2 === 0 ? WHEEL : DARK_WHEEL
      const paint = letter && PAINTS[letter]
      if (paint) return letter === 'R' ? tintRgb(paint, tint) : paint

      if (alarm && column >= SIGNAL) {
        if (up === roof || up === roof - 1) return alarm.isOn ? STOP : STOP_OFF
        if (up < roof - 1) return column === SIGNAL ? POST : undefined
      }
      if (up > roof) {
        // Each puff is two dots wide and rises as it is left behind.
        const isPuff = puffs.some(({ back, age }) => {
          const at = CHIMNEY - Math.floor(back)
          const isUnder = rows === 3 || up === roof + 1 + (age > 0.35 ? 1 : 0)

          return isUnder && (column === at || column === at - 1)
        })

        return isPuff ? SMOKE : undefined
      }
      if (column < FRONT) return undefined
      // A tree goes by behind the train, whose wheels alone would show its trunk.
      const tree = (column + step) % TREES
      if (tree === 16 && up <= 3) return up === 1 ? SLEEPER : TREE
      if ((tree === 15 || tree === 17) && up === 2) return TREE

      return undefined
    }
  },
  letters: lettersAt,
})

/** The train in lines, on its track. */
function lettersAt({ time: swept, heat, alarm }: Moment, rows: number): string[] | undefined {
  if (rows < 3) return undefined
  const step = stepAt(swept, heat)
  const sky = Array<string>(COLUMNS).fill(' ')
  for (const { back, age } of puffsAt(swept, heat)) {
    sky[CHIMNEY - Math.floor(back)] = age < 0.35 ? 'o' : age < 0.7 ? 'O' : '.'
  }
  const lamp = alarm ? (alarm.isOn ? '(!)' : '( )') : '   '
  const post = alarm ? '|' : ' '
  const wheel = step % 2 === 0 ? 'o' : 'O'
  const wheels = `${wheel}  ${wheel}  ${wheel} ${wheel} ${wheel} ${wheel}`
  const track = Array.from({ length: COLUMNS }, (_, column) =>
    wheels[column]?.trim() || ((column + step) % SLEEPERS === 0 ? '+' : '-'),
  ).join('')
  const body = `|[]|-|[]|_n_H_\\  ${post} `

  return rows === 3
    ? [sky.join('').slice(0, 16) + lamp, body, track]
    : [sky.join(''), ` __   __    _   ${lamp}`, body, track]
}

/** A steam train: it waits at rest, and goes the faster the more tokens are used. */
export const TRAIN: Scene = { ...scene(4, WHOLE), short: scene(3, LOW) }
