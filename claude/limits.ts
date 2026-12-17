import type { Facts } from '../shared/items'

type Limits = Facts['limits']

/** What the sessions on this machine share, so that one asks for them all. */
export type SavedLimits = { triedAt: number; readAt: number; limits: Limits }

/** How long an answer, or a failure, stands before the next request. */
export const ASK_MS = 5 * 60_000
/** Figures read longer ago than this are not shown. */
export const STALE_MS = 30 * 60_000

type Window = { utilization?: unknown; resets_at?: unknown } | null
type Scoped = {
  kind?: unknown
  percent?: unknown
  resets_at?: unknown
  scope?: { model?: { display_name?: unknown } | null } | null
}

/**
 * The weekly limits of single models in the account's usage, each under
 * `seven_day_<model>`. A model without a limit of its own is null there, which
 * is not the same as 0% used, so it is left out.
 */
export function modelLimits(text: string): Limits {
  const usage = JSON.parse(text) as Record<string, unknown>
  const limits: Limits = []
  const add = (model: string, percentUsed: unknown, resetsAt: unknown) => {
    const kind = `seven_day_${model}`
    if (typeof percentUsed !== 'number') return
    if (limits.some(one => one.kind === kind)) return
    limits.push({
      kind,
      percentUsed,
      ...(typeof resetsAt === 'string' && { resetsAt }),
    })
  }

  for (const model of ['opus', 'sonnet']) {
    const window = usage[`seven_day_${model}`] as Window | undefined
    add(model, window?.utilization, window?.resets_at)
  }
  for (const one of Array.isArray(usage.limits)
    ? (usage.limits as Scoped[])
    : []) {
    const name = one.scope?.model?.display_name
    if (one.kind === 'weekly_scoped' && typeof name === 'string') {
      add(name.toLowerCase(), one.percent, one.resets_at)
    }
  }

  return limits
}
