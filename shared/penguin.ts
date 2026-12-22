import type { Rgb } from './rgb'
import { type Scene, clamp, hash } from './scene'
import { tintRgb } from './tint'

/** What each letter of the pictures below is painted in. */
const PAINTS: Record<string, Rgb> = {
  // Not black, which a dark terminal would swallow.
  B: [0x3c, 0x50, 0x80],
  W: [0xf4, 0xf6, 0xfc],
  O: [0xff, 0x9c, 0x28],
  S: [0xe8, 0x38, 0x38],
}
const ICE: Rgb = [0x8c, 0xc8, 0xec]
const SNOW: Rgb = [0xf0, 0xf6, 0xff]

/**
 * The penguin from the front, a letter to a square dot, so that its colors
 * stay clear of each other: two dots make one character.
 */
const HEAD = [' BBB ', 'BWBWB', 'BBOBB']
const BODY = ['SSSSS', 'BWWWB', 'BWWWB']
/** Seen from the crown down, without the crown and a row of the belly. */
const LOW_HEAD = HEAD.slice(1)
const LOW_BODY = BODY.slice(0, 2)

const COLUMNS = 15
/** The columns to each side of its middle that the penguin needs, wings out. */
const REACH = 3
const PATH = COLUMNS - 1 - 2 * REACH

/**
 * Steps per second of burning: about three a second at work, an odd number, so
 * that it leans the other way each time even when redrawn once a second.
 */
const TEMPO = 2

const scene = (rows: number, head: string[], body: string[]): Scene => ({
  rows,
  columns: COLUMNS,
  width: COLUMNS,
  at: (time, heat, tint) => {
    const isWalking = heat > 0.1
    const step = Math.floor(time * TEMPO)
    // To and fro, a column a step.
    const along = step % (2 * PATH)
    const isBound = along < PATH ? 1 : -1
    const place = (along < PATH ? along : 2 * PATH - along) - PATH / 2
    // It comes back to the middle as the work dies down, and stands there.
    const middle = REACH + PATH / 2 + Math.round(place * clamp(heat / 0.7))
    // It leans over the foot it stands on, and lifts the other.
    const lean = isWalking ? (step % 2 === 0 ? -1 : 1) : 0
    // With many tokens it flaps as it goes.
    const isFlapping = heat > 0.88 && (time * TEMPO) % 1 < 0.5
    const picture = [...head, ...body]

    return (x, y) => {
      const column = Math.floor(x + COLUMNS / 2)
      const up = Math.floor(y)
      if (up < 1) return tintRgb(ICE, tint)

      const across = column - middle
      if (up === 1) {
        const isFoot = across === -1 ? lean <= 0 : across === 1 && lean >= 0

        return isFoot ? PAINTS.O : undefined
      }
      const row = picture.length + 1 - up
      if (row < 0) return undefined
      // The head goes with the lean, and the beak points where it walks.
      const isHead = row < head.length
      const at = across - (isHead ? lean : 0)
      if (isHead && row === head.length - 1 && isWalking && Math.abs(at) < 2) {
        return at === isBound ? PAINTS.O : PAINTS.B
      }
      // The wings stand out below the scarf, or beside it when they flap.
      if (Math.abs(at) === 3) {
        return row === head.length + (isFlapping ? 0 : 1) ? PAINTS.B : undefined
      }
      const letter = picture[row]?.[at + 2]
      const paint = letter && PAINTS[letter]
      if (!paint) return undefined

      return letter === 'S' ? tintRgb(paint, tint) : paint
    }
  },
  // Snowfall, thicker once many tokens are used.
  sparks: (time, heat) =>
    Array.from({ length: 6 }, (_, i) => {
      const fall = time * (0.4 + 0.06 * i) + i * 0.29
      const age = fall - Math.floor(fall)

      return {
        x: (hash(Math.floor(fall), i + 60) - 0.5) * (COLUMNS - 0.1),
        y: rows * 2 * (1 - age) - 0.01,
        light: 0.5 + 0.5 * hash(i, 3),
        isFalling: heat > (i < 3 ? 0.5 : 0.88),
      }
    }).filter(({ isFalling, y }) => isFalling && y >= 0),
  sparkColor: SNOW,
})

/** A penguin with a scarf that waddles to and fro on the ice. */
export const PENGUIN: Scene = {
  ...scene(4, HEAD, BODY),
  short: scene(3, LOW_HEAD, LOW_BODY),
}
