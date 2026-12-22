import { type Rgb, mix } from './rgb'
import { type Scene, clamp, hash } from './scene'
import { type Tint, tintRgb } from './tint'

/**
 * Four dancers on a stage, after the girl group BESTie: a tribute in pixels,
 * which are too few to picture anyone.
 */
const DANCERS: { hair: Rgb; outfit: Rgb }[] = [
  { hair: [0x5a, 0x34, 0x20], outfit: [0xff, 0x5c, 0xa8] },
  { hair: [0xc8, 0x8c, 0x3c], outfit: [0x9c, 0x6c, 0xff] },
  { hair: [0x8c, 0x30, 0x30], outfit: [0xff, 0xc0, 0x30] },
  { hair: [0x44, 0x40, 0x54], outfit: [0x30, 0xd0, 0xa8] },
]
const SKIN: Rgb = [0xf4, 0xc8, 0xa4]
const BOOTS: Rgb = [0xe8, 0xe8, 0xf4]
const STAGE: Rgb = [0xc8, 0x3c, 0x9c]
const CONFETTI: Rgb = [0xff, 0xd8, 0x70]

/** Each takes three columns, with one between them. */
const PITCH = 4
const COLUMNS = PITCH * DANCERS.length - 1

/** Where the arms and legs are: arms up, out or down on each side; legs apart or not. */
type Pose = { left: Arm; right: Arm; isApart: boolean }
type Arm = 'up' | 'out' | 'down'

const REST: Pose = { left: 'down', right: 'down', isApart: false }
/** The routine, a pose a beat. */
const ROUTINE: Pose[] = [
  { left: 'up', right: 'out', isApart: true },
  { left: 'out', right: 'up', isApart: false },
  { left: 'up', right: 'out', isApart: true },
  { left: 'up', right: 'up', isApart: false },
  { left: 'out', right: 'out', isApart: true },
  { left: 'down', right: 'up', isApart: false },
  { left: 'up', right: 'down', isApart: true },
  { left: 'up', right: 'up', isApart: true },
]

/** One dancer's pixel, `side` -1 to 1 across and `up` from the feet. */
function dancer(side: number, up: number, legs: number, pose: Pose, at: number): Rgb | undefined {
  const { hair, outfit } = DANCERS[at]!
  const torso = up - legs
  if (torso < 0) {
    if (pose.isApart ? side === 0 : side !== 0) return undefined

    return up === 0 ? BOOTS : SKIN
  }
  if (side === 0) {
    return torso < 2 ? outfit : torso === 2 ? SKIN : torso === 3 ? hair : undefined
  }
  const arm = side < 0 ? pose.left : pose.right
  // Raised, a hand is beside the hair: beside the face it would run into it.
  const hand = arm === 'up' ? 3 : arm === 'out' ? 1 : 0

  return torso === hand ? SKIN : undefined
}

/** The stage in `rows`, the dancers' legs `legs` high. */
const stage = (rows: number, legs: number): Scene => ({
  rows,
  columns: COLUMNS,
  width: COLUMNS,
  at: (time, heat, tint) => {
    // Dimmed at rest, and fully lit from the first token.
    const light = 0.6 + 0.4 * clamp(heat / 0.7)
    const isDancing = heat > 0.35
    const beat = time * 1.9
    const lit = (rgb: Rgb): Rgb => mix([0, 0, 0], rgb, light)
    const dancers = DANCERS.map((_, i) => {
      // Every other round each comes in a beat after the one beside them.
      const own = Math.floor(beat) - (Math.floor(beat / 8) % 2 === 1 ? i : 0)
      const pose = isDancing ? ROUTINE[((own % 8) + 8) % 8]! : REST
      // They leap, where there is room, once many tokens are used.
      const leap = rows > 3 && heat > 0.88 && own % 2 === 0 && beat % 1 < 0.6 ? 1 : 0

      return { pose, leap }
    })

    return (x, y) => {
      const column = Math.floor(x + COLUMNS / 2)
      if (y < 1) {
        // Footlights that run along the stage; the tint is in them at rest too.
        const isOn = isDancing && (column + Math.floor(beat * 2)) % 3 === 0

        return tintRgb(mix([0, 0, 0], isOn ? [0xff, 0xa8, 0xe0] : STAGE, isOn ? 1 : light * 0.7), tint)
      }
      const side = (column % PITCH) - 1
      if (side > 1) return undefined
      const at = Math.floor(column / PITCH)
      const one = dancers[at]
      if (!one) return undefined
      const seen = dancer(side, Math.floor(y) - 1 - one.leap, legs, one.pose, at)
      if (!seen) return undefined

      return seen === DANCERS[at]!.outfit ? tintRgb(lit(seen), tint) : lit(seen)
    }
  },
  sparks: (time, heat) =>
    Array.from({ length: 6 }, (_, i) => {
      const fall = time * (0.5 + 0.07 * i) + i * 0.29
      const age = fall - Math.floor(fall)

      return {
        x: (hash(Math.floor(fall), i + 60) - 0.5) * (COLUMNS - 0.1),
        y: rows * 2 * (1 - age) - 0.01,
        light: 0.5 + 0.5 * hash(i, 3),
        isThrown: heat > 0.88,
      }
    }).filter(({ isThrown, y }) => isThrown && y >= 0),
  sparkColor: CONFETTI,
})

/** Three rows hold no leap and shorter legs. */
export const BESTIE: Scene = { ...stage(4, 2), short: stage(3, 1) }
