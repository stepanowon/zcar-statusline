export type Usage = {
  input_tokens?: number
  cache_creation_input_tokens?: number
  cache_read_input_tokens?: number
  output_tokens?: number
}

/** The input a request sent that was not read from the cache. */
export function inputTokens(usage: Usage): number {
  return (usage.input_tokens ?? 0) + (usage.cache_creation_input_tokens ?? 0)
}

/**
 * Every token but cache reads, which are left out of the speed: each request
 * reads the whole conversation again, which would hold it at full speed.
 */
export function freshTokens(usage: Usage): number {
  return inputTokens(usage) + (usage.output_tokens ?? 0)
}

/** Every token a request was charged for, cache reads included. */
export function totalTokens(usage: Usage): number {
  return freshTokens(usage) + (usage.cache_read_input_tokens ?? 0)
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

/** A rough count for text still streaming; the API's own count corrects it. */
export function estimateTokens(text: string): number {
  let ascii = 0
  let other = 0

  for (const char of text) {
    if (char.charCodeAt(0) < 128) ascii++
    else other++
  }

  return ascii / 4 + other * 0.8
}

export function formatTokens(tokens: number): string {
  if (tokens < 1000) return String(Math.round(tokens))
  if (tokens < 999_950) return `${(tokens / 1000).toFixed(1)}k`

  return `${(tokens / 1_000_000).toFixed(2)}M`
}
