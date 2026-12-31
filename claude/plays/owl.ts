import { PAINTS as PLUMAGE, WHOLE as OWL } from '../../shared/owl'
import { turnOf, visit } from '../ride'
import { type Draw, type Play, twinkle } from './kit'

/**
 * The owl's left wing, up, level and down, from the row of its ears. The face
 * is the one it has on the branch, and the wings are round and full of
 * feathers: with a small head it is a bat or a pigeon.
 */
const OWL_WINGS = [
  [
    ' OOO      ',
    'OOOOOO    ',
    'DOOOOOOO  ',
    ' DOWOOOOOO',
    '  D DOWOOO',
    '     D DOO',
  ],
  [
    '          ',
    '          ',
    '  OOOOOOOO',
    'OOOOOOOOOO',
    'DOWOOWOOWO',
    ' D DD DDOD',
  ],
  [
    '          ',
    '          ',
    '      OOOO',
    '    OOOOOO',
    '  OOOOWOOO',
    ' OOWOOWOOD',
    'OOOWOODD  ',
    'DD DDD    ',
  ],
]
/** A slow stroke, up, level and down, and a glide after it. */
const STROKES = [0, 1, 2, 1, 1, 1]
const STROKE_PACE = 6
/** The columns to each side of its middle, wings out, and without them. */
const WINGSPAN = 14
const OWL_HALF = 4
/** The column of its middle in the picture the status line has. */
const OWL_MIDDLE = 5
/** Where it looks while it sits, one after the other, and for how long each. */
const GLANCES = [0, -1, -1, 0, 1, 1, 0]
const GLANCE_SECONDS = 0.7
const BRANCH_HALF = 16

/** The owl flies in under the stars, looks about from a branch, and flies off. */
const perch: Draw = (stage, time) => {
  const middle = Math.floor(stage.columns / 2)
  for (let over = -BRANCH_HALF; over <= BRANCH_HALF; over++) stage.put(middle + over, 0, PLUMAGE.B)
  stage.sprite([' L ', 'LL '], middle + BRANCH_HALF - 4, 1, PLUMAGE)

  const { sat, off, share, isBack } = visit(time, 24, middle + WINGSPAN + 2, GLANCES.length * GLANCE_SECONDS)
  const isSitting = sat !== undefined
  const center = middle + off
  const low = isSitting ? 0 : Math.round(Math.max(0, stage.height - 9) * Math.sin((share * Math.PI) / 2))
  const isBlinking = isSitting && sat % (3 * GLANCE_SECONDS) > 3 * GLANCE_SECONDS - 0.2
  stage.sprite(OWL.map(row => row.slice(0, 11)), center - OWL_MIDDLE, low + 1, isBlinking ? { ...PLUMAGE, G: PLUMAGE.E! } : PLUMAGE)
  const look = isSitting ? GLANCES[Math.floor(sat / GLANCE_SECONDS)]! : isBack ? -1 : 1
  if (!isBlinking) for (const eye of [-2, 2]) stage.put(center + eye + look, low + 4, PLUMAGE.K)
  for (const foot of [-1, 1]) stage.put(center + foot, low, PLUMAGE.P)
  if (!isSitting) {
    const wing = OWL_WINGS[STROKES[turnOf(time * STROKE_PACE, STROKES.length)]!]!
    // The wings start at its ears, seven dots above its feet.
    const wingLow = low + 8 - wing.length
    stage.sprite(wing, center - WINGSPAN, wingLow, PLUMAGE)
    stage.sprite(wing, center + OWL_HALF + 1, wingLow, PLUMAGE, true)
  }
  twinkle(stage, time, 0)
}

export const OWL_PLAY: Play = {
  draw: perch,
  // Its pupils are seen in its yellow eyes.
  holes: [PLUMAGE.G, PLUMAGE.D],
}
