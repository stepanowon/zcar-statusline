/** How many threads or folders are remembered: more than anyone goes between. */
export const KEPT = 50

/**
 * Notes `value` as the latest used, and forgets the one unused for longest once
 * there are too many: the server may run for days, through any number of them.
 */
export function keep<T>(known: Map<string, T>, key: string, value: T) {
  // A map stays in the order its keys were added, so this puts it last.
  known.delete(key)
  known.set(key, value)
  if (known.size > KEPT) known.delete(known.keys().next().value!)
}
