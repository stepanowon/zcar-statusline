import { COLUMNS, GLASS, SAND, SURFACE, WATER, WEED, WEEDS, BUBBLE, bubblesAt, isBeside } from './fish'
import { MOVING_HEAT, type Moment, type Scene, columnAt, roamFor } from './scene'
import { tintRgb } from './tint'

/** Each looks to the left in nearly every font, so that is where they swim. */
const FISH = ['🐠', '🐟', '🐡']
/** The columns an emoji takes. */
const WIDE = 2
/** A fish drawn in letters, for a terminal without color. */
const PLAIN = '<><'

/** The columns between the panes. */
const INSIDE = COLUMNS - 2
/** The columns from one fish to the next, which keeps them apart in any row. */
const APART = 6
/** The way round: through the tank, and out of sight back to its right. */
const LOOP = APART * FISH.length
/** Columns swum in a second of burning, whatever the heat, as the goldfish does. */
const TEMPO = 3

/** The rows of water above the sand, which has the lowest row to itself. */
const waterRows = (level: number) => (level - 1) / 2

/**
 * Where each fish is: columns from the left pane, and rows up from the sand.
 * As the work dies down they swim on to their places of rest.
 */
function schoolAt({ time, heat }: Moment, level: number) {
  const roam = roamFor(heat)
  // Clear of the surface, which they would break, where the water is deep enough.
  const highest = waterRows(level) > 2 ? waterRows(level) - 1 : waterRows(level)
  const swum = Math.round((Math.floor(time * TEMPO) % LOOP) * roam + LOOP * (1 - roam))

  return FISH.map((glyph, i) => {
    const height = 0.5 + 0.5 * Math.sin(time * 1.1 + i * 2.1)

    return {
      glyph,
      left: (i * APART - swum + LOOP) % LOOP,
      row: 1 + Math.round((highest - 1) * height * roam),
    }
  })
}

const scene = (rows: number): Scene => {
  const full = rows * 2 - 1
  // The tank runs dry, to warn.
  const levelFor = ({ alarm }: Moment) => (alarm ? 3 : full)

  return {
    rows,
    columns: COLUMNS,
    width: COLUMNS,
    at: moment => {
      const { time, heat, tint } = moment
      const level = levelFor(moment)
      const bubbles = bubblesAt(time, heat, level)
      const sway = heat > MOVING_HEAT ? Math.floor(time * 1.5) % 2 : 0

      return (x, y) => {
        const column = columnAt(x, COLUMNS)
        const up = Math.floor(y)
        if (column === 0 || column === COLUMNS - 1) return GLASS
        if (up <= 1) return SAND
        if (up > level) return undefined
        if (bubbles.some(one => one.column === column && one.up === up)) return BUBBLE
        if (up < level && up <= 4 && WEEDS.some(at => at + ((up + sway) % 2) === column)) return WEED

        return tintRgb(up === level ? SURFACE : WATER, tint)
      }
    },
    emoji: moment =>
      schoolAt(moment, levelFor(moment))
        // Half an emoji cannot be drawn.
        .filter(({ left }) => left + WIDE <= INSIDE)
        .map(({ glyph, left, row }) => ({
          glyph,
          column: 1 + left,
          row: rows - 1 - row,
          back: tintRgb(WATER, moment.tint),
        })),
    letters: (moment, count) => (count === rows ? lettersAt(moment, rows, levelFor(moment)) : undefined),
  }
}

/** The tank in lines: the surface, the fish and their bubbles. */
function lettersAt(moment: Moment, rows: number, level: number): string[] {
  const lines = Array.from({ length: rows }, () => Array<string>(INSIDE).fill(' '))
  const put = (row: number, at: number, text: string) =>
    Array.from(text).forEach((glyph, i) => {
      if (at + i < INSIDE) lines[row]![at + i] = glyph
    })

  put(rows - 1 - waterRows(level), 0, '~'.repeat(INSIDE))
  put(rows - 1, 0, '_'.repeat(INSIDE))
  const school = schoolAt(moment, level)
  for (const { column, up } of bubblesAt(moment.time, moment.heat, level)) {
    const at = Math.floor(up / 2)
    if (school.some(({ left, row }) => row === at && isBeside(column - 1, left, PLAIN.length))) continue
    if (up > 1 && up < level - 1) put(rows - 1 - at, column - 1, 'o')
  }
  for (const { left, row } of school) put(rows - 1 - row, left, PLAIN)

  return lines.map(line => `|${line.join('')}|`)
}

/** Three emoji fish in a tank: they rest on the sand, and swim by to the left at work. */
export const EMOJI_FISH_TANK: Scene = { ...scene(4), short: scene(3) }
