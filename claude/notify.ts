import type { EngineInterface } from 'claude-code'

import { formatDuration } from '../shared/items'
import { currentMessages } from './language'
import { currentLayout } from './settings'

/** How long a turn must take for its end to be worth a notification. */
const LONG_MS = 60_000

/** What the person can type after `/zcar notify`. */
export const NOTIFY_USAGE = '/zcar notify on | off'

/**
 * Tells that a turn which took `took` has ended, if it was a long one and the
 * person asked for it: in a toast, and through their own notification channel,
 * which reaches them in another window.
 */
export async function notifyDone($: EngineInterface, took: number) {
  if (took < LONG_MS || !(await currentLayout($)).isNotifying) return
  const text = (await currentMessages($)).finished(formatDuration(took))

  $.ui.toast(text)
  await $.ui.notify(text, { key: 'done' })
}
