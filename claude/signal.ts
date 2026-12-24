import { isRecent } from '../shared/clock'
import { type Signal, type State, topSignal } from '../shared/tint'

/** How long the light shows that a turn has ended. */
export const DONE_MS = 2500
/** How long a waiting prompt makes the light pulse; it stays lit after. */
export const PULSE_MS = 60_000

/** How long `tool` stays after a tool, so that short ones do not flicker. */
export const TOOL_MS = 1000

/** Which figures run low, as the items tell them. */
export type Warnings = { isContextFull: boolean; isLimitLow: boolean }

type Status = 'busy' | 'waiting' | 'idle'

let status: Status = 'idle'
/** When the session began to wait on the person. */
let waitingSince: number | undefined
/** When the turn under way began. */
let busySince: number | undefined
/** When the last turn ended, until the light has shown it. */
let doneAt: number | undefined
/** Tool calls under way, the subagents' among them. */
let openTools = 0
/** When the last tool call ended. */
let toolEndedAt = -Infinity

/**
 * What the session is doing now, as `session.state` tells it. Answers how long
 * a turn took, the waits on the person included, if this is its end.
 */
export function setStatus(next: Status, now: number): number | undefined {
  const took =
    next === 'idle' && status === 'busy' && busySince !== undefined
      ? now - busySince
      : undefined
  if (next === 'idle') busySince = undefined
  if (next === 'busy') busySince ??= now
  if (next === 'waiting' && status !== 'waiting') waitingSince = now
  if (next !== 'waiting') waitingSince = undefined
  // Only a turn that ran ends; waiting on the person and then idle is no end.
  doneAt = next === 'idle' && status === 'busy' ? now : next === 'busy' ? undefined : doneAt
  status = next

  return took
}

/** Whether a turn or a subagent runs, and not a prompt that waits on the person. */
export const isAtWork = () => status === 'busy'

export function beginTool() {
  openTools++
}

export function endTool(now: number) {
  toolEndedAt = now
  openTools = Math.max(0, openTools - 1)
}

/** The most urgent signal at `now`, given what runs low. */
function signalAt(
  now: number,
  { isContextFull, isLimitLow }: Warnings,
  isBusy: boolean,
): Signal | undefined {
  return topSignal({
    waiting: status === 'waiting',
    context: isContextFull,
    tool: openTools > 0 || (isBusy && isRecent(toolEndedAt, now, TOOL_MS)),
    done: doneAt !== undefined && isRecent(doneAt, now, DONE_MS),
    limit: isLimitLow,
  })
}

/** The signal at `now` as a state, or whether the session works or rests. */
export function stateAt(now: number, warnings: Warnings, isBusy: boolean): State {
  return signalAt(now, warnings, isBusy) ?? (isBusy ? 'working' : 'idle')
}

/** Whether the light still changes by itself: a pulse, or a turn's end fading. */
export function isSignalMoving(now: number): boolean {
  return (
    isPulsing(now) ||
    (doneAt !== undefined && isRecent(doneAt, now, DONE_MS))
  )
}

/** Whether a waiting prompt still pulses at `now`. */
export const isPulsing = (now: number) =>
  waitingSince !== undefined && isRecent(waitingSince, now, PULSE_MS)

/** How far the end of the last turn has faded, 1 just ended to 0 gone. */
export const doneLeft = (now: number) =>
  doneAt === undefined ? 0 : Math.max(0, 1 - Math.abs(now - doneAt) / DONE_MS)
