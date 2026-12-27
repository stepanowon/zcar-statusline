import { homedir } from 'node:os'

import { type Facts, isContextFull, shortPath } from '../shared/items'
import { type Signal, topSignal } from '../shared/tint'
import type { Usage } from '../shared/usage'

/** The parts read here of what agy sends; any may be absent or null. */
export type Payload = {
  cwd?: string
  version?: string
  conversation_id?: string
  model?: { id?: string; display_name?: string; effort?: string } | null
  workspace?: { current_dir?: string } | null
  context_window?: {
    total_input_tokens?: number
    total_output_tokens?: number
    context_window_size?: number
    used_percentage?: number
    current_usage?: Usage | null
  } | null
  quota?: Record<
    string,
    { remaining_fraction?: number; reset_time?: string; disabled?: boolean }
  > | null
  agent_state?: string
  tool_confirmation_pending?: boolean
  terminal_width?: number
  cost?: { total_usd?: number } | null
}

const BUSY = ['working', 'thinking', 'tool_use']

export const isBusy = ({ agent_state = '' }: Payload) => BUSY.includes(agent_state)

export const folderOf = ({ workspace, cwd }: Payload) => workspace?.current_dir || cwd

/**
 * The weekly limit, the only one agy's documentation names. It is Gemini's, so
 * it is left out while another model runs.
 */
function readLimits({ quota, model }: Payload): Facts['limits'] {
  const week = quota?.['gemini-weekly']
  if (!model?.id?.startsWith('gemini')) return []
  if (typeof week?.remaining_fraction !== 'number' || week.disabled) return []

  return [
    {
      kind: 'seven_day',
      percentUsed: (1 - week.remaining_fraction) * 100,
      resetsAt: week.reset_time,
    },
  ]
}

/**
 * agy counts its share against a limit below the model's window, and sends only
 * the share: 18,522 tokens are 3.6% of 512K, in a window of 1.05M. The limit is
 * worked out from the two, so that the numbers shown agree.
 */
function readContext({ context_window: context }: Payload): Facts['context'] {
  const { total_input_tokens: tokens = 0, used_percentage: percent = 0 } = context ?? {}
  if (!context?.context_window_size) return undefined
  const limit = tokens > 0 && percent > 0 ? Math.round((tokens / percent) * 100) : undefined

  return { tokens, window: limit ?? context.context_window_size, percent }
}

/** What the items are drawn from, and the signal that colors the light. */
export function readFacts(
  payload: Payload,
  git: Pick<Facts, 'branch' | 'diff'>,
  now: number,
): { facts: Facts; signal: Signal | undefined } {
  const { model, context_window: context } = payload
  const cwd = folderOf(payload)
  const usage = context?.current_usage ?? {}
  const facts: Facts = {
    now,
    model: model?.display_name,
    effort: model?.effort,
    context: readContext(payload),
    limits: readLimits(payload),
    ...git,
    cwd: cwd && shortPath(cwd, homedir()),
    tokens: usage,
    version: payload.version,
  }
  const signal = topSignal({
    waiting: payload.tool_confirmation_pending === true,
    context: isContextFull(facts),
    tool: payload.agent_state === 'tool_use',
  })
  facts.state = signal ?? (isBusy(payload) ? 'working' : 'idle')

  return { facts, signal }
}
