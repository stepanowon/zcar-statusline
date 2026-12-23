import type { Facts } from '../shared/items'
import type { Usage } from '../shared/usage'

/** The parts read here of the snapshot Codex sends; any may be absent. */
type Window = {
  used_percent?: number | null
  window_minutes?: number | null
  resets_at?: number | null
}
export type State = {
  account?: {
    rate_limits?: {
      limit_id: string
      primary_limit?: Window | null
      secondary_limit?: Window | null
    }[]
  }
  app?: { cli_version?: string }
  thread?: {
    id?: string
    agent?: { state?: string }
    model?: { display_name?: string; reasoning_level?: string }
    workspace?: { cwd?: string }
    usage?: {
      context?: {
        context_window_size?: number
        used_tokens?: number
        used_percentage?: number
      }
      total?: {
        cache_read_input_tokens: number
        cache_write_input_tokens: number
        other_input_tokens: number
        output_tokens: number
      }
      cost?: { total_cost_usd?: number }
    }
  }
}

/** Limits are told apart by their length, in minutes. */
const KINDS: Record<number, string> = { 300: 'five_hour', 10080: 'seven_day' }

/** A version 7 UUID, which thread ids are, opens with its time of creation. */
export function createdAt(id: string | undefined): number | undefined {
  const [, high, low] = /^([\da-f]{8})-([\da-f]{4})-7/i.exec(id ?? '') ?? []

  return high && low ? parseInt(high + low, 16) : undefined
}

export function readUsage(state: State): Usage | undefined {
  const total = state.thread?.usage?.total

  return (
    total && {
      input_tokens: total.other_input_tokens,
      cache_creation_input_tokens: total.cache_write_input_tokens,
      cache_read_input_tokens: total.cache_read_input_tokens,
      output_tokens: total.output_tokens,
    }
  )
}

export function readLimits(state: State): Facts['limits'] {
  const all = state.account?.rate_limits ?? []
  // Single models may have limits of their own next to the account's.
  const own = all.find(one => one.limit_id === 'codex') ?? all[0]

  return [own?.primary_limit, own?.secondary_limit].flatMap(window => {
    const kind = KINDS[window?.window_minutes ?? 0]
    if (typeof window?.used_percent !== 'number' || !kind) return []

    return {
      kind,
      percentUsed: window.used_percent,
      resetsAt:
        typeof window.resets_at === 'number'
          ? new Date(window.resets_at * 1000).toISOString()
          : undefined,
    }
  })
}
