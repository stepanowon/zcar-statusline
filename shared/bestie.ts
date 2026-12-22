import { type Rgb, mix } from './rgb'
import { type Scene, clamp, hash } from './scene'
import { type Tint, tintRgb } from './tint'

const HAIR: Rgb = [0x7a, 0x42, 0x26]
const SKIN: Rgb = [0xf6, 0xca, 0xa8]
const DRESS: Rgb = [0xff, 0x4c, 0x9c]
const BOOTS: Rgb = [0xf0, 0xf0, 0xfa]
const STAGE: Rgb = [0xc8, 0x3c, 0x9c]
const FOOTLIGHT: Rgb = [0xff, 0xa8, 0xe0]
const CONFETTI: Rgb = [0xff, 0xd8, 0x70]

type Point = readonly [x: number, y: number]
/** Where a dancer has everything, y up from the stage; left is the viewer's. */
type Pose = {
  hips: number
  /** Where she looks, -1 to 1: the face turns within the hair. */
  look: number
  left: Point
  right: Point
  leftFoot: number
  rightFoot: number
  lift: number
}

const REST: Pose = {
  hips: 0, look: 0, lift: 0,
  left: [-2, 2.3], right: [2, 2.3], leftFoot: -1, rightFoot: 1,
}
/** A condition counted off on a raised hand, the other on the waist. */
const count = (hips: number, hand: Point): Pose => ({
  hips, look: 0, lift: 0,
  left: [hips - 1, 2.9], right: hand, leftFoot: -1, rightFoot: 1,
})
/**
 * Eight beats after what is told of the dance to "Love Options": conditions
 * counted off to the words, a coy turn of the head, and arms and legs thrown
 * wide. The order and the sides are made up here, not the choreography's.
 */
const ROUTINE: Pose[] = [
  count(-0.5, [2.6, 5.2]),
  count(0.5, [2.6, 6.8]),
  count(-0.5, [2.6, 5.2]),
  count(0.5, [2.6, 6.8]),
  // A hand by the cheek, looking away and back.
  { ...count(-0.4, [2, 5.2]), look: -1 },
  { ...count(-0.4, [2, 5.2]), look: 1 },
  { ...REST, left: [-3.6, 5.6], right: [3.6, 5.6], leftFoot: -2, rightFoot: 2 },
  { ...REST, left: [-2, 3.4], right: [2, 3.4], lift: 0.5 },
]

/** Beats per second of burning: the song's 123 a minute at a usual speed. */
const TEMPO = 1.39

const between = (from: number, to: number, share: number) => from + (to - from) * share

/** The pose at a beat: each is struck in its first half and then held. */
function poseAt(beat: number): Pose {
  const at = Math.floor(beat)
  const t = clamp((beat - at) / 0.55)
  const share = t * t * (3 - 2 * t)
  const [from, to] = [ROUTINE[(at + 7) % 8]!, ROUTINE[at % 8]!]
  const number = (key: 'hips' | 'look' | 'lift' | 'leftFoot' | 'rightFoot') =>
    between(from[key], to[key], share)
  const point = (key: 'left' | 'right'): Point => [
    between(from[key][0], to[key][0], share),
    between(from[key][1], to[key][1], share),
  ]

  return {
    hips: number('hips'), look: number('look'), lift: number('lift'),
    left: point('left'), right: point('right'),
    leftFoot: number('leftFoot'), rightFoot: number('rightFoot'),
  }
}

/** How far a point is from the line between two others. */
function away(x: number, y: number, [ax, ay]: Point, [bx, by]: Point): number {
  const [dx, dy] = [bx - ax, by - ay]
  const along = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))

  return Math.hypot(x - ax - along * dx, y - ay - along * dy)
}

/** An arm from the shoulder over the elbow, which stands out from the body. */
function isOnArm(x: number, y: number, shoulder: Point, hand: Point, side: -1 | 1) {
  const reach = Math.hypot(hand[0] - shoulder[0], hand[1] - shoulder[1])
  const bend = Math.max(0, 2.6 - reach) * 0.55
  const elbow: Point = [
    (shoulder[0] + hand[0]) / 2 + side * bend,
    (shoulder[1] + hand[1]) / 2 - bend * 0.4,
  ]

  return Math.min(away(x, y, shoulder, elbow), away(x, y, elbow, hand)) < 0.38
}

/** The dancer at a point, y up from the stage. */
function dancer(x: number, height: number, pose: Pose): Rgb | undefined {
  const y = height - pose.lift
  const { hips, look } = pose
  // The shoulders give way to the hips.
  const chest = -hips * 0.2

  if (isOnArm(x, y, [chest - 0.6, 4.3], pose.left, -1)) return SKIN
  if (isOnArm(x, y, [chest + 0.6, 4.3], pose.right, 1)) return SKIN
  // The face fills a column of its own, or its color would blur into the hair's;
  // turned away, it is the next one.
  if (Math.abs(x - Math.round(look)) < 0.5 && y >= 5.25 && y < 6.25) return SKIN
  // Long hair, down to the shoulders.
  if (y >= 4.6 && y < 7.25 && Math.abs(x) < 1.5) {
    return y < 5.25 && Math.abs(x) < 0.5 ? SKIN : HAIR
  }
  if (y >= 1.9 && y < 4.6) {
    const down = (4.6 - y) / 2.7
    const middle = between(chest, hips, down)
    // In at the waist and out to the hem.
    const half = 0.75 - 0.5 * down + 1.05 * down * down
    if (Math.abs(x - middle) < half) return DRESS
  }
  for (const [foot, side] of [[pose.leftFoot, -0.35], [pose.rightFoot, 0.35]] as const) {
    if (y >= 0 && y < 2.2 && away(x, y, [hips + side, 2.2], [foot, 0]) < 0.5) {
      return y < 1 ? BOOTS : SKIN
    }
  }

  return undefined
}

const COLUMNS = 13
/** The stage's height. */
const FLOOR = 0.75

/** One dancer on a stage of `rows`, drawn `wide` and `tall` times her size. */
const stage = (rows: number, wide: number, tall: number): Scene => ({
  rows,
  columns: COLUMNS,
  width: COLUMNS,
  at: (time, heat, tint) => {
    // Dimmed at rest, and fully lit from the first token.
    const light = 0.6 + 0.4 * clamp(heat / 0.7)
    const isDancing = heat > 0.35
    const beat = time * TEMPO
    const pose = isDancing ? poseAt(beat) : REST
    const lit = (rgb: Rgb) => mix([0, 0, 0], rgb, light)

    return (x, y) => {
      if (y < FLOOR) {
        // Footlights that run along with the beat; the tint is in them at rest too.
        const isOn = isDancing && (Math.floor(x + COLUMNS / 2) + Math.floor(beat * 2)) % 3 === 0

        return tintRgb(isOn ? FOOTLIGHT : mix([0, 0, 0], STAGE, light * 0.7), tint)
      }
      const seen = dancer(x / wide, (y - FLOOR) / tall, pose)
      if (!seen) return undefined

      return seen === DRESS ? tintRgb(lit(seen), tint) : lit(seen)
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

/**
 * A solo on stage after the girl group BESTie: a tribute in a few pixels,
 * which pictures none of its members.
 */
export const BESTIE: Scene = { ...stage(4, 1, 1), short: stage(3, 1, 0.62) }
