import type { EngineInterface } from 'claude-code'

import { DEFAULT_COLORS } from '../shared/colors'
import { type Layout, SUGGESTED, readLayout } from '../shared/layout'

/** The layout the person chose, as the store that every session shares has it. */
let layout: Layout | undefined
/** Counts the layout's writes, so a read that one overtook is dropped. */
let edits = 0

/** Reads the store, which another session may have written. */
export async function loadLayout($: EngineInterface): Promise<Layout> {
  const before = edits
  const saved = await $.store.get('layout').catch(() => undefined)
  // Until the person chooses: the suggested items, unless a status line of
  // their own already shows what they want.
  const own =
    saved === undefined &&
    (await $.settings.read({ key: 'statusLine' }).catch(() => undefined))
  const stored = readLayout(
    // A saved layout without colors had them off, and keeps them off.
    saved ?? { lines: own ? undefined : SUGGESTED, colors: DEFAULT_COLORS },
  )
  if (edits === before || layout === undefined) layout = stored

  return layout
}

/** What is known already, to draw without waiting. */
export async function currentLayout($: EngineInterface) {
  return layout ?? (await loadLayout($))
}

export async function saveLayout($: EngineInterface, next: Layout) {
  edits++
  layout = next
  $.ui.invalidate('ui.render')
  await $.store.set('layout', next)
  edits++
}
