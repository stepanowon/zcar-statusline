import type { EngineInterface } from 'claude-code'

import { DEFAULT_COLORS } from '../shared/colors'
import { FIRST_LIGHT, type Layout, SUGGESTED, readLayout } from '../shared/layout'

/**
 * The layout to draw: the store's, with the changes still being saved already
 * made to it. Undefined until the store has been read.
 */
let layout: Layout | undefined
/** The layout as the store, which every session shares, was last seen to have it. */
let stored: Layout | undefined
/** Counts the layout's changes, so a read that one overtook is dropped. */
let edits = 0
/** Changes not saved yet: until they are, the store holds an older layout. */
let pending = 0
/** The last change asked for, which the next one waits for. */
let lastChange: Promise<unknown> = Promise.resolve()

/** How often a change is made anew when other sessions keep saving first. */
const MAX_TRIES = 5

/** The layout that the store's value stands for. */
async function layoutOf($: EngineInterface, saved: unknown): Promise<Layout> {
  // Until the person chooses: the suggested items, unless a status line of
  // their own already shows what they want.
  const own =
    saved === undefined &&
    (await $.settings.read({ key: 'statusLine' }).catch(() => undefined))

  return readLayout(
    // A saved layout without colors had them off, and keeps them off.
    saved ?? {
      lines: own ? undefined : SUGGESTED,
      light: FIRST_LIGHT,
      colors: DEFAULT_COLORS,
      // A saved layout without a backdrop had it off, and keeps it off.
      hasBackdrop: true,
    },
  )
}

/**
 * Reads the store, which another session may have written. If it cannot be read
 * the layout known stands, or else the default one, to draw but not to keep.
 */
export async function loadLayout($: EngineInterface): Promise<Layout> {
  const before = edits
  let isRead = true
  const saved = await $.store.get('layout').catch(() => {
    isRead = false
  })
  if (!isRead && layout !== undefined) return layout
  const read = await layoutOf($, saved)
  if (!isRead) return layout ?? read
  if (edits === before && pending === 0) layout = stored = read

  return layout ?? read
}

/** What is known already, to draw without waiting. */
export async function currentLayout($: EngineInterface) {
  return layout ?? (await loadLayout($))
}

/**
 * Makes `change` to the layout as the store has it now, and anew if another
 * session saved one in between, so that neither undoes the other's. False if
 * the store could not be read; rejects if it could not be written.
 */
async function saveChange(
  $: EngineInterface,
  change: (now: Layout) => Layout,
): Promise<boolean> {
  for (let tries = 0; tries < MAX_TRIES; tries++) {
    const held = await $.store
      .get('layout', { isVersioned: true })
      .catch(() => undefined)
    if (held === undefined) return false

    const now = await layoutOf($, held.value)
    const next = change(now)
    if (next !== now) {
      const { isSet } = await $.store.set('layout', next, {
        ifVersion: held.version,
      })
      if (!isSet) continue
    }
    stored = next

    return true
  }

  throw new Error('Other sessions kept saving the layout first')
}

/**
 * Saves what `change` makes of the layout, unless that is the same one. It is
 * drawn at once and saved in turn, so keys that come at once all count. False,
 * with nothing saved, if the layout to change could not be read.
 */
export async function changeLayout(
  $: EngineInterface,
  change: (now: Layout) => Layout,
): Promise<boolean> {
  edits++
  pending++
  if (layout !== undefined) {
    layout = change(layout)
    $.ui.invalidate('ui.render')
  }
  const save = () => saveChange($, change)
  const saving = lastChange.then(save, save)
  lastChange = saving
  try {
    return await saving
  } finally {
    pending--
    edits++
    // What was saved, with other sessions' changes and without a failed one.
    if (pending === 0) {
      layout = stored
      $.ui.invalidate('ui.render')
    }
  }
}
