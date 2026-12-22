/** The stretch of recent usage that sets the speed. */
export const WINDOW_MS = 5000

/** Tokens per second that reach the top of the scale. */
const MAX_RATE = 5000

/**
 * How busy the tokens are, 0 to 1. A log scale: streamed output runs at tens
 * of tokens a second while a large prompt lands thousands at once, and both
 * should be visible as a change.
 */
export function rateLevel(tokensPerSecond: number): number {
  return Math.min(
    1,
    Math.log1p(Math.max(0, tokensPerSecond)) / Math.log1p(MAX_RATE),
  )
}

/** Keeps the last few seconds' tokens and tells how many came a second. */
export function createRate() {
  let samples: { at: number; tokens: number }[] = []

  return {
    add(at: number, tokens: number) {
      samples.push({ at, tokens })
    },
    /** Tokens a second as of `now`, or undefined once none are recent. */
    read(now: number): number | undefined {
      // Either way: a clock set back leaves samples in the future, which would stay.
      samples = samples.filter(sample => Math.abs(now - sample.at) < WINDOW_MS)
      if (samples.length === 0) return undefined
      const used = samples.reduce((sum, sample) => sum + sample.tokens, 0)

      // An estimate corrected downwards may leave less than nothing.
      return Math.max(0, used) / (WINDOW_MS / 1000)
    },
  }
}
