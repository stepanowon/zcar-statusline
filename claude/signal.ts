import { type Signal, type State, topSignal } from '../shared/tint'

/** How long the light shows that a turn has ended. */
export const DONE_MS = 2500
/** How long a waiting prompt makes the light pulse; it stays lit after. */
export const PULSE_MS = 60_000

/** How long `tool` stays in words after a tool, so that short ones do not flicker. */
export const TOOL_MS = 1000

type Status = 'busy' | 'waiting' | 'idle'

let status: Status = 'idle'
/** When the session began to wait on the person. */
let waitingSince: number | undefined
/** When the last turn ended, until the light has shown it. */
let doneAt: number | undefined
/** Tool calls under way, the subagents' among them. */
let openTools = 0
/** When the last tool call ended. */
let toolEndedAt = -Infinity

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

export function endTool(now: number) {
  toolEndedAt = now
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

/** The signal at `now` as a state, or whether the session works or rests. */
export function stateAt(now: number, isContextFull: boolean, isBusy: boolean): State {
  const signal = signalAt(now, isContextFull)
  if (signal) return signal
  if (!isBusy) return 'idle'

  return now - toolEndedAt < TOOL_MS ? 'tool' : 'working'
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
