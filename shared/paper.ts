/** The paper that a heartbeat is drawn on, which goes on at one speed. */

/** The columns of it that are kept. */
export const PAPER_COLUMNS = 15
/** The columns a second it goes on by. */
const PACE = 9
/** The share of the way to the most tokens from which the beats are hurried. */
const HURRIED = 0.5

export type Paper = {
  /** How far each column's mark reaches from the line: up, or down below 0. The last is the newest. */
  marks: number[]
  /** The columns since the last peak. */
  since: number
  /** What is still to come of the beat being drawn. */
  ahead: number[]
  /** The columns until the next beat, and the part of one that is due. */
  wait: number
  due: number
}

export const BLANK: Paper = { marks: Array<number>(PAPER_COLUMNS).fill(0), since: PAPER_COLUMNS, ahead: [], wait: 0, due: 0 }

/**
 * A beat and the columns from it to the next one, from plain work at `level` 0
 * to the most tokens at 1: ever closer and higher. A hurried one has no room
 * for the small waves around its peak.
 */
function beatFor(level: number) {
  const high = Math.round(3 + 2 * level)

  return {
    marks: level > HURRIED ? [high, -2] : [1, 0, high, -1, 0, 1],
    length: Math.round(10 - 6 * level),
  }
}

/** The paper `elapsed` milliseconds on, with new beats on it while `isBeating`. */
export function feed(paper: Paper, isBeating: boolean, level: number, elapsed: number): Paper {
  const next = { ...paper, marks: [...paper.marks], due: paper.due + (elapsed / 1000) * PACE }
  for (; next.due >= 1; next.due--) {
    next.wait--
    if (isBeating && next.wait <= 0 && next.ahead.length === 0) {
      const beat = beatFor(level)
      next.ahead = beat.marks
      next.wait = beat.length
    }
    const [mark = 0, ...rest] = next.ahead
    next.ahead = rest
    next.marks = [...next.marks.slice(1), mark]
    next.since = mark > 1 ? 0 : next.since + 1
  }

  return next
}

/** The paper as it is after `time` seconds of even beats, where none was kept. */
export function paperAt(time: number, level: number): Paper {
  const { marks, length } = beatFor(level)
  const step = Math.floor(time * PACE)
  const markAt = (at: number) => marks[((at % length) + length) % length] ?? 0
  const since = Array.from({ length }, (_, i) => markAt(step - i)).findIndex(mark => mark > 1)

  return { ...BLANK, marks: BLANK.marks.map((_, i) => markAt(step - PAPER_COLUMNS + 1 + i)), since }
}
