/**
 * Whether `at` is less than `ms` from `now`, either way: a clock set back
 * leaves moments in the future, which would otherwise count as recent until it
 * has caught up with them.
 */
export const isRecent = (at: number, now: number, ms: number) =>
  Math.abs(now - at) < ms
