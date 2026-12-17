/** The stretch of recent usage that sets the speed. */
export const WINDOW_MS = 5000

/** Keeps the last few seconds' tokens and tells how many came a second. */
export function createRate() {
  let samples: { at: number; tokens: number }[] = []

  return {
    add(at: number, tokens: number) {
      samples.push({ at, tokens })
    },
    /** Tokens a second as of `now`, or undefined once none are recent. */
    read(now: number): number | undefined {
      samples = samples.filter(sample => now - sample.at < WINDOW_MS)
      if (samples.length === 0) return undefined
      const used = samples.reduce((sum, sample) => sum + sample.tokens, 0)

      // An estimate corrected downwards may leave less than nothing.
      return Math.max(0, used) / (WINDOW_MS / 1000)
    },
  }
}
