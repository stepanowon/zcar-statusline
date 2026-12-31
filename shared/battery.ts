import { type Rgb, mix } from './rgb'
import { BUSY_HEAT, MOVING_HEAT, type Moment, type Scene, SOLID, clamp, columnAt, hash } from './scene'
import { tintRgb } from './tint'

/** What each part of the battery is painted in. */
export const PAINTS = {
  /** Its case, the shaded foot of it and its pole. */
  F: [0xc0, 0xcc, 0xd8],
  E: [0x84, 0x92, 0xa4],
  N: [0xe0, 0xb0, 0x60],
  /** What is seen in it where no charge is. */
  I: [0x18, 0x24, 0x2e],
  /** The charge, which takes the tint. */
  C: [0x38, 0xd0, 0x70],
  /** The bolt, and as it flares up. */
  Y: [0xff, 0xd8, 0x40],
  W: [0xff, 0xfa, 0xdc],
} as const satisfies Record<string, Rgb>
/** The charge as it runs down, by the share left from which it has that color. */
const LOW_CHARGES: readonly (readonly [share: number, rgb: Rgb])[] = [
  // As much as is left where the picture of the others warns of the context.
  [0.1, [0xff, 0x50, 0x40]],
  [0.3, [0xff, 0xac, 0x30]],
]
/** The share of the context shown as used while it is not known, as in a new session. */
const UNKNOWN_SHARE = 0.1

const CELLS = 5
/** The columns of a cell; one stands between it and the next. */
const CELL_COLUMNS = 2
const COLUMNS = CELLS * (CELL_COLUMNS + 1) + 2

/** The color of the charge when this share of it is left. */
export const chargeColor = (left: number): Rgb =>
  // The shares of what is used are not whole, so neither is what they leave.
  LOW_CHARGES.find(([share]) => left <= share + 1e-9)?.[1] ?? PAINTS.C

/**
 * A battery in dots, lying on its side with its pole to the right, its cells so
 * many columns `wide` and rows `high`. `left` is the share of its charge that is
 * left: the cells empty from the right, each from above. Told by the column from
 * its left and the row from its foot; for a charged dot, the number of its cell.
 */
export function batteryOf(wide: number, high: number, left: number) {
  const columns = CELLS * (wide + 1) + 2
  // However little is left, some is seen.
  const count = Math.max(1, Math.round(CELLS * high * clamp(left)))

  return {
    columns,
    /** The cells with some charge. */
    charged: Math.ceil(count / high),
    partAt: (x: number, up: number): 'F' | 'E' | 'N' | 'I' | number | undefined => {
      if (up < 0 || up > high + 1 || x < 0 || x >= columns) return undefined
      if (x === columns - 1) return up > high / 3 && up < high + 1 - high / 3 ? 'N' : undefined
      const [isSide, isEnd] = [x === 0 || x === columns - 2, up === 0 || up === high + 1]
      if (isSide && isEnd) return undefined
      if (isSide || isEnd) return up === 0 ? 'E' : 'F'
      const cell = Math.floor((x - 1) / (wide + 1))
      if ((x - 1) % (wide + 1) === wide) return 'I'

      return cell * high + up - 1 < count ? cell : 'I'
    },
  }
}

/** Steps a second of the gleam, at work, and of the flicker with many tokens. */
const flowAt = (time: number, isBusy: boolean) => Math.floor(time * (isBusy ? 8 : 3))

/** Whether a cell gleams: one after the other at work, any of them with many tokens. */
function isGleaming(cell: number, charged: number, flow: number, isBusy: boolean) {
  // A pause after the last one, so that a single cell blinks too.
  return isBusy ? hash(cell + 3, flow) > 0.5 : flow % (charged + 1) === cell
}

/** The bolt that strikes over it, from the top. */
const BOLT = ['   YY', '  YY ', ' YY  ', ' YYYY', '   YY', '  YY ', ' YY  ', ' Y   ']
const BOLT_LEFT = 5
/** The bolt is gone for one step in so many. */
const BOLT_STEPS = 4

/** The battery in lines. */
function lettersAt({ time, heat, used = UNKNOWN_SHARE }: Moment, rows: number): string[] | undefined {
  if (rows < 3) return undefined
  const isMoving = heat > MOVING_HEAT
  const isBusy = heat > BUSY_HEAT
  const flow = flowAt(time, isBusy)
  const count = Math.max(1, Math.round(CELLS * CELL_COLUMNS * clamp(1 - used)))
  const charged = Math.ceil(count / CELL_COLUMNS)
  const hasBolt = isBusy && flow % BOLT_STEPS !== BOLT_STEPS - 1
  const inside = (bolt: string) =>
    Array.from({ length: CELLS }, (_, cell) => {
      if (hasBolt && cell === (CELLS - 1) / 2) return bolt
      const letter = isMoving && isGleaming(cell, charged, flow, isBusy) ? '#' : '='

      return Array.from({ length: CELL_COLUMNS }, (_, i) => (cell * CELL_COLUMNS + i < count ? letter : SOLID)).join('')
    }).join(SOLID)

  return [
    ` ${'_'.repeat(COLUMNS - 3)}  `,
    `|${inside('/_')}|)`,
    ...(rows > 3 ? [`|${inside(`${SOLID}/`)}|)`] : []),
    `|${'_'.repeat(COLUMNS - 3)}| `,
  ]
}

const scene = (rows: number, high: number): Scene => ({
  rows,
  columns: COLUMNS,
  width: COLUMNS,
  at: ({ time, heat, tint, used = UNKNOWN_SHARE }) => {
    const isMoving = heat > MOVING_HEAT
    const isBusy = heat > BUSY_HEAT
    const flow = flowAt(time, isBusy)
    const left = 1 - used
    const { charged, partAt } = batteryOf(CELL_COLUMNS, high, left)
    const charge = chargeColor(left)
    // Softly lit at rest.
    const lit = tintRgb(isMoving ? charge : mix(PAINTS.I, charge, 0.75), tint)
    const gleam = tintRgb(mix(charge, PAINTS.W, 0.6), tint)
    const hasBolt = isBusy && flow % BOLT_STEPS !== BOLT_STEPS - 1
    const isBolt = (column: number, up: number) => (BOLT[rows * 2 - 1 - up]?.[column - BOLT_LEFT] ?? ' ') !== ' '

    return (x, y) => {
      const column = columnAt(x, COLUMNS)
      const up = Math.floor(y)
      if (hasBolt && isBolt(column, up)) return tintRgb(flow % 2 === 0 ? PAINTS.W : PAINTS.Y, tint)
      const part = partAt(column, up)
      if (typeof part !== 'number') return part && PAINTS[part]
      // The bolt stands out from the charge around it.
      if (hasBolt && (isBolt(column - 1, up) || isBolt(column + 1, up))) return PAINTS.I

      return isMoving && isGleaming(part, charged, flow, isBusy) ? gleam : lit
    }
  },
  letters: lettersAt,
})

/**
 * A battery whose cells gleam one after the other at work, and which a bolt
 * strikes with many tokens. Its charge is what is left of the context.
 */
export const BATTERY: Scene = { ...scene(4, 5), short: scene(3, 4) }
