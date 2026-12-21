import { type Signal, topSignal } from '../shared/tint'

/** How long the light shows that a turn has ended. */
export const DONE_MS = 2500
/** How long a waiting prompt makes the light pulse; it stays lit after. */
export const PULSE_MS = 60_000

type Status = 'busy' | 'waiting' | 'idle'

let status: Status = 'idle'
/** When the session began to wait on the person. */
let waitingSince: number | undefined
/** When the last turn ended, until the light has shown it. */
let doneAt: number | undefined
/** Tool calls under way, the subagents' among them. */
let openTools = 0

/** What the session is doing now, as `session.state` tells it. */
export function setStatus(next: Status, now: number) {
  if (next === 'waiting' && status !== 'waiting') waitingSince = now
  if (next !== 'waiting') waitingSince = undefined
  // Only a turn that ran ends; waiting on the person and then idle is no end.
  doneAt = next === 'idle' && status === 'busy' ? now : next === 'busy' ? undefined : doneAt
  status = next
}

export function beginTool() {
  openTools++
}

export function endTool() {
  openTools = Math.max(0, openTools - 1)
}

/** The most urgent signal at `now`, given whether the context is full. */
export function signalAt(now: number, isContextFull: boolean): Signal | undefined {
  return topSignal({
    waiting: status === 'waiting',
    context: isContextFull,
    tool: openTools > 0,
    done: doneAt !== undefined && now - doneAt < DONE_MS,
  })
}

/** Whether the light still changes by itself: a pulse, or a turn's end fading. */
export function isSignalMoving(now: number): boolean {
  return (
    (waitingSince !== undefined && now - waitingSince < PULSE_MS) ||
    (doneAt !== undefined && now - doneAt < DONE_MS)
  )
}

/** Whether a waiting prompt still pulses at `now`. */
export const isPulsing = (now: number) =>
  waitingSince !== undefined && now - waitingSince < PULSE_MS

/** How far the end of the last turn has faded, 1 just ended to 0 gone. */
export const doneLeft = (now: number) =>
  doneAt === undefined ? 0 : Math.max(0, 1 - (now - doneAt) / DONE_MS)
