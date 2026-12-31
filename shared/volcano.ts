import type { Rgb } from './rgb'
import { BUSY_HEAT, MOVING_HEAT, type Moment, type Scene, SOLID, columnAt, hash } from './scene'
import { tintRgb } from './tint'

/** What each part of the volcano is painted in. */
export const PAINTS = {
  /** The rock, from its edge in the light to the one away from it. */
  E: [0xb0, 0x9c, 0xa6],
  R: [0x86, 0x74, 0x80],
  D: [0x60, 0x50, 0x64],
  F: [0x46, 0x3a, 0x4c],
  /** The hollow in it, where no lava is. */
  H: [0x2a, 0x1c, 0x28],
  /** The lava, which takes the tint, and where it is hottest. */
  V: [0xf4, 0x58, 0x18],
  L: [0xff, 0xc8, 0x48],
  /** What glows in the crater. */
  K: [0xb0, 0x34, 0x14],
  /** Smoke, and where it thins out. */
  S: [0xa8, 0xa8, 0xb4],
  T: [0x6c, 0x6c, 0x7a],
} as const satisfies Record<string, Rgb>
/** The share of the context from which the lava runs over. */
const FULL_SHARE = 0.9
/** The share shown while the context is not known: a little lava, as in a new session. */
const UNKNOWN_SHARE = 0.1

const COLUMNS = 15

/**
 * A volcano in dots, cut open to show the lava in it. `slopes` are how far each
 * row reaches from its middle, from the ground up, and `hollows` how far the
 * hollow in it does; `used` is the share of that which is full. The lava rises
 * row by row, each filling from its middle. Told by the column from the middle
 * and the row from the ground.
 */
export function volcanoOf(slopes: readonly number[], hollows: readonly number[], used: number) {
  const places = hollows.reduce((sum, half) => sum + half * 2 + 1, 0)
  // However little is used, some lava is seen.
  const count = Math.max(1, Math.round(places * Math.min(1, used)))
  const isFull = used >= FULL_SHARE
  /** The places below each row. */
  const below = hollows.map((_, up) => hollows.slice(0, up).reduce((sum, half) => sum + half * 2 + 1, 0))

  return {
    high: slopes.length,
    isFull,
    partAt: (x: number, up: number): 'E' | 'R' | 'D' | 'F' | 'H' | 'V' | undefined => {
      const far = Math.abs(x)
      const [slope, hollow] = [slopes[up], hollows[up]]
      if (slope === undefined || hollow === undefined || far > slope) return undefined
      if (far <= hollow) {
        const place = below[up]! + (x < 0 ? far * 2 - 1 : far * 2)

        return place < count ? 'V' : 'H'
      }

      return x < 0 ? (far === slope ? 'E' : 'R') : far === slope ? 'F' : 'D'
    },
  }
}

/** Steps a second of what moves, at work and with many tokens. */
const flowAt = (time: number, isBusy: boolean) => Math.floor(time * (isBusy ? 8 : 3))

/** The columns from the middle of what rises from the crater to its edge. */
const PLUME_HALF = 5
/** Smoke, the first as it is at rest, and at work a spurt of lava under it. */
const PUFFS = [
  ['      SST  ', '     ST    ', '     S     '],
  ['       SS  ', '     SST   ', '     L     '],
  ['     S  ST ', '      SS   ', '    VLV    '],
  ['     SS  T ', '    V V    ', '     L     '],
  ['      SST  ', '     SS    ', '     V     '],
]
/** Lava as it is flung up, and falls apart to both sides. */
const BURSTS = [
  ['    VLV    ', '    VLV    ', '     L     '],
  ['   V L V   ', '    LLL    ', '    VLV    '],
  ['  V VLV V  ', '   V L V   ', '    LLV    '],
  [' V  VLV  V ', '  V LLL V  ', '    VLL    '],
  ['V   VLV   V', ' V  VLV  V ', '    VLV    '],
]

/** The hollow drawn in lines: the places for lava in its rows, from the ground up. */
const LETTER_HOLLOWS = [3, 1, 0]

/** The volcano in lines. */
function lettersAt({ time, heat, used = UNKNOWN_SHARE }: Moment, rows: number): string[] | undefined {
  if (rows < 3) return undefined
  const isMoving = heat > MOVING_HEAT
  const isBusy = heat > BUSY_HEAT
  const flow = flowAt(time, isBusy)
  const hollows = LETTER_HOLLOWS.slice(0, rows - 1)
  const { partAt, isFull } = volcanoOf(hollows, hollows, used)
  const sky = !isMoving
    ? '       ~       '
    : isBusy
      ? ["    '.\\|/.'    ", "   . '\\|/' .   "][flow % 2]!
      : ['       ~       ', '      ~ ~      ', '       ~ ~     '][flow % 3]!
  const slope = isFull ? '*' : '_'

  return [
    sky,
    ...hollows
      .map((half, up) => {
        const inside = Array.from({ length: half * 2 + 1 }, (_, i) => {
          if (partAt(i - half, up) !== 'V') return SOLID

          return isMoving && hash(i + up * 9, flow) > (isBusy ? 0.5 : 0.8) ? 'O' : 'o'
        }).join('')
        const foot = up === hollows.length - 1 && rows > 3 ? '' : slope
        const side = ' '.repeat((COLUMNS - inside.length) / 2 - 1 - foot.length)

        return `${side}${foot}/${inside}\\${foot}${side}`
      })
      .reverse(),
  ]
}

const scene = (rows: number, slopes: readonly number[], hollows: readonly number[]): Scene => ({
  rows,
  columns: COLUMNS,
  width: COLUMNS,
  at: ({ time, heat, tint, used = UNKNOWN_SHARE }) => {
    const isMoving = heat > MOVING_HEAT
    const isBusy = heat > BUSY_HEAT
    const flow = flowAt(time, isBusy)
    const { high, isFull, partAt } = volcanoOf(slopes, hollows, used)
    const lava = (isHot: boolean) => tintRgb(isHot ? PAINTS.L : PAINTS.V, tint)

    return (x, y) => {
      const column = columnAt(x, COLUMNS) - (COLUMNS - 1) / 2
      const up = Math.floor(y)
      const part = partAt(column, up)
      if (part === 'V') {
        // Its surface is bright once it has risen, so that it shows how high it stands.
        const isSurface = up > 0 && partAt(column, up + 1) !== 'V'
        const roll = isMoving ? hash(column + 20, up * 31 + flow) : 0

        return lava(isSurface ? roll < 0.7 : roll > (isBusy ? 0.75 : 0.88))
      }
      // The crater glows, however low the lava is.
      if (part === 'H') {
        if (up < high - 1) return PAINTS.H

        return isBusy ? lava(true) : tintRgb(PAINTS.K, tint)
      }
      if (part) {
        // It runs down the slopes as it erupts, and at rest too once it is full.
        const isStream = Math.abs(column) === slopes[up] && (isFull || (isBusy && up >= high - 2))

        return isStream ? lava(isMoving && (up + flow) % 3 === 0) : PAINTS[part]
      }

      const over = up - high
      if (over < 0) return undefined
      // The rows are told from the top, as a small volcano has fewer.
      const plume = isBusy ? BURSTS[flow % BURSTS.length]! : isMoving ? PUFFS[flow % PUFFS.length]! : PUFFS[0]!
      const drop = plume[rows * 2 - 1 - up]?.[column + PLUME_HALF]
      if (drop === 'S' || drop === 'T') return PAINTS[drop]

      return drop === 'V' || drop === 'L' ? lava(drop === 'L') : undefined
    }
  },
  letters: lettersAt,
  // Embers flung wide of it.
  sparks: ({ time, heat }) =>
    heat > BUSY_HEAT
      ? Array.from({ length: 5 }, (_, i) => {
          const beat = time * 1.3 + i * 0.2
          const count = Math.floor(beat)
          const age = beat - count

          return {
            x: (i % 2 === 1 ? 1 : -1) * (2 + (3 + 3 * hash(count, i)) * age),
            y: rows * 2 - 0.5 - 4 * age * age,
            light: 1 - age * 0.7,
          }
        })
      : [],
})

/**
 * A volcano that smokes at rest, boils at work and erupts with many tokens. The
 * lava in it is as high as the context is full.
 */
export const VOLCANO: Scene = {
  ...scene(4, [7, 5, 4, 3, 2], [4, 3, 2, 0, 0]),
  short: scene(3, [7, 5, 3, 2], [4, 3, 0, 0]),
}
