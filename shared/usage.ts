export type Usage = {
  input_tokens?: number
  cache_creation_input_tokens?: number
  cache_read_input_tokens?: number
  output_tokens?: number
}

/** Every token a request was charged for, cache reads included. */
export function totalTokens(usage: Usage): number {
  return (
    (usage.input_tokens ?? 0) +
    (usage.cache_creation_input_tokens ?? 0) +
    (usage.cache_read_input_tokens ?? 0) +
    (usage.output_tokens ?? 0)
  )
}

export function addUsage(a: Usage, b: Usage): Usage {
  const sum = (key: keyof Usage) => (a[key] ?? 0) + (b[key] ?? 0)

  return {
    input_tokens: sum('input_tokens'),
    cache_creation_input_tokens: sum('cache_creation_input_tokens'),
    cache_read_input_tokens: sum('cache_read_input_tokens'),
    output_tokens: sum('output_tokens'),
  }
}

/**
 * Notes one transcript line's usage under its response's id. A response is
 * written as several rows that repeat its usage, so the last one stands. Rows
 * written at `until` or later are left out: their response was counted live.
 */
export function noteUsage(
  line: string,
  byResponse: Map<string, Usage>,
  until = Infinity,
): void {
  if (!line.includes('"usage"')) return

  try {
    const { message, timestamp } = JSON.parse(line)
    if (Date.parse(timestamp) >= until) return
    if (message?.id && message.usage) {
      byResponse.set(message.id, message.usage)
    }
  } catch {
    // A line still being written: its response is counted as it streams.
  }
}

export function formatTokens(tokens: number): string {
  if (tokens < 1000) return String(Math.round(tokens))
  if (tokens < 999_950) return `${(tokens / 1000).toFixed(1)}k`

  return `${(tokens / 1_000_000).toFixed(2)}M`
}
