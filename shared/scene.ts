import { rateLevel } from './rate'
import { type Ramp, type Rgb, hex, mix, ramp } from './rgb'
import { type Tint, tintRamp, tintRgb } from './tint'

/** The rows a whole fire takes; with fewer to spare it is drawn smaller. */
export const FIRE_ROWS = 4

/** How much of the fire's size comes with working alone, before any token. */
const BASE_HEAT = 0.75
/** Seconds of burning per second, at the base heat and at the full one. */
const MIN_PACE = 0.8
const MAX_PACE = 1.7
/** Lamps per second a sweeping light passes, at the base heat and at the full one. */
const MIN_SWEEP = 3
const MAX_SWEEP = 22

/** The heat above which a scene moves; at rest it stands still. */
export const MOVING_HEAT = 0.1
/** The heat above which a scene shows that many tokens are used. */
export const BUSY_HEAT = 0.88
/** The heat from which what moves about goes its whole way. */
const ROAMING_HEAT = 0.7

/**
 * How much of its way from its place of rest something goes, 0 to 1: it comes
 * back there as the work dies down.
 */
export const roamFor = (heat: number) => clamp(heat / ROAMING_HEAT)

/** The column of a picture this many wide that `x`, from its middle, falls in. */
export const columnAt = (x: number, columns: number) => Math.floor(x + columns / 2)

/**
 * Where something that goes to and fro along `path` columns is after `step` of
 * them, from the middle, and whether it is on its way back.
 */
export function toAndFro(step: number, path: number) {
  const along = step % (2 * path)
  const isBack = along >= path

  return { place: (isBack ? 2 * path - along : along) - path / 2, isBack }
}

/** How high the fire burns, 0 to 1. On a log scale, as the scanner's speed. */
export function heatFor(tokensPerSecond: number): number {
  return BASE_HEAT + (1 - BASE_HEAT) * rateLevel(tokensPerSecond)
}

/** How fast the flames move: a tall fire is a lively one. */
function paceFor(heat: number): number {
  return MIN_PACE + (MAX_PACE - MIN_PACE) * heat
}

/** How far a light sweeps in a second: the more tokens, the farther. */
function sweepFor(heat: number): number {
  const level = clamp((heat - BASE_HEAT) / (1 - BASE_HEAT))

  return MIN_SWEEP + (MAX_SWEEP - MIN_SWEEP) * level
}

/**
 * How high a fire burns, 0 to 1, the seconds it has burnt, and the lamps a
 * sweeping light has passed. That is summed up here, as a light placed by the
 * time and its speed would jump whenever the speed changes.
 */
export type Burning = { heat: number; burnt: number; swept: number }

/** The fire `elapsed` milliseconds on; it catches faster than it dies down. */
export function burn(
  { heat, burnt, swept }: Burning,
  isBusy: boolean,
  rate: number,
  elapsed: number,
): Burning {
  const target = isBusy ? heatFor(rate) : 0
  const eased =
    heat + (target - heat) * (1 - Math.exp(-elapsed / (target > heat ? 700 : 1500)))

  return {
    heat: isBusy || eased >= 0.04 ? eased : 0,
    burnt: burnt + (paceFor(eased) * elapsed) / 1000,
    swept: swept + (sweepFor(eased) * elapsed) / 1000,
  }
}

type Spark = { x: number; y: number; light: number; glyph?: string }

/**
 * Set while the context or the 5h limit runs low, for a scene to show in its
 * picture; what blinks is lit while `isOn`.
 */
export type Alarm = { isOn: boolean } | undefined

/** An emoji in front of a scene: its left column of two and its row, from the top left. */
export type Emoji = { glyph: string; column: number; row: number; back: Rgb }

/** What a scene is drawn from, besides its size. */
export type Moment = {
  /** As `timeOf` has it for the scene. */
  time: number
  heat: number
  /** The signal's color, which the flames take, if there is one. */
  tint?: Tint
  alarm?: Alarm
}

/** Something that burns, drawn from what is seen at each point of it. */
export type Scene = {
  /** The rows and columns it takes whole. */
  rows: number
  columns: number
  /** Its own width, squeezed into them: x from the middle. */
  width: number
  /**
   * What is seen at a moment: a color, or undefined where the night shows. Of
   * y, which goes up from the ground, a row holds two. The flames take the
   * tint, if there is one.
   */
  at: (moment: Moment) => (x: number, y: number) => Rgb | undefined
  /**
   * The sparks in the air, where they are and how bright from 0 to 1, each a
   * dot or a letter of its own. Only a terminal shows them.
   */
  sparks?: (moment: Moment) => Spark[]
  /** The sparks' color at their brightest; without one, the flames'. */
  sparkColor?: Rgb
  /**
   * Its rows drawn in lines, for a terminal without color, where its shapes
   * would run together in shades; undefined for rows too few to draw it in.
   * Sparks show at its spaces, but not at what is `SOLID`.
   */
  letters?: (moment: Moment, rows: number) => string[] | undefined
  /**
   * The emoji in front of it, in its own rows and columns: they cannot be
   * shrunk, so with fewer rows they are left out.
   */
  emoji?: (moment: Moment) => Emoji[]
  /** Whether its time is the lamps passed, not the seconds burnt. */
  isSweeping?: boolean
  /** Drawn instead where its rows are enough, rather than shrinking this. */
  short?: Scene
}

/** The time a scene is drawn at. */
export const timeOf = (scene: Scene, { burnt, swept }: Burning) =>
  scene.isSweeping ? swept : burnt

const fitting = (scene: Scene, rows: number) =>
  scene.short && rows <= scene.short.rows ? scene.short : scene

/** The columns a scene of this many rows takes. */
export function sceneColumns(scene: Scene, rows: number): number {
  const whole = fitting(scene, rows)

  return Math.max(1, Math.round((whole.columns * rows) / whole.rows))
}

/** A flame's colors, from its edge to its heart. */
const FLAME: Ramp = [
  [0, [0xb0, 0x1c, 0x08]],
  [0.2, [0xe8, 0x3c, 0x0a]],
  [0.42, [0xff, 0x78, 0x10]],
  [0.66, [0xff, 0xb4, 0x24]],
  [0.86, [0xff, 0xe0, 0x66]],
  [1, [0xff, 0xf6, 0xc8]],
]
export const clamp = (value: number) => Math.min(1, Math.max(0, value))

export function flameColor(level: number, tint?: Tint): Rgb {
  return ramp(tintRamp(FLAME, tint), level)
}

/** A fixed random number from 0 to 1 for each pair of whole numbers. */
export function hash(x: number, y: number): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263)
  n = Math.imul(n ^ (n >>> 13), 1274126177)

  return ((n ^ (n >>> 16)) >>> 0) / 2 ** 32
}

/** Smooth noise from -1 to 1. */
export function noise(x: number, y: number): number {
  const [left, low] = [Math.floor(x), Math.floor(y)]
  const ease = (t: number) => t * t * (3 - 2 * t)
  const [across, up] = [ease(x - left), ease(y - low)]
  const row = (at: number) =>
    hash(left, at) + (hash(left + 1, at) - hash(left, at)) * across

  return (row(low) + (row(low + 1) - row(low)) * up) * 2 - 1
}

/** An empty place inside a shape drawn in lines. */
export const SOLID = '\u00a0'

/** One character of a scene; no `back` lets the terminal's own show. */
export type Cell = { glyph: string; color?: string; back?: string }

/** The points looked at in each cell, a square grid. */
const ACROSS = 4
const DOWN = 8
const POINTS = ACROSS * DOWN

/** Each block character with the points it covers, from the top left. */
const GLYPHS: { glyph: string; covers: boolean[] }[] = (() => {
  const shape = (glyph: string, covers: (x: number, y: number) => boolean) => ({
    glyph,
    covers: Array.from({ length: POINTS }, (_, i) =>
      covers(i % ACROSS, Math.floor(i / ACROSS)),
    ),
  })
  // Which quarters each covers: 1 upper left, 2 upper right, 4 and 8 below.
  const quarters = Object.entries({
    '▘': 1, '▝': 2, '▀': 3, '▖': 4, '▌': 5, '▞': 6, '▛': 7,
    '▗': 8, '▚': 9, '▐': 10, '▜': 11, '▙': 13, '▟': 14,
  })

  return [
    shape('█', () => true),
    ...[...'▁▂▃▄▅▆▇'].map((glyph, i) => shape(glyph, (_, y) => y >= 7 - i)),
    ...quarters.map(([glyph, bits]) =>
      shape(glyph, (x, y) => ((bits >> ((x < 2 ? 0 : 1) + (y < 4 ? 0 : 2))) & 1) === 1),
    ),
  ]
})()

/** What the night counts as against a flame, per point. */
const EDGE = 60_000

/**
 * The character and two colors nearest to what is seen in a cell. The ink must
 * have a color; what it leaves free may be the terminal's own background.
 */
function fit(seen: (Rgb | undefined)[]): Cell {
  const filled = seen.filter(rgb => rgb !== undefined).length
  if (filled === 0) return { glyph: ' ' }

  let best: Cell = { glyph: ' ' }
  let least = filled * EDGE
  for (const { glyph, covers } of GLYPHS) {
    // For the ink, then the paper: points, sums and the sum of squares.
    const sides = [
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
    ] as const satisfies number[][]
    for (let i = 0; i < POINTS; i++) {
      const side: number[] = sides[covers[i] ? 0 : 1]
      const rgb = seen[i]
      if (!rgb) {
        side[5]!++
        continue
      }
      side[0]!++
      side[1]! += rgb[0]
      side[2]! += rgb[1]
      side[3]! += rgb[2]
      side[4]! += rgb[0] ** 2 + rgb[1] ** 2 + rgb[2] ** 2
    }

    const [ink, paper] = sides
    if (ink[0] === 0) continue
    const spread = ([n, r, g, b, squares]: readonly number[]) =>
      n ? squares! - (r! ** 2 + g! ** 2 + b! ** 2) / n : 0
    const isPaperBare = paper[5] >= paper[0]
    const cost =
      spread(ink) +
      ink[5] * EDGE +
      (isPaperBare ? paper[0] * EDGE : spread(paper) + paper[5] * EDGE)
    if (cost >= least) continue

    const mean = ([n, r, g, b]: readonly number[]) =>
      hex([r! / n!, g! / n!, b! / n!])
    least = cost
    best = {
      glyph,
      color: mean(ink),
      ...(isPaperBare ? {} : { back: mean(paper) }),
    }
  }

  return best
}

/** Looks at the scene on an even grid, row by row from the top left. */
function survey(
  scene: Scene,
  moment: Moment,
  across: number,
  down: number,
): (Rgb | undefined)[][] {
  const look = scene.at(moment)

  return Array.from({ length: down }, (_, row) =>
    Array.from({ length: across }, (_, column) =>
      look(
        ((column + 0.5) / across - 0.5) * scene.width,
        (1 - (row + 0.5) / down) * scene.rows * 2,
      ),
    ),
  )
}

/** The sparks by the cells they fly through, as `row,column`. */
function sparkCells(scene: Scene, rows: number, moment: Moment) {
  const columns = sceneColumns(scene, rows)

  return new Map(
    (scene.sparks?.(moment) ?? []).map(spark => {
      const { x, y } = spark
      const row = rows - 1 - Math.floor((y / (scene.rows * 2)) * rows)
      const column = Math.floor((x / scene.width + 0.5) * columns)

      return [`${row},${column}`, spark] as const
    }),
  )
}

/** The emoji in front of the scene, which a screen lays over its dots. */
export function placeEmoji(scene: Scene, rows: number, moment: Moment): Emoji[] {
  const whole = fitting(scene, rows)

  return rows === whole.rows ? (whole.emoji?.(moment) ?? []) : []
}

/** The scene as rows of square dots, two to a row of text, for a screen. */
export function drawDots(scene: Scene, rows: number, moment: Moment) {
  return survey(fitting(scene, rows), moment, sceneColumns(scene, rows), rows * 2).map(line =>
    line.map(rgb => rgb && hex(rgb)),
  )
}

/** The scene in lines, or else by density alone, for terminals that show no color, nor a tint. */
export function drawShades(scene: Scene, rows: number, moment: Moment): Cell[][] {
  const whole = fitting(scene, rows)
  const sparks = sparkCells(whole, rows, moment)
  const letters = whole.letters?.(moment, rows)
  if (letters) {
    return letters.map((line, row) =>
      Array.from(line, (glyph, column) => {
        const spark = glyph === ' ' && sparks.get(`${row},${column}`)

        return { glyph: spark ? (spark.glyph ?? '·') : glyph === SOLID ? ' ' : glyph }
      }),
    )
  }
  const columns = sceneColumns(scene, rows)
  const seen = survey(whole, { ...moment, tint: undefined }, columns * 2, rows * 4)

  return Array.from({ length: rows }, (_, row) =>
    Array.from({ length: columns }, (_, column) => {
      // Red is dark and yellow bright, so green tells how hot a point is.
      const light =
        seen
          .slice(row * 4, row * 4 + 4)
          .flatMap(line => line.slice(column * 2, column * 2 + 2))
          .reduce((sum, rgb) => sum + (rgb ? 0.25 + rgb[1] / 340 : 0), 0) / 8
      if (light < 0.06) {
        const spark = sparks.get(`${row},${column}`)

        return { glyph: spark ? (spark.glyph ?? '·') : ' ' }
      }

      return {
        glyph: light < 0.35 ? '░' : light < 0.6 ? '▒' : light < 0.8 ? '▓' : '█',
      }
    }),
  )
}

const sparkColor = ({ sparkColor: own }: Scene, light: number, tint?: Tint): Rgb =>
  own
    ? tintRgb(mix([0, 0, 0], own, 0.3 + 0.7 * light), tint)
    : flameColor(0.25 + 0.6 * light, tint)

/** The scene in characters, for a terminal. */
export function drawCells(scene: Scene, rows: number, moment: Moment): Cell[][] {
  const whole = fitting(scene, rows)
  const columns = sceneColumns(scene, rows)
  const seen = survey(whole, moment, columns * ACROSS, rows * DOWN)
  const sparks = sparkCells(whole, rows, moment)
  // The second cell of an emoji is empty, as the first takes both columns.
  const emoji = new Map(
    placeEmoji(scene, rows, moment).flatMap(({ glyph, column, row, back }) =>
      [glyph, ''].map((part, i): [string, Cell] => [
        `${row},${column + i}`,
        { glyph: part, back: hex(back) },
      ]),
    ),
  )

  return Array.from({ length: rows }, (_, row) =>
    Array.from({ length: columns }, (_, column) => {
      const taken = emoji.get(`${row},${column}`)
      if (taken) return taken
      const cell = fit(
        Array.from(
          { length: POINTS },
          (_, i) =>
            seen[row * DOWN + Math.floor(i / ACROSS)]![
              column * ACROSS + (i % ACROSS)
            ],
        ),
      )
      const spark = sparks.get(`${row},${column}`)

      return cell.glyph === ' ' && spark !== undefined
        ? { glyph: spark.glyph ?? '·', color: hex(sparkColor(whole, spark.light, moment.tint)) }
        : cell
    }),
  )
}
