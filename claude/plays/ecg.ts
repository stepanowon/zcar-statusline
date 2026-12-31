import { PAINTS as PULSE } from '../../shared/ecg'
import { mix } from '../../shared/rgb'
import { clamp } from '../../shared/scene'
import type { Draw, Play } from './kit'

/** The heart that the trace draws, between two beats and as it beats. */
const HEARTS = [
  ['  OO   OO  ', ' OLLO OOOO ', 'OLLOOOOOOOO', 'OLOOOOOOOOD', 'OOOOOOOOOOD', ' OOOOOOOOD ', '  OOOOOOD  ', '   OOOOD   ', '    OOD    ', '     D     '],
  [
    '  OOO   OOO  ',
    ' OLLOO OOOOO ',
    'OLLOOOOOOOOOO',
    'OLOOOOOOOOOOD',
    'OOOOOOOOOOOOD',
    'OOOOOOOOOOOOD',
    ' OOOOOOOOOOD ',
    '  OOOOOOOOD  ',
    '   OOOOOOD   ',
    '    OOOOD    ',
    '     OOD     ',
    '      D      ',
  ],
] as const
/** The seconds from one trace to the next, and when in them it is drawn, and begins to go. */
const TRACE_LAP = 12
const TRACE_DRAWN = 4.5
const TRACE_GOES = 10.8
const HEARTBEAT = 0.95
/** One beat on the line, by the dots over it, and the columns from one to the next. */
const WAVEFORM = [0, 1, 1, 0, 0, -1, 6, 3, -3, -1, 0, 0, 1, 2, 1, 0]
const WAVE_COLUMNS = 22
/** The row of the line, and the columns of it that the heart takes to each side of its middle. */
const TRACE_LINE = 4
const HEART_ROOM = 5

/** A trace runs over the stage and draws a heart on its way, which then beats until all is wiped away. */
const beat: Draw = (stage, time) => {
  const { columns, height } = stage
  const middle = Math.floor(columns / 2)
  const now = time % TRACE_LAP
  const isDrawn = now > TRACE_DRAWN
  const head = (now / TRACE_DRAWN) * columns
  const tail = now > TRACE_GOES ? ((now - TRACE_GOES) / (TRACE_LAP - TRACE_GOES)) * columns : -1
  const isSeen = (x: number) => x <= head && x > tail
  const since = (now - TRACE_DRAWN) % HEARTBEAT

  // A beat of the line after the other, away from the heart.
  const levelAt = (x: number) => {
    const from = x < middle ? middle - 10 - x : x - middle - 9
    if (from < 0) return TRACE_LINE
    const step = x < middle ? WAVE_COLUMNS - 1 - ((from + 2) % WAVE_COLUMNS) : from % WAVE_COLUMNS

    return TRACE_LINE + (WAVEFORM[step - 3] ?? 0)
  }
  for (let x = 0; x < columns; x++) {
    const far = Math.abs(x - middle)
    if (!isSeen(x) || far <= HEART_ROOM) continue
    // The newest of it is bright, and then each beat of the heart, as it runs outwards.
    const glint = clamp(isDrawn ? 1 - Math.abs(far - HEART_ROOM - since * 55) / 6 : 1 - (head - x) / 5)
    const [before, up] = [x === 0 ? levelAt(0) : levelAt(x - 1), levelAt(x)]
    const [low, high] = up > before ? [before + 1, up] : up < before ? [up, before - 1] : [up, up]
    for (let at = low; at <= high; at++) stage.put(x, at, mix(mix(PULSE.G, PULSE.T, 0.75), PULSE.W, glint))
  }

  // It has no room to grow on a low stage.
  const isBig = isDrawn && since < 0.24 && height >= HEARTS[1].length
  const heart: readonly string[] = HEARTS[isBig ? 1 : 0]
  const half = Math.floor(heart[0]!.length / 2)
  const low = isBig || height <= heart.length ? 0 : 1
  const filled = isDrawn ? heart.length : (heart.length * (head - middle - half)) / (columns - middle - half)
  heart.forEach((row, at) => {
    for (let i = 0; i < row.length; i++) {
      const x = middle - half + i
      const letter = row[i]
      if (!isSeen(x) || (letter !== 'O' && letter !== 'L' && letter !== 'D')) continue
      const up = heart.length - 1 - at
      const isEdge = [heart[at - 1]?.[i], heart[at + 1]?.[i], row[i - 1], row[i + 1]].some(near => (near ?? ' ') === ' ')
      // The trace draws its outline, and it fills up from below.
      stage.put(x, low + up, up < filled ? PULSE[letter] : isEdge ? PULSE.T : undefined)
    }
  })
}

export const ECG_PLAY: Play = {
  draw: beat,
  holes: [PULSE.L],
}
