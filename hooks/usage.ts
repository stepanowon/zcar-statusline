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

/**
 * Notes one transcript line's usage under its response's id. A response is
 * written as several rows that repeat its usage, so the last one stands.
 */
export function noteUsage(line: string, byResponse: Map<string, number>): void {
  if (!line.includes('"usage"')) return

  try {
    const { message } = JSON.parse(line)
    if (message?.id && message.usage) {
      byResponse.set(message.id, totalTokens(message.usage))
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
