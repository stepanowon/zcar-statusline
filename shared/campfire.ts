import { type Rgb, mix } from './rgb'
import { type Moment, type Scene, SOLID, clamp, flameColor, hash, noise } from './scene'
import { type Tint, tintRgb } from './tint'

const BARK: Rgb = [0x5a, 0x32, 0x1c]
const LIT_BARK: Rgb = [0xb0, 0x5c, 0x26]
const CUT_WOOD: Rgb = [0xc8, 0x92, 0x5c]
const ASH: Rgb = [0x4a, 0x18, 0x10]
const EMBER: Rgb = [0xff, 0x6a, 0x18]

/** The flames, each with a root, a reach at full heat, a width and a tempo. */
const TONGUES = [
  { root: 0, reach: 7.3, width: 2.5, tempo: 1.5 },
  { root: -2.6, reach: 5.2, width: 1.6, tempo: 2.1 },
  { root: 2.5, reach: 5.6, width: 1.7, tempo: 1.8 },
  { root: -4.6, reach: 3, width: 1.1, tempo: 2.6 },
  { root: 4.6, reach: 3.2, width: 1.1, tempo: 2.4 },
  // The low, broad blaze the others rise from.
  { root: 0, reach: 2.8, width: 4.4, tempo: 1.2 },
]
/** Where the flames leave the wood. */
const HEARTH = 0.7

type Tongue = { root: number; height: number; width: number; lean: number }

/** Each flame as it stands at a moment: they leap and sway on their own. */
function tonguesAt(time: number, heat: number): Tongue[] {
  return TONGUES.map(({ root, reach, width, tempo }, i) => ({
    root,
    height: reach * heat * (0.88 + 0.34 * noise(time * tempo, i * 17 + 3)),
    width: width * (0.55 + 0.45 * heat),
    lean: 1.3 * noise(time * tempo * 0.6, i * 17 + 9) + 0.35 * noise(time, 5),
  }))
}

/** How deep inside the flames a point is: 0 at their edge, 1 at the heart. */
function depth(x: number, y: number, time: number, tongues: Tongue[]): number {
  const up = y - HEARTH
  if (up < -0.4) return 0
  // Eddies rise with the gas, and bend the flames more the higher they are.
  const bend = noise(x * 0.45, y * 0.5 - time * 4.2) * 0.22 * Math.max(0, up)
  let deepest = 0

  for (const { root, height, width, lean } of tongues) {
    const t = Math.max(0, up) / Math.max(0.01, height)
    if (t >= 1) continue
    // A teardrop: full near its foot, drawn out to a point.
    const half = width * (1 - t) ** 0.85 * (0.72 + 1.1 * t * (1 - t))
    const off = Math.abs(x + bend - root * (1 - 0.2 * t) - lean * t * t)
    // Hottest low down; the tips are red.
    const inside = (1 - off / half) * (1.12 - 0.75 * t)
    if (inside > deepest) deepest = inside
  }
  if (deepest === 0) return 0

  // Gusts bite into the flames, and tear off their tips.
  const bite = 0.14 + 0.05 * Math.max(0, up)

  return clamp(deepest + bite * noise(x * 0.8 + 40, y * 0.7 - time * 5.5))
}

/** The two crossed logs, the near one last. */
const LOGS = [
  { from: [7, 0.5], to: [-4.5, 1.3] },
  { from: [-7, 0.5], to: [4.5, 1.3] },
] as const
const LOG_RADIUS = 0.5

/** The color of a log at a point, if one is there. */
function wood(x: number, y: number, heat: number): Rgb | undefined {
  let found: Rgb | undefined
  for (const { from, to } of LOGS) {
    const [dx, dy] = [to[0] - from[0], to[1] - from[1]]
    const along = ((x - from[0]) * dx + (y - from[1]) * dy) / (dx * dx + dy * dy)
    const away = Math.hypot(
      x - from[0] - clamp(along) * dx,
      y - from[1] - clamp(along) * dy,
    )
    if (away > LOG_RADIUS) continue
    // The sawn end faces the viewer; the fire lights the bark near it.
    found =
      along < 0.06
        ? mix(BARK, CUT_WOOD, 0.45 + 0.55 * heat)
        : mix(BARK, LIT_BARK, heat * clamp(1 - Math.abs(x) / 6))
  }

  return found
}

/** The scene's color at a point, or undefined where the night shows. */
function look(
  x: number,
  y: number,
  time: number,
  heat: number,
  tongues: Tongue[],
  tint: Tint,
): Rgb | undefined {
  const inside = depth(x, y, time, tongues)
  // The fire burns where the logs cross, and their ends stand clear of it.
  if (inside > 0.04 && (y > 1.6 || Math.abs(x) < 3.2)) return flameColor(inside, tint)

  // Embers at the crossing, all that is left of a fire gone down.
  const bed = 1.5 * (1 - (x / 3.6) ** 2)
  if (y < bed) {
    const glow = 0.5 + 0.5 * noise(x * 1.3 + 7, y * 1.6 + time * 0.7)

    // They take the tint as well, so that a fire gone down still tells it.
    return tintRgb(mix(ASH, EMBER, glow), tint)
  }
  const log = wood(x, y, heat)
  if (log) return log
  if (inside > 0.04) return flameColor(inside, tint)

  return undefined
}

/** How many sparks may be in the air at once. */
const SPARKS = 4

/** They rise from the flames, drift apart and fade. */
function sparksAt({ time, heat }: Moment) {
  return Array.from({ length: SPARKS }, (_, i) => {
    const beat = time * (0.55 + 0.12 * i) + i * 0.37
    const age = beat - Math.floor(beat)

    return {
      x: (hash(Math.floor(beat), i + 50) - 0.5) * (5 + 9 * age),
      y: 2.5 + age * 6.5,
      light: 1 - age,
      // A low fire throws few of them.
      isLit: hash(Math.floor(beat), i) < heat * 0.9,
    }
  }).filter(({ isLit }) => isLit)
}

/**
 * The fire in lines: the outline of the flames as they stand, over the logs
 * and the embers between them.
 */
function lettersAt({ time, heat }: Moment, rows: number): string[] | undefined {
  if (rows < 3) return undefined
  const { columns: whole, width } = CAMPFIRE
  const columns = Math.round((whole * rows) / CAMPFIRE.rows)
  const tongues = tonguesAt(time, heat)
  const isLit = (row: number, column: number) => {
    // The logs' row is no part of the flames, nor is what lies outside.
    if (row < 0 || row >= rows - 1 || column < 0 || column >= columns) return false
    const x = ((column + 0.5) / columns - 0.5) * width
    // At its foot, so that a row is lit as soon as the flames reach it.
    const y = (1 - (row + 0.95) / rows) * CAMPFIRE.rows * 2

    return heat > 0 && depth(x, y, time, tongues) > 0
  }
  const flameAt = (row: number, column: number) => {
    if (!isLit(row, column)) return ' '
    const isTip = !isLit(row - 1, column)
    const isLeft = !isLit(row, column - 1)
    const isRight = !isLit(row, column + 1)
    if (isLeft && isRight) return isTip ? '^' : '|'
    if (isLeft) return isTip ? '/' : '('
    if (isRight) return isTip ? '\\' : ')'
    if (isTip) return '^'

    // Tongues that flicker inside.
    const flicker = hash(column, row + Math.floor(time * 6))

    return flicker < 0.25 ? '(' : flicker < 0.5 ? ')' : flicker < 0.65 ? '*' : SOLID
  }
  const log = '='.repeat(rows - 1)
  const embers = Array.from({ length: columns - 2 * rows }, (_, i) =>
    hash(i, Math.floor(time * 3)) < 0.5 ? '*' : '.',
  ).join('')

  return [
    ...Array.from({ length: rows - 1 }, (_, row) =>
      Array.from({ length: columns }, (_, column) => flameAt(row, column)).join(''),
    ),
    `(${log}${embers}${log})`,
  ]
}

/** Crossed logs, and flames that leap and sway above them. */
export const CAMPFIRE: Scene = {
  rows: 4,
  columns: 13,
  width: 16,
  at: ({ time, heat, tint }) => {
    const tongues = tonguesAt(time, heat)

    return (x, y) => look(x, y, time, heat, tongues, tint)
  },
  sparks: sparksAt,
  letters: lettersAt,
}
