import type { EngineInterface } from 'claude-code'

import { GIT_MS, type RunGit, readBranch, readDiff } from '../shared/git'
import {
  type Facts,
  ITEM_IDS,
  type ItemId,
  MODEL_LIMIT_IDS,
  shortPath,
} from '../shared/items'
import { configuredEffort } from './effort'
import { readModelLimits } from './limits'
import { loadLayout } from './settings'
import { readTotals, setCost } from './totals'

let facts: Facts = { now: 0, limits: [], tokens: {} }
/** The main conversation's effort: its last request's, or a later `/effort`. */
let effort: string | undefined
let isGathering = false
/** Asked for while a gathering ran: what it read may be out of date. */
let isDue = false
/** The settings pane previews every item, so all are read while it shows. */
let isPreviewing = false

function gitOf($: EngineInterface): RunGit {
  return async args => {
    const ran = await $.process.run(['git', ...args], { timeoutMs: GIT_MS })

    return ran.exitCode === 0 ? ran.stdout.trim() : undefined
  }
}

async function readFacts($: EngineInterface) {
  const isEveryItemWanted = isPreviewing
  const usage = await $.session.usage().catch(() => undefined)
  if (usage) {
    setCost(usage.cost?.usd)
    $.ui.invalidate('ui.render')
  }

  const { lines } = await loadLayout($)
  const chosen = lines.flat()
  const wanted = new Set(isEveryItemWanted ? ITEM_IDS : chosen)
  if (wanted.size === 0) return

  /** Each item is left out alone when reading it fails. */
  const when = async <T,>(id: ItemId, readIt: () => Promise<T>) =>
    wanted.has(id) ? readIt().catch(() => undefined) : undefined

  const now = await $.clock.now()
  const home =
    (await $.env.get('HOME').catch(() => undefined)) ||
    (await $.env.get('USERPROFILE').catch(() => undefined))
  const git = gitOf($)
  const [model, level, branch, diff, saved, cwd, turns, version] =
    await Promise.all([
      when('model', () => $.session.model()),
      when('effort', async () => effort ?? (await configuredEffort($))),
      when('branch', () => readBranch(git)),
      when('diff', () => readDiff(git)),
      // A request goes out only for an item that was chosen, not for a preview.
      chosen.some(id => MODEL_LIMIT_IDS.includes(id))
        ? readModelLimits($, now).catch(() => undefined)
        : undefined,
      when('cwd', () => $.session.cwd()),
      when('turns', () => $.session.turns()),
      when('version', async () => (await $.session.version()).version),
    ])

  facts = {
    now,
    model,
    effort: level,
    context: usage?.context,
    // The engine's own figures come first, should it report these one day.
    limits: [...(usage?.rateLimits ?? []), ...(saved ?? [])],
    branch,
    diff,
    cwd: cwd && shortPath(cwd, home),
    tokens: {},
    startedAt: usage?.startedAt,
    turns,
    version,
  }
  $.ui.invalidate('ui.render')
}

/** Reads what the chosen items are drawn from. */
export async function gatherFacts($: EngineInterface) {
  if (isGathering) {
    isDue = true
    return
  }
  isGathering = true

  try {
    do {
      isDue = false
      await readFacts($)
    } while (isDue)
  } finally {
    isGathering = false
  }
}

export function setEffort(level: string) {
  effort = level
}

export function setPreviewing(isNowPreviewing: boolean) {
  isPreviewing = isNowPreviewing
}

/** The items' facts, with the token counts as they stand now. */
export const currentFacts = (): Facts => ({
  ...facts,
  tokens: readTotals().usage,
})
