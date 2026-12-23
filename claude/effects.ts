import type { EffectLevel, Light } from '../shared/layout'

/** The rows the effect takes above the prompt, where it cannot lie behind everything. */
export const EFFECT_ROWS = 3

/** Cells to each particle, and how fast they go. */
const PROFILES: Record<EffectLevel, { cells: number; speed: number }> = {
  light: { cells: 90, speed: 0.75 },
  normal: { cells: 38, speed: 1 },
  heavy: { cells: 16, speed: 1.25 },
  storm: { cells: 7, speed: 1.8 },
}
/** A few rows would look empty with as few to a cell as a whole window has. */
const BAND_DENSITY = 3
const MIN_CELLS = 4
const MAX_PARTICLES = 400

/** Particles of one kind: what they look like, and the cells they go in a step. */
type Kind = {
  glyphs: readonly string[]
  colors: readonly string[]
  /** To the right. */
  dx?: number
  /** Down. */
  dy?: number
  /** Goes left as often as right. */
  isTwoWay?: boolean
}
/** From the many small ones far off to the few large ones up close. */
type Effect = readonly [far: Kind, middle: Kind, near: Kind]

// Colors of middling brightness, which show on a light terminal and a dark one.
const GRAY = ['#8a94a6']
const RED = ['#d6303a', '#f0525a']
const EMBER = ['#e8590c', '#f08c00', '#d9480f']
const GOLD = ['#d99a00', '#e8a317']
const BLUE = ['#4a90d9', '#5aa9e6']
const BROWN = ['#a9805b', '#9c8574']
const PARTY = ['#e64980', '#2f9e44', '#1c7ed6', '#e8a317', '#9c5fd6']

const BUBBLES: Kind = { glyphs: ['°', 'o'], colors: BLUE, dy: -0.2 }

/** What flies by for each light. */
export const EFFECTS: Record<Light, Effect> = {
  // Its light, sweeping to and fro.
  scanner: [
    { glyphs: ['·', '-'], colors: GRAY, dx: 0.6, isTwoWay: true },
    { glyphs: ['─'], colors: RED, dx: 1, isTwoWay: true },
    { glyphs: ['━'], colors: RED, dx: 1.6, isTwoWay: true },
  ],
  // The road rushing past.
  kitt: [
    { glyphs: ['·', '-'], colors: GRAY, dx: -0.8 },
    { glyphs: ['─'], colors: BLUE, dx: -1.4 },
    { glyphs: ['━'], colors: RED, dx: -2.2 },
  ],
  fire: [
    { glyphs: ['·', '.'], colors: EMBER, dy: -0.12 },
    { glyphs: ['*', '\''], colors: EMBER, dy: -0.22 },
    { glyphs: ['✦', '*'], colors: RED, dy: -0.36 },
  ],
  candle: [
    { glyphs: ['·', '.'], colors: GOLD, dy: -0.05 },
    { glyphs: ['+', '·'], colors: GOLD, dy: -0.08 },
    { glyphs: ['✦', '✧'], colors: GOLD, dy: -0.12 },
  ],
  wave: [
    { glyphs: ['·', '~'], colors: BLUE, dx: -0.25 },
    { glyphs: ['~', '≈'], colors: BLUE, dx: -0.4 },
    { glyphs: ['🐬', '🐳', '≈'], colors: BLUE, dx: -0.6 },
  ],
  // Stars it leaves behind on its way up.
  rocket: [
    { glyphs: ['·', '.'], colors: GRAY, dy: 0.12 },
    { glyphs: ['*', '+'], colors: GOLD, dy: 0.24 },
    { glyphs: ['✦', '|'], colors: BLUE, dy: 0.45 },
  ],
  penguin: [
    { glyphs: ['·', '.'], colors: GRAY, dy: 0.12 },
    { glyphs: ['•', '*'], colors: BLUE, dy: 0.22 },
    { glyphs: ['❅', '❆'], colors: BLUE, dy: 0.34 },
  ],
  cat: [
    { glyphs: ['·', '.'], colors: GRAY, dy: 0.08 },
    { glyphs: ['♥', '*'], colors: ['#e64980'], dy: 0.14 },
    { glyphs: ['🐾', '🧶', '🐟'], colors: GRAY, dy: 0.2 },
  ],
  puppy: [
    { glyphs: ['·', '.'], colors: GRAY, dy: 0.1 },
    { glyphs: ['♥', '•'], colors: GOLD, dy: 0.18 },
    { glyphs: ['🎾', '🦴', '🐾'], colors: GRAY, dy: 0.28 },
  ],
  coffee: [
    { glyphs: ['·', '\''], colors: BROWN, dy: -0.06 },
    { glyphs: ['~', '°'], colors: BROWN, dy: -0.12 },
    { glyphs: ['☕', '🍪', '~'], colors: BROWN, dy: -0.16 },
  ],
  fish: [
    { glyphs: ['·', '.'], colors: BLUE, dy: -0.1 },
    BUBBLES,
    { ...BUBBLES, glyphs: ['O'], dy: -0.3 },
  ],
  'emoji-fish': [
    { glyphs: ['·', '.'], colors: BLUE, dy: -0.1 },
    BUBBLES,
    { glyphs: ['🐠', '🐟', '🐡'], colors: BLUE, dx: -0.4 },
  ],
  // Its smoke, left behind as it goes to the right.
  train: [
    { glyphs: ['·', '.'], colors: GRAY, dx: -0.3 },
    { glyphs: ['°', 'o'], colors: GRAY, dx: -0.6 },
    { glyphs: ['O', '@'], colors: BROWN, dx: -0.9 },
  ],
  sign: [
    { glyphs: ['·', '.'], colors: PARTY, dy: 0.12 },
    { glyphs: ['*', '+'], colors: PARTY, dy: 0.22 },
    { glyphs: ['✦', '•'], colors: PARTY, dy: 0.32 },
  ],
}

/** Everything the module that draws the effect is told; plain data, as it has to be. */
export type EffectProps = {
  light: Light
  /** Cells to each particle. */
  cells: number
  speed: number
  isColorless: boolean
}

/** The effect of a light at a level; `heat` is the light's own, 0 to 1. */
export function effectProps(
  light: Light,
  level: EffectLevel,
  heat: number,
  isColorless: boolean,
  isBand: boolean,
): EffectProps {
  const { cells, speed } = PROFILES[level]
  // In steps, so that the drawing is not handed new props with every frame.
  const pace = Math.round((0.5 + 1.5 * heat) * 4) / 4

  return {
    light,
    cells: isBand ? Math.max(MIN_CELLS, cells / BAND_DENSITY) : cells,
    speed: speed * pace,
    isColorless,
  }
}

type Random = () => number
type Particle = {
  x: number
  y: number
  dx: number
  dy: number
  /** Where in its swaying it is, for what rises or falls. */
  phase: number
  /** 0 far off to 2 up close, which hides what is behind it. */
  layer: number
  glyph: string
  color: string
}

export type Air = { light: Light; columns: number; rows: number; steps: number; particles: Particle[] }

export const emptyAir = (light: Light): Air => ({ light, columns: 0, rows: 0, steps: 0, particles: [] })

const pick = <T>(list: readonly T[], random: Random): T => list[Math.floor(random() * list.length)]!

/** A new particle: anywhere, or just coming in at the edge it moves away from. */
function spawn({ light, columns, rows }: Air, isAnywhere: boolean, random: Random): Particle {
  const roll = random()
  const layer = roll < 0.55 ? 0 : roll < 0.85 ? 1 : 2
  const { glyphs, colors, dx = 0, dy = 0, isTwoWay } = EFFECTS[light][layer]!
  const pace = 0.8 + random() * 0.4
  const way = isTwoWay && random() < 0.5 ? -1 : 1
  const particle = {
    x: random() * columns,
    y: random() * rows,
    dx: dx * pace * way,
    dy: dy * pace,
    phase: random() * Math.PI * 2,
    layer,
    glyph: pick(glyphs, random),
    color: pick(colors, random),
  }
  if (isAnywhere) return particle
  if (particle.dx !== 0) return { ...particle, x: particle.dx > 0 ? 0 : columns - 0.01 }

  return { ...particle, y: particle.dy > 0 ? 0 : rows - 0.01 }
}

/** The air sized to its room, with as many particles as belong in it. */
export function fitAir(air: Air, columns: number, rows: number, cells: number, random: Random = Math.random): Air {
  const count = Math.min(MAX_PARTICLES, Math.max(1, Math.round((columns * rows) / cells)))
  if (air.columns === columns && air.rows === rows && air.particles.length === count) return air
  const sized = { ...air, columns, rows }
  const kept = air.particles.filter(({ x, y }) => x < columns && y < rows).slice(0, count)

  return {
    ...sized,
    particles: [...kept, ...Array.from({ length: count - kept.length }, () => spawn(sized, true, random))],
  }
}

/** The air a step on; what leaves it comes in anew. */
export function stepAir(air: Air, speed: number, random: Random = Math.random): Air {
  const steps = air.steps + 1

  return {
    ...air,
    steps,
    particles: air.particles.map(one => {
      const isDrifting = one.dx === 0
      const sway = isDrifting ? Math.sin(steps / 14 + one.phase) * 0.08 * (one.layer + 1) : 0
      const x = one.x + one.dx * speed + sway
      const y = one.y + one.dy * speed
      if (y < 0 || y >= air.rows || (!isDrifting && (x < 0 || x >= air.columns))) {
        return spawn(air, false, random)
      }

      return { ...one, y, x: (x + air.columns) % air.columns }
    }),
  }
}

export type Run = { text: string; color?: string }

/** An emoji takes two columns, every other glyph here one. */
export const widthOf = (glyph: string) => (/\p{Emoji_Presentation}/u.test(glyph) ? 2 : 1)

/** The air's rows, each in runs of blanks and glyphs that fill its columns. */
export function drawAir({ columns, rows, particles }: Air): Run[][] {
  const cells: (Particle | 'covered' | undefined)[][] = Array.from({ length: rows }, () => [])
  // The near ones first, as they hide the others.
  for (const one of [...particles].sort((a, b) => b.layer - a.layer)) {
    const row = cells[Math.floor(one.y)]
    const column = Math.floor(one.x)
    const isWide = widthOf(one.glyph) === 2
    if (!row || row[column] || (isWide && (column + 1 >= columns || row[column + 1]))) continue
    row[column] = one
    if (isWide) row[column + 1] = 'covered'
  }

  return cells.map(row => {
    const runs: Run[] = []
    let blank = ''
    for (let column = 0; column < columns; column++) {
      const cell = row[column]
      if (cell === 'covered') continue
      if (!cell) {
        blank += ' '
        continue
      }
      if (blank) runs.push({ text: blank })
      blank = ''
      runs.push({ text: cell.glyph, color: cell.color })
    }
    if (blank) runs.push({ text: blank })

    return runs
  })
}
