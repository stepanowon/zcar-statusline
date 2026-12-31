import { hash } from '../../shared/scene'
import { HEM, MAT, PAINTS as HANBOK, type Pose, poseAt } from '../../shared/sebae'
import { turnOf, visit } from '../ride'
import { type Dots, type Draw, type Play, twinkle } from './kit'

/** The boy and the girl from the front, in each pose of their bow. */
const BOY: Record<Pose, string[]> = {
  stand: [
    '    NNN    ',
    '  NNNGNNN  ',
    '  NNGGGNN  ',
    '  HSKSKSH  ',
    '  HPSSSPH  ',
    '   BBWBB   ',
    '  BBBWBBB  ',
    '  BCCSCCB  ',
    '   TT TT   ',
  ],
  raise: [
    '    NNN    ',
    '  NNNGNNN  ',
    '  NNGGGNN  ',
    '  CCSSSCC  ',
    ' BBPSSSPBB ',
    '  BBBWBBB  ',
    '   BBWBB   ',
    '   BBBBB   ',
    '   TT TT   ',
  ],
  kneel: [
    '    NNN    ',
    '  NNNGNNN  ',
    '  NNGGGNN  ',
    '  HSKSKSH  ',
    '  HPSSSPH  ',
    ' BBBBWBBBB ',
    'TTBCCSCCBTT',
  ],
  bow: [
    '   BBBBB   ',
    '  BBNNNBB  ',
    ' BBNNGNNBB ',
    'CSSNNNNNSSC',
  ],
}
const GIRL: Record<Pose, string[]> = {
  stand: [
    '    HHH    ',
    '  HHHHHHH  ',
    '  HHHSHHH  ',
    '  HSKSKSH  ',
    '  HPSSSPH  ',
    '   YYWYY   ',
    '  YYYWYYY  ',
    '  RCCSCCR  ',
    ' RRRRRRRRR ',
  ],
  raise: [
    '    HHH    ',
    '  HHHHHHH  ',
    '  HHHHHHH  ',
    '  CCSSSCC  ',
    ' YYPSSSPYY ',
    '  YYYWYYY  ',
    '   RRRRR   ',
    '  RRRRRRR  ',
    ' RRRRRRRRR ',
  ],
  kneel: [
    '    HHH    ',
    '  HHHHHHH  ',
    '  HHHSHHH  ',
    '  HSKSKSH  ',
    '  HPSSSPH  ',
    ' YYYYWYYYY ',
    'RRRCCSCCRRR',
  ],
  bow: [
    '   YYYYY   ',
    '  RRHHHRR  ',
    ' RRHHHHHRR ',
    'CSSHHHHHSSC',
  ],
}
/** The columns from the middle of each to that of the stage, once they are there. */
const BESIDE = 7
const CHILD_HALF = 5
/** The seconds they stay: for one bow, and the beats of it in a second. */
const BOW_SECONDS = 6
const BOW_BEATS = 1.5

/** The colors a firework has, one after the other. */
const FIREWORKS = [HANBOK.R, HANBOK.G, HANBOK.B, HANBOK.C]
const BURST_SECONDS = 2.4

/** A firework over the stage, which opens and goes out before the next one, elsewhere. */
function burst(stage: Dots, time: number, seed: number) {
  const count = Math.floor(time / BURST_SECONDS)
  const age = (time / BURST_SECONDS) % 1
  const x = (0.1 + 0.8 * hash(count, seed)) * stage.columns
  const up = stage.height - 4
  const color = FIREWORKS[(count + seed) % FIREWORKS.length]!
  if (age > 0.85) return
  for (let i = 0; i < 10; i++) {
    const turn = (i * Math.PI) / 5
    for (const far of age < 0.35 ? [age * 9] : [age * 9, age * 9 - 2]) {
      stage.speck(x + Math.cos(turn) * far * 1.3, up + Math.sin(turn) * far * 0.6, color)
    }
  }
}

/** The two come in from either side, make their deep bow together on the mat, and go again. */
const greet: Draw = (stage, time) => {
  const middle = Math.floor(stage.columns / 2)
  const { sat, off } = visit(time, 14, middle - BESIDE + CHILD_HALF + 1, BOW_SECONDS)
  const far = BESIDE + Math.round(Math.abs(off))
  stage.line(0, column => (Math.abs(column - middle) < 2 * BESIDE + 1 ? MAT : Math.abs(column - middle) === 2 * BESIDE + 1 ? HEM : undefined))
  // They hop a little with each step.
  const low = 1 + (sat === undefined ? turnOf(time * 5, 2) : 0)
  const isLow = stage.height < 11
  const pose = sat === undefined ? 'stand' : poseAt(sat * BOW_BEATS)
  stage.sprite(BOY[pose], middle - far - CHILD_HALF, isLow ? 1 : low, HANBOK)
  stage.sprite(GIRL[pose], middle + far - CHILD_HALF, isLow ? 1 : low, HANBOK)
  burst(stage, time, 1)
  burst(stage, time + BURST_SECONDS / 2, 2)
  twinkle(stage, time, 0)
}

export const SEBAE_PLAY: Play = {
  draw: greet,
  // Their eyes are seen on their faces, and their hands between their sleeves.
  holes: [HANBOK.S, HANBOK.P, HANBOK.W, HANBOK.G],
}
