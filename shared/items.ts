import type { State } from './tint'
import { type Usage, formatTokens, inputTokens } from './usage'

/**
 * Stands for a value not known yet, so that its item keeps its place. Counts
 * start at 0 instead; a limit does not, as 0% used would be a claim.
 */
const UNKNOWN = '--'

/** What the items are drawn from. A figure not known yet is left out. */
export type Facts = {
  now: number
  /** What the session is doing; the light's color tells the same. */
  state?: State
  model?: string
  effort?: string
  context?: { tokens?: number; window: number; percent?: number }
  /** The context tokens at which auto-compaction runs; absent when it is off. */
  compactAt?: number
  limits: { kind: string; percentUsed: number; resetsAt?: string }[]
  branch?: string
  diff?: { added: number; removed: number }
  cwd?: string
  tokens: Usage
  startedAt?: number
  turns?: number
  version?: string
}

/** A piece of an item: the label is drawn dim, the value stands out. */
export type Part = {
  label?: string
  value: string
  tone?: 'success' | 'warning' | 'error'
}

/** How each state is told, and which of them ask to be noticed. */
const STATES: Record<State, Part> = {
  waiting: { value: 'waiting', tone: 'warning' },
  context: { value: 'ctx full', tone: 'error' },
  tool: { value: 'tool' },
  done: { value: 'done', tone: 'success' },
  limit: { value: '5h low', tone: 'error' },
  working: { value: 'working' },
  idle: { value: 'idle' },
}
/** As wide as any state, so that what follows stays put. */
const STATE_COLUMNS = Math.max(
  ...Object.values(STATES).map(({ value }) => value.length),
)

/** The session's state, which always stands before the figures. */
export function drawState({ state = 'idle' }: Facts): Part[] {
  const { value, tone } = STATES[state]

  return [{ value: value.padEnd(STATE_COLUMNS), tone }]
}

type Item = {
  name: string
  /** Always something: until its value is known, what stands in for it. */
  draw: (facts: Facts) => Part[]
  /** Whether Codex has nothing to draw it from. */
  isClaudeOnly?: boolean
  /** Whether its figure is asked of the account, as a request of its own. */
  isModelLimit?: boolean
}

const limit = (facts: Facts, kind: string) =>
  facts.limits.find(one => one.kind === kind)

function percent(label: string, used: number | undefined): Part[] {
  if (used === undefined) return [{ label, value: UNKNOWN }]
  const tone = used >= 85 ? 'error' : used >= 60 ? 'warning' : undefined

  return [{ label, value: `${Math.round(used)}%`, tone }]
}

function reset(label: string, facts: Facts, kind: string): Part[] {
  const at = Date.parse(limit(facts, kind)?.resetsAt ?? '')
  // A window that has run out has no new reset time until the next response.
  if (!(at > facts.now)) return [{ label, value: UNKNOWN }]

  return [{ label, value: formatDuration(at - facts.now) }]
}

/** How long each limit's window is. */
const WINDOW_MS: Record<string, number> = {
  five_hour: 5 * 3_600_000,
  seven_day: 7 * 24 * 3_600_000,
}
/** The share of a window that must have passed for its pace to say much. */
const PACE_AFTER = 0.05

/**
 * How a limit's window goes on at the pace kept since it began: the time left
 * of it, the time until the limit runs out, and the share used by the reset.
 * Undefined while too little is known.
 */
function forecast(facts: Facts, kind: string) {
  const one = limit(facts, kind)
  const resetsAt = Date.parse(one?.resetsAt ?? '')
  const length = WINDOW_MS[kind]
  if (!one || !length || !(resetsAt > facts.now)) return undefined

  const elapsed = Math.min(length, facts.now - (resetsAt - length))
  if (elapsed < length * PACE_AFTER) return undefined
  const perMs = one.percentUsed / elapsed
  const left = resetsAt - facts.now

  return {
    left,
    outIn: perMs > 0 ? (100 - one.percentUsed) / perMs : Infinity,
    atReset: Math.round(one.percentUsed + perMs * left),
  }
}

/**
 * Where the usage is headed at the pace kept since the window began: the
 * time until it runs out, if that comes before the reset, else the share it
 * will have reached by then.
 */
export function pace(label: string, facts: Facts, kind: string): Part[] {
  const one = limit(facts, kind)
  const resetsAt = Date.parse(one?.resetsAt ?? '')
  if (!one || !(resetsAt > facts.now)) return [{ label, value: UNKNOWN }]
  if (one.percentUsed >= 100) return [{ label, value: 'out', tone: 'error' }]

  const ahead = forecast(facts, kind)
  if (!ahead) return [{ label, value: UNKNOWN }]
  const { left, outIn, atReset } = ahead
  if (outIn < left) {
    return [{ label, value: `out in ${formatDuration(outIn)}`, tone: 'error' }]
  }

  return [
    { label, value: `~${atReset}%`, tone: atReset >= 85 ? 'warning' : 'success' },
  ]
}

/** The share of the window that counts as full when nothing compacts it. */
export const CONTEXT_FULL_PERCENT = 85

/**
 * Whether the context has reached the point where auto-compaction runs, or,
 * with that off, 85% of the window.
 */
export function isContextFull({ context, compactAt }: Facts): boolean {
  const tokens = context?.tokens
  if (compactAt !== undefined) return tokens !== undefined && tokens >= compactAt

  return contextPercent(context) >= CONTEXT_FULL_PERCENT
}

/** The share of the window in use; 0 until it is known. */
function contextPercent(context: Facts['context']): number {
  const { percent, tokens = 0, window } = context ?? {}

  return percent ?? (window ? (tokens / window) * 100 : 0)
}

/** The share of the context in use, 0 to 1; undefined while it is not known. */
export function contextUsed({ context }: Facts): number | undefined {
  if (context?.percent === undefined && !context?.window) return undefined

  return Math.min(1, Math.max(0, contextPercent(context) / 100))
}

/** The share of the 5h limit from which it counts as nearly used up. */
const LIMIT_LOW_PERCENT = 90
/** It does as well if it will run out sooner than this, at the pace kept so far. */
const LIMIT_LOW_MS = 30 * 60_000

/** Whether the 5h limit is nearly used up, or will be within half an hour. */
export function isLimitLow(facts: Facts): boolean {
  const one = limit(facts, 'five_hour')
  // Figures of a window that has run out say nothing of the next one.
  if (!one || Date.parse(one.resetsAt ?? '') <= facts.now) return false
  if (one.percentUsed >= LIMIT_LOW_PERCENT) return true
  const ahead = forecast(facts, 'five_hour')

  return ahead !== undefined && ahead.outIn < Math.min(LIMIT_LOW_MS, ahead.left)
}

/** The share of the 5h limit that is left, 0 to 1; undefined while it is not known. */
export function limitLeft(facts: Facts): number | undefined {
  const one = limit(facts, 'five_hour')
  if (!one || Date.parse(one.resetsAt ?? '') <= facts.now) return undefined

  return Math.min(1, Math.max(0, 1 - one.percentUsed / 100))
}

/** The share of the window from which a scene warns, compacted there or not. */
const CONTEXT_ALARM_PERCENT = 90

/** Whether a scene's picture warns: of the context, or of the 5h limit. */
export const isAlarming = (facts: Facts): boolean =>
  isContextFull(facts) ||
  contextPercent(facts.context) >= CONTEXT_ALARM_PERCENT ||
  isLimitLow(facts)

/** The weekly limit of a single model, which the engine does not report. */
const modelWeek = (model: string): Item => {
  const id = model.toLowerCase()

  return {
    name: `Weekly usage (${model})`,
    draw: facts =>
      percent(`week ${id}`, limit(facts, `seven_day_${id}`)?.percentUsed),
    isClaudeOnly: true,
    isModelLimit: true,
  }
}

/** Every item a line can hold, in the order the settings pane lists them. */
export const ITEMS = {
  model: {
    name: 'Model',
    draw: ({ model }) => [
      model ? { value: modelName(model) } : { label: 'model', value: UNKNOWN },
    ],
  },
  effort: {
    name: 'Thinking effort',
    draw: ({ effort }) => [{ label: 'effort', value: effort || UNKNOWN }],
  },
  context: {
    name: 'Context usage',
    draw: ({ context }) => {
      const { tokens = 0, window } = context ?? {}
      const size = window ? formatWindow(window) : UNKNOWN
      const used = `${formatTokens(tokens)}/${size}`

      return [
        { label: 'ctx', value: used },
        ...percent('', contextPercent(context)),
      ]
    },
  },
  branch: {
    name: 'Git branch',
    draw: ({ branch }) => [{ label: 'git', value: branch || UNKNOWN }],
  },
  diff: {
    name: 'Git diff',
    draw: ({ diff }) => [
      { value: `+${diff?.added ?? 0}`, tone: 'success' },
      { value: `-${diff?.removed ?? 0}`, tone: 'error' },
    ],
  },
  '5h': {
    name: '5h block usage',
    draw: facts => percent('5h', limit(facts, 'five_hour')?.percentUsed),
  },
  '5h-reset': {
    name: '5h block reset timer',
    draw: facts => reset('5h reset', facts, 'five_hour'),
  },
  '5h-pace': {
    name: '5h block pace',
    draw: facts => pace('5h pace', facts, 'five_hour'),
  },
  week: {
    name: 'Weekly usage',
    draw: facts => percent('week', limit(facts, 'seven_day')?.percentUsed),
  },
  'week-reset': {
    name: 'Weekly reset timer',
    draw: facts => reset('week reset', facts, 'seven_day'),
  },
  'week-pace': {
    name: 'Weekly pace',
    draw: facts => pace('week pace', facts, 'seven_day'),
  },
  'week-opus': modelWeek('Opus'),
  'week-sonnet': modelWeek('Sonnet'),
  'week-fable': modelWeek('Fable'),
  cwd: {
    name: 'Working directory',
    draw: ({ cwd }) => [cwd ? { value: cwd } : { label: 'cwd', value: UNKNOWN }],
  },
  tokens: {
    name: 'Tokens in / out / cached',
    draw: ({ tokens }) => [
      { label: 'in', value: formatTokens(inputTokens(tokens)) },
      { label: 'out', value: formatTokens(tokens.output_tokens ?? 0) },
      {
        label: 'cached',
        value: formatTokens(tokens.cache_read_input_tokens ?? 0),
      },
    ],
  },
  'cache-hit': {
    name: 'Prompt cache hit rate',
    draw: ({ tokens }) => {
      const cached = tokens.cache_read_input_tokens ?? 0
      const sent = cached + inputTokens(tokens)
      const hit = sent === 0 ? 0 : Math.round((cached / sent) * 100)

      return [{ label: 'cache hit', value: `${hit}%` }]
    },
  },
  duration: {
    name: 'Session duration',
    draw: ({ startedAt, now }) => [
      {
        label: 'session',
        value: formatDuration(startedAt ? now - startedAt : 0),
      },
    ],
  },
  turns: {
    name: 'Prompts sent',
    isClaudeOnly: true,
    draw: ({ turns }) => [{ label: 'prompts', value: String(turns ?? 0) }],
  },
  version: {
    name: 'Claude Code version',
    draw: ({ version }) => [
      version ? { value: `v${version}` } : { label: 'version', value: UNKNOWN },
    ],
  },
} satisfies Record<string, Item>

export type ItemId = keyof typeof ITEMS
export const ITEM_IDS = Object.keys(ITEMS) as ItemId[]

const having = (flag: 'isClaudeOnly' | 'isModelLimit') =>
  ITEM_IDS.filter(id => (ITEMS[id] as Item)[flag])

export const CLAUDE_ONLY_IDS = having('isClaudeOnly')
export const MODEL_LIMIT_IDS = having('isModelLimit')

export function drawItem(id: ItemId, facts: Facts): Part[] {
  return (ITEMS[id] as Item).draw(facts)
}

/** An item as plain words, for the settings pane. */
export function plain(parts: Part[]): string {
  return parts
    .map(({ label, value }) => (label ? `${label} ${value}` : value))
    .join(' ')
}

/** `claude-opus-5-5` as `Opus 5.5`; a name already written out is kept. */
export function modelName(model: string): string {
  const [, family, version] =
    /^claude-([a-z]+)-(\d+(?:-\d{1,2})*)(?:-\d{8})?(?:\[.*\])?$/.exec(model) ??
    []
  if (!family || !version) return model

  return `${family[0]!.toUpperCase()}${family.slice(1)} ${version.replaceAll('-', '.')}`
}

function formatWindow(tokens: number): string {
  return tokens >= 1_000_000
    ? `${Number((tokens / 1_000_000).toFixed(2))}M`
    : `${Math.round(tokens / 1000)}k`
}

/** The two largest units: `3d 4h`, `1h 28m`, `5m`. */
export function formatDuration(ms: number): string {
  const minutes = Math.max(0, Math.floor(ms / 60_000))
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (days > 0) return `${days}d ${hours % 24}h`
  if (hours > 0) return `${hours}h ${minutes % 60}m`

  return `${minutes}m`
}

/**
 * The home folder as `~`, and only the last folders of a long path, unless it
 * has so few that leaving any out makes it no shorter.
 */
export function shortPath(path: string, home: string | undefined): string {
  const isInHome =
    home &&
    path.startsWith(home) &&
    ['', '/', '\\'].includes(path.charAt(home.length))
  const short = isInHome ? `~${path.slice(home.length)}` : path
  if (short.length <= 40) return short

  const separator = short.includes('\\') ? '\\' : '/'
  const last = ['…', ...short.split(separator).slice(-2)].join(separator)

  return last.length < short.length ? last : short
}
