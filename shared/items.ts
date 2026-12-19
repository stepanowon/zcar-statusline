import { type Usage, formatTokens } from './usage'

/**
 * Stands for a value not known yet, so that its item keeps its place. Counts
 * start at 0 instead; a limit does not, as 0% used would be a claim.
 */
const UNKNOWN = '--'

/** What the items are drawn from. A figure not known yet is left out. */
export type Facts = {
  now: number
  model?: string
  effort?: string
  context?: { tokens?: number; window: number; percent?: number }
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
        ...percent('', context?.percent ?? (window ? (tokens / window) * 100 : 0)),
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
  week: {
    name: 'Weekly usage',
    draw: facts => percent('week', limit(facts, 'seven_day')?.percentUsed),
  },
  'week-reset': {
    name: 'Weekly reset timer',
    draw: facts => reset('week reset', facts, 'seven_day'),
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
      {
        label: 'in',
        value: formatTokens(
          (tokens.input_tokens ?? 0) +
            (tokens.cache_creation_input_tokens ?? 0),
        ),
      },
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
      const sent =
        cached +
        (tokens.input_tokens ?? 0) +
        (tokens.cache_creation_input_tokens ?? 0)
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

/** Reads `git diff --shortstat`; no output means nothing changed. */
export function parseShortstat(text: string): { added: number; removed: number } {
  return {
    added: Number(/(\d+) insertion/.exec(text)?.[1] ?? 0),
    removed: Number(/(\d+) deletion/.exec(text)?.[1] ?? 0),
  }
}

/** The home folder as `~`, and only the last folders of a long path. */
export function shortPath(path: string, home: string | undefined): string {
  const isInHome =
    home &&
    path.startsWith(home) &&
    ['', '/', '\\'].includes(path.charAt(home.length))
  const short = isInHome ? `~${path.slice(home.length)}` : path
  if (short.length <= 40) return short

  const separator = short.includes('\\') ? '\\' : '/'

  return ['…', ...short.split(separator).slice(-2)].join(separator)
}
