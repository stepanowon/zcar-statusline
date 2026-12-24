/** How the figures get across the stage. */

export type Rider = {
  /** The left column of its picture. */
  x: number
  /** Whether it is on its way back, to the left. */
  isBack: boolean
  /** Columns behind it, seen from where it goes: 1 is right behind its tail. */
  behind: (distance: number) => number
  /** Columns before it: 1 is right before its nose. */
  ahead: (distance: number) => number
  /** How far it has come. */
  gone: number
}

export type Route = {
  /** Tells how far it has come once it is `along`, if it does not go evenly; it has to rise. */
  path?: (along: number) => number
  /** Where along its way it has left the stage. */
  length?: number
}

/** A figure that crosses the stage, then comes back the other way. */
export function ride(
  columns: number,
  distance: number,
  width: number,
  { path = along => along, length = columns + width }: Route = {},
): Rider {
  const isBack = Math.floor(distance / length) % 2 === 1
  const gone = path(distance % length)
  const x = Math.floor(isBack ? columns - gone : gone - width)

  return {
    x,
    isBack,
    gone,
    behind: far => (isBack ? x + width - 1 + far : x - far),
    ahead: far => (isBack ? x - far : x + width - 1 + far),
  }
}

/** Time that goes in fits and starts, for what stops and runs on again. */
export const inBursts = (time: number, beat: number) => time + (0.95 * Math.sin(time * beat)) / beat
/** How fast that goes: 0 as it stops, 1 at its fastest. */
export const burstAt = (time: number, beat: number) => (1 + Math.cos(time * beat)) / 2

/** Which of `many` drawings is shown after `steps`, which is below 0 before the entrance. */
export const turnOf = (steps: number, many: number) => ((Math.floor(steps) % many) + many) % many

/** A figure that comes from one side, stays in the middle for `stay` seconds, and goes on: now from the left, now from the right. */
export function visit(time: number, speed: number, way: number, stay: number) {
  const flight = way / speed
  const lap = 2 * flight + stay
  const since = (time % lap) - flight
  const isBack = Math.floor(time / lap) % 2 === 1
  // How far from the middle it is: before it, then past it.
  const off = since < 0 ? since * speed : Math.max(0, since - stay) * speed

  return {
    /** The seconds it has stayed; undefined while it is on its way. */
    sat: since >= 0 && since < stay ? since : undefined,
    off: isBack ? -off : off,
    /** The share of its way that is, 0 to 1. */
    share: Math.min(1, Math.abs(off) / way),
    isBack,
  }
}
