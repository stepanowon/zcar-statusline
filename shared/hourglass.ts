import type { Rgb } from './rgb'
import { BUSY_HEAT, MOVING_HEAT, type Moment, type Scene, SOLID, columnAt, hash } from './scene'
import { tintRgb } from './tint'

/** What each part of the glass is painted in. */
export const PAINTS = {
  /** The plates that hold it. */
  F: [0xb8, 0x78, 0x40],
  /** The glass, and what is seen through it where no sand is. */
  G: [0x7c, 0x98, 0xb8],
  I: [0x1e, 0x2c, 0x42],
  /** The sand, which takes the tint, and a grain of it that catches the light. */
  S: [0xf0, 0xbc, 0x50],
  L: [0xff, 0xe4, 0x9c],
} as const satisfies Record<string, Rgb>
/** The last of the sand, to warn. */
const LOW: Rgb = [0xff, 0x5c, 0x40]
/** The share left from which it warns: where the figure of the limit turns red. */
const LOW_SHARE = 0.15
/** The share shown while the limit is not known. */
const UNKNOWN_SHARE = 0.5

const COLUMNS = 11

/** The columns of a row from its middle out: 0, -1, 1, -2, 2 and so on. */
const outwards = (half: number) =>
  Array.from({ length: half * 2 + 1 }, (_, i) => (i % 2 === 1 ? -(i + 1) / 2 : i / 2))

/**
 * An hourglass in dots. `halves` are how far each row of a bulb reaches from its
 * middle, from the neck outwards; `left` is the share of the sand still above.
 * Each grain has its place: the top empties from its middle, and the pile grows
 * from there. Told by the column from the middle and the row from the ground.
 */
export function glassOf(halves: readonly number[], left: number) {
  const neck = 1 + halves.length
  const last = halves.length * 2 + 1
  const widest = Math.max(...halves)
  const above = halves.flatMap((half, i) => outwards(half).reverse().map(x => `${x},${neck + i}`))
  const below = [...halves].reverse().flatMap((half, i) => outwards(half).map(x => `${x},${1 + i}`))
  // The last grain goes only with the last of the limit.
  const count = left <= 0 ? 0 : Math.max(1, Math.round(above.length * Math.min(1, left)))
  const sand = new Set([...above.slice(0, count), ...below.slice(0, below.length - count)])

  return {
    neck,
    partAt: (x: number, up: number): 'F' | 'G' | 'I' | 'S' | undefined => {
      const far = Math.abs(x)
      if (up === 0 || up === last) return far <= widest + 1 ? 'F' : undefined
      const half = halves[up >= neck ? up - neck : neck - 1 - up]
      if (half === undefined || far > half + 1) return undefined
      if (far > half) return 'G'

      return sand.has(`${x},${up}`) ? 'S' : 'I'
    },
  }
}

/** Grains a second that pass the neck, at work and with many tokens. */
const flowAt = (time: number, isBusy: boolean) => Math.floor(time * (isBusy ? 12 : 5))

/** The places for sand in a bulb drawn in lines. */
const PLACES = 5

/** The hourglass in lines. */
function lettersAt({ time, heat, left = UNKNOWN_SHARE }: Moment, rows: number): string[] | undefined {
  if (rows < 3) return undefined
  const isMoving = heat > MOVING_HEAT
  const isBusy = heat > BUSY_HEAT
  const flow = flowAt(time, isBusy)
  const count = left <= 0 ? 0 : Math.max(1, Math.round(PLACES * Math.min(1, left)))
  /** So many grains, from the middle out; some of them glitter. */
  const bulb = (grains: number, empty: string, seed: number) => {
    const taken = new Set(outwards((PLACES - 1) / 2).slice(0, grains))

    return Array.from({ length: PLACES }, (_, i) => {
      if (!taken.has(i - (PLACES - 1) / 2)) return empty

      return isMoving && hash(i + seed, flow) > (isBusy ? 0.5 : 0.8) ? '*' : 'o'
    }).join('')
  }
  const stream = !isMoving ? SOLID : flow % 2 === 0 ? ':' : '.'

  return [
    '  _______  ',
    `  \\${bulb(count, SOLID, 1)}/  `,
    ...(rows > 3 ? [`   )${SOLID}${stream}${SOLID}(   `] : []),
    `  /${bulb(PLACES - count, '_', 9)}\\  `,
  ]
}

const scene = (rows: number, halves: readonly number[]): Scene => ({
  rows,
  columns: COLUMNS,
  width: COLUMNS,
  at: ({ time, heat, tint, left = UNKNOWN_SHARE }) => {
    const isMoving = heat > MOVING_HEAT
    const isBusy = heat > BUSY_HEAT
    const flow = flowAt(time, isBusy)
    const { neck, partAt } = glassOf(halves, left)
    const isSand = (x: number, up: number) => partAt(x, up) === 'S'

    return (x, y) => {
      const column = columnAt(x, COLUMNS) - (COLUMNS - 1) / 2
      const up = Math.floor(y)
      const part = partAt(column, up)
      if (part === 'S') {
        if (up >= neck && left <= LOW_SHARE) return tintRgb(LOW, tint)
        const isLit = isMoving && hash(column + 20, up * 31 + flow) > (isBusy ? 0.55 : 0.85)

        return tintRgb(isLit ? PAINTS.L : PAINTS.S, tint)
      }
      if (part !== 'I') return part && PAINTS[part]
      if (isMoving && up < neck) {
        if (column === 0) return tintRgb((up + flow) % (isBusy ? 2 : 3) === 0 ? PAINTS.L : PAINTS.S, tint)
        // With many tokens the sand leaps from the pile.
        const isOverPile = up === 1 || isSand(column, up - 1) || isSand(0, up - 1)
        if (isBusy && up < neck - 1 && isOverPile && hash(column + 9, flow + up) > 0.55) {
          return tintRgb(PAINTS.L, tint)
        }
      }

      return PAINTS.I
    }
  },
  letters: lettersAt,
  // Glitter beside the glass.
  sparks: ({ time, heat }) =>
    heat > BUSY_HEAT
      ? Array.from({ length: 4 }, (_, i) => {
          const beat = time * 1.6 + i * 0.25
          const count = Math.floor(beat)

          return {
            x: (i % 2 === 1 ? 1 : -1) * (2.5 + 3 * hash(count, i)),
            y: rows * (0.7 + 0.6 * hash(i, count)),
            light: 1 - (beat - count),
          }
        })
      : [],
  sparkColor: PAINTS.L,
})

/**
 * An hourglass whose sand runs at work, faster with many tokens. What is still
 * above is what is left of the 5h limit.
 */
export const HOURGLASS: Scene = { ...scene(4, [0, 1, 3]), short: scene(3, [0, 2]) }
