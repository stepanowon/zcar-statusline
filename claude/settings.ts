import type { EngineInterface } from 'claude-code'

import { DEFAULT_COLORS } from '../shared/colors'
import { type Layout, SUGGESTED, readLayout } from '../shared/layout'

/**
 * The layout the person chose, as the store that every session shares has it;
 * undefined until the store has been read.
 */
let layout: Layout | undefined
/** Counts the layout's writes, so a read that one overtook is dropped. */
let edits = 0
/** Writes not finished yet: until they are, the store holds an older layout. */
let pending = 0
/** The last write asked for, which the next one waits for. */
let lastWrite: Promise<void> = Promise.resolve()

/**
 * Reads the store, which another session may have written. If it cannot be read
 * the layout known stands, or else the default one, to draw but not to keep:
 * saved with a change, it would replace what the person chose.
 */
export async function loadLayout($: EngineInterface): Promise<Layout> {
  const before = edits
  let isRead = true
  const saved = await $.store.get('layout').catch(() => {
    isRead = false
  })
  if (!isRead && layout !== undefined) return layout
  // Until the person chooses: the suggested items, unless a status line of
  // their own already shows what they want.
  const own =
    saved === undefined &&
    (await $.settings.read({ key: 'statusLine' }).catch(() => undefined))
  const stored = readLayout(
    // A saved layout without colors had them off, and keeps them off.
    saved ?? { lines: own ? undefined : SUGGESTED, colors: DEFAULT_COLORS },
  )
  if (!isRead) return layout ?? stored
  if ((edits === before && pending === 0) || layout === undefined) layout = stored

  return layout
}

/** What is known already, to draw without waiting. */
export async function currentLayout($: EngineInterface) {
  return layout ?? (await loadLayout($))
}

/**
 * Saves what `change` makes of the layout, unless that is the same one. The
 * layout is read and set in one go, so keys that come at once all count.
 * False, with nothing saved, if the layout to change could not be read.
 */
export async function changeLayout(
  $: EngineInterface,
  change: (now: Layout) => Layout,
): Promise<boolean> {
  if (layout === undefined) await loadLayout($)
  const latest = layout
  if (latest === undefined) return false
  const next = change(latest)
  if (next !== latest) await saveLayout($, next)

  return true
}

/** Writes once `earlier` is done, so that the last layout chosen stays. */
async function writeAfter(
  $: EngineInterface,
  earlier: Promise<void>,
  next: Layout,
) {
  await earlier.catch(() => undefined)
  await $.store.set('layout', next)
}

async function saveLayout($: EngineInterface, next: Layout) {
  edits++
  layout = next
  $.ui.invalidate('ui.render')
  pending++
  try {
    lastWrite = writeAfter($, lastWrite, next)
    await lastWrite
  } finally {
    pending--
    edits++
  }
}
