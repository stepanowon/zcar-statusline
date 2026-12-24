import { createRate } from '../shared/rate'
import { TRACK_CELLS, glow } from '../shared/scanner'
import { type Burning, burn } from '../shared/scene'
import { type Usage, freshTokens } from '../shared/usage'
import { keep } from './recent'

/**
 * Codex reads once a second and offers no way to draw more often, so each step
 * is this many cells: few enough that the light overlaps where it just was.
 */
const CELLS_PER_SECOND = 4
/** The speed whose afterglow the light has: long enough to bridge a step. */
const GLOW = 20
/** The longest step between two reads: one after a pause moves on no further. */
const MAX_STEP_MS = 2000
/** The time from one read to the next; none if the clock was set back. */
const stepFrom = (last: number, now: number) =>
  Math.min(MAX_STEP_MS, Math.max(0, now - last))

/** Moves the light along the track at one speed for as long as tokens are used. */
export function createLight() {
  let last: number | undefined
  let distance = 0

  return (isActive: boolean, now: number): number[] => {
    if (!isActive) {
      last = undefined
      return Array<number>(TRACK_CELLS).fill(0)
    }
    if (last !== undefined) {
      distance += (CELLS_PER_SECOND * stepFrom(last, now)) / 1000
    }
    last = now

    return glow(distance, GLOW)
  }
}

/** Keeps the fire burning from one read to the next. */
export function createFire() {
  let last: number | undefined
  let fire: Burning = { heat: 0, burnt: 0, swept: 0 }

  return (isActive: boolean, rate: number, now: number): Burning => {
    const step = stepFrom(last ?? now, now)
    fire = {
      ...burn(fire, isActive, rate, step),
      // At one speed, as the scanner: a faster light would seem to hop about.
      swept: fire.swept + (CELLS_PER_SECOND * step) / 1000,
    }
    last = now

    return fire
  }
}

/** Counts each thread's recent tokens from how its totals grow between reads. */
export function createMeter() {
  const threads = new Map<
    string,
    { seen: number; recent: ReturnType<typeof createRate> }
  >()

  return (
    id: string,
    usage: Usage | undefined,
    now: number,
    isBusy: boolean,
  ): number => {
    const seen = usage && freshTokens(usage)
    const before = threads.get(id)
    if (before) keep(threads, id, before)
    if (seen === undefined) {
      // A new thread has no totals until its first response, which counts whole.
      if (isBusy && !before) keep(threads, id, { seen: 0, recent: createRate() })
      return 0
    }
    if (!before) {
      // What was used before the first read says nothing about speed.
      keep(threads, id, { seen, recent: createRate() })
      return 0
    }
    if (seen > before.seen) before.recent.add(now, seen - before.seen)
    before.seen = seen

    return before.recent.read(now) ?? 0
  }
}
