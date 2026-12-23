import type { EngineInterface } from 'claude-code'

import { isRecent } from '../shared/clock'
import type { Facts } from '../shared/items'

type Limits = Facts['limits']

/** What the sessions on this machine share, so that one asks for them all. */
type SavedLimits = { triedAt: number; readAt: number; limits: Limits }

/** How long an answer, or a failure, stands before the next request. */
const ASK_MS = 5 * 60_000
/** Figures read longer ago than this are not shown. */
const STALE_MS = 30 * 60_000
const USAGE_URL = 'https://api.anthropic.com/api/oauth/usage'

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

/**
 * The weekly limits of single models. The engine reports only the overall
 * ones, so the account's usage is asked for, with the session's own sign-in:
 * the engine adds the credential, which this module never sees.
 */
export async function readModelLimits($: EngineInterface, now: number) {
  const saved = (await $.store.get('modelLimits')) as SavedLimits | undefined
  const standing =
    saved && isRecent(saved.readAt, now, STALE_MS) ? saved.limits : undefined
  if (saved && isRecent(saved.triedAt, now, ASK_MS)) return standing

  // Noted before asking, so that other sessions do not ask as well.
  const tried = { limits: [], readAt: 0, ...saved, triedAt: now }
  await $.store.set('modelLimits', tried)
  const auth = await $.session.authorize()
  // Only a claude.ai sign-in has weekly limits.
  if (auth?.kind !== 'bearer') return undefined

  // Rejects when offline or too slow, which says no more than a bad status.
  const answer = await $.http
    .fetch(USAGE_URL, {
      auth: auth.handle,
      headers: { 'anthropic-beta': 'oauth-2025-04-20' },
      timeoutMs: 10_000,
    })
    .catch(() => undefined)
  if (!answer?.ok) return standing

  const limits = modelLimits(answer.text)
  await $.store.set('modelLimits', { limits, readAt: now, triedAt: now })

  return limits
}
