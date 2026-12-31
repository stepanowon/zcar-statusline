import type { EngineInterface } from 'claude-code'

import { isRecent } from '../shared/clock'
import { GIT_ENV, GIT_MS, type RunGit, readBranch, readDiff } from '../shared/git'
import {
  type Facts,
  ITEM_IDS,
  type ItemId,
  MODEL_LIMIT_IDS,
  isContextFull,
  isLimitLow,
  modelName,
  shortPath,
} from '../shared/items'
import { configuredEffort } from './effort'
import { readModelLimits } from './limits'
import { readState } from './meter'
import { followLayout } from './backdrop'
import { loadLayout } from './settings'
import type { Warnings } from './signal'
import { readTotals, setCost } from './totals'

let facts: Facts = { now: 0, limits: [], tokens: {} }
/** Kept apart from the engine's own limits, which are read far more often. */
let modelLimits: Facts['limits'] = []
/** The main conversation's effort: its last request's, or a later `/effort`. */
let effort: string | undefined
/** The model whose last request carried no effort, as one that takes none. */
let effortless: string | undefined
/** Where auto-compaction runs, in context tokens; undefined while it is off. */
let compactAt: number | undefined
/** When that was last read, and for which model: another has its own. */
let compactReadAt = -Infinity
let compactModel: string | undefined
const COMPACT_EVERY_MS = 60_000
let isGitRunning = false
/** What was asked of git last and has not been read yet. */
let gitDue: ReadonlySet<ItemId> | undefined
/** The settings pane previews every item, so all are read while it shows. */
let isPreviewing = false

/** Reads an item only if it is wanted; one whose reading fails is left out alone. */
async function readIfWanted<T>(
  wanted: ReadonlySet<ItemId>,
  id: ItemId,
  readIt: () => Promise<T>,
): Promise<T | undefined> {
  return wanted.has(id) ? readIt().catch(() => undefined) : undefined
}

/** Shows what was just read, without waiting for what is still being read. */
function put($: EngineInterface, read: Partial<Facts>) {
  facts = { ...facts, ...read }
  $.ui.invalidate('ui.render')
}

function gitOf($: EngineInterface): RunGit {
  return async args => {
    const ran = await $.process.run(['git', ...args], {
      env: GIT_ENV,
      timeoutMs: GIT_MS,
    })

    return ran.exitCode === 0 ? ran.stdout.trim() : undefined
  }
}

/**
 * Where auto-compaction runs, read once a minute and for each new model: the
 * breakdown it comes with is estimated locally, without a request, but is more
 * than a glance.
 */
async function readCompactAt(
  $: EngineInterface,
  now: number,
  model: string | undefined,
) {
  if (model !== undefined && model !== compactModel) {
    compactModel = model
    compactAt = undefined
    compactReadAt = -Infinity
  }
  if (isRecent(compactReadAt, now, COMPACT_EVERY_MS)) return compactAt
  compactReadAt = now
  const askedFor = compactModel
  const { breakdown } = (await $.session.usage({ breakdown: 'summary' })).context
  // The model was changed meanwhile, and its own is being read.
  if (askedFor !== compactModel) return compactAt
  compactAt = breakdown?.isAutoCompactEnabled
    ? breakdown.autoCompactThreshold
    : undefined

  return compactAt
}

/** The effort `model` runs at; none for one that was seen to take none. */
async function readEffort($: EngineInterface, model: string | undefined) {
  if (model !== undefined && modelName(model) === effortless) return undefined

  return effort ?? (await configuredEffort($))
}

/** What the engine answers at once. */
async function readSession($: EngineInterface, wanted: ReadonlySet<ItemId>) {
  const now = await $.clock.now()
  const home =
    (await $.env.get('HOME').catch(() => undefined)) ||
    (await $.env.get('USERPROFILE').catch(() => undefined))
  const model = await $.session.model().catch(() => undefined)
  const [usage, level, cwd, turns, version, compact] = await Promise.all([
    // Read for the cost as well, which is shown whatever the items are.
    $.session.usage().catch(() => undefined),
    readIfWanted(wanted, 'effort', () => readEffort($, model)),
    readIfWanted(wanted, 'cwd', () => $.session.cwd()),
    readIfWanted(wanted, 'turns', () => $.session.turns()),
    readIfWanted(wanted, 'version', async () => (await $.session.version()).version),
    // The light warns of a full context whatever the items are.
    readCompactAt($, now, model).catch(() => compactAt),
  ])

  if (usage) setCost(usage.cost?.usd)
  put($, {
    now,
    model: wanted.has('model') ? model : undefined,
    effort: level,
    context: usage?.context,
    compactAt: compact,
    limits: usage?.rateLimits ?? [],
    cwd: cwd && shortPath(cwd, home),
    startedAt: usage?.startedAt,
    turns,
    version,
  })
}

/** Git may take seconds, so one reading runs at a time, then the last due. */
async function readGit($: EngineInterface, wanted: ReadonlySet<ItemId>) {
  gitDue = wanted
  if (isGitRunning) return
  isGitRunning = true

  try {
    const git = gitOf($)
    while (gitDue) {
      const due: ReadonlySet<ItemId> = gitDue
      gitDue = undefined

      await Promise.all([
        readIfWanted(due, 'branch', () => readBranch(git)).then(branch =>
          put($, { branch }),
        ),
        readIfWanted(due, 'diff', () => readDiff(git)).then(diff =>
          put($, { diff }),
        ),
      ])
    }
  } finally {
    isGitRunning = false
  }
}

/** Asks the account, which may take seconds or fail. */
async function readAccount($: EngineInterface, chosen: ItemId[]) {
  // A request goes out only for an item that was chosen, not for a preview.
  if (!chosen.some(id => MODEL_LIMIT_IDS.includes(id))) return
  const now = await $.clock.now()
  modelLimits = (await readModelLimits($, now).catch(() => undefined)) ?? []
  $.ui.invalidate('ui.render')
}

/**
 * Reads what the chosen items are drawn from. The three sources are read side
 * by side, so that a slow one holds up neither the others nor the next reading.
 * The backdrop follows the layout, as another session may have changed the light.
 */
export async function gatherFacts($: EngineInterface) {
  const isEveryItemWanted = isPreviewing
  const layout = await loadLayout($)
  const { lines } = layout
  const chosen = lines.flat()
  const wanted = new Set(isEveryItemWanted ? ITEM_IDS : chosen)

  await Promise.all([
    readSession($, wanted),
    readGit($, wanted),
    readAccount($, chosen),
    followLayout($, layout).catch(() => undefined),
  ])
}

/** Without a level, as after `/effort auto`, the one set is read anew. */
export function setEffort(level: string | undefined) {
  effort = level
  effortless = undefined
}

/**
 * Notes that `model` was sent a request without an effort. The one known is
 * kept, as it holds again once the person returns to a model that takes it.
 */
export function setEffortless(model: string) {
  effortless = modelName(model)
}

export function setPreviewing(isNowPreviewing: boolean) {
  isPreviewing = isNowPreviewing
}

/** Which of the figures run low. */
export const currentWarnings = (): Warnings => ({
  isContextFull: isContextFull(facts),
  isLimitLow: isLimitLow(facts),
})

/** The items' facts, with the state and the token counts as they stand now. */
export const currentFacts = (): Facts => ({
  ...facts,
  state: readState(currentWarnings()),
  // The engine's own figures come first, should it report these one day.
  limits: [...facts.limits, ...modelLimits],
  tokens: readTotals().usage,
})
