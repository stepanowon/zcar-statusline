import type { EngineInterface } from 'claude-code'

import { isRecent } from '../shared/clock'
import { currentMessages } from './language'

/** The released manifest: the default branch, which marketplace updates fetch. */
const LATEST_URL =
  'https://raw.githubusercontent.com/stepanowon/zcar-statusline/main/.claude-plugin/plugin.json'
/** How long a looked-up version stands, for every session alike. */
const CHECK_MS = 24 * 60 * 60 * 1000
const FETCH_MS = 10_000

/** What the store keeps of the last look at GitHub. */
type Latest = { version: string; checkedAt: number }

/** The plugin's version from its manifest, once read; undefined until then. */
let version: string | undefined
/** The released version, once looked up; undefined until then. */
let latest: string | undefined
let isLooking = false

export const currentVersion = () => version

/** The released version, when it is newer than this one. */
export const newerVersion = () =>
  version !== undefined && latest !== undefined && isNewer(latest, version)
    ? latest
    : undefined

/** `x.y.z` against `x.y.z`, numerically; anything after the numbers is ignored. */
export function isNewer(candidate: string, than: string) {
  const parts = (text: string) =>
    (/^v?(\d+)\.(\d+)\.(\d+)/.exec(text.trim()) ?? []).slice(1).map(Number)
  const a = parts(candidate)
  const b = parts(than)
  if (a.length !== 3 || b.length !== 3) return false
  for (let i = 0; i < 3; i++) {
    if (a[i] !== b[i]) return a[i]! > b[i]!
  }

  return false
}

const versionOf = (text: string) => {
  const manifest = JSON.parse(text) as { version?: unknown }

  return typeof manifest.version === 'string' ? manifest.version : undefined
}

/** Reads the version from plugin.json, once. */
export async function lookUpVersion($: EngineInterface) {
  if (version !== undefined) return
  const read = versionOf(
    await $.fs.read(`${$.plugin.root}/.claude-plugin/plugin.json`),
  )
  if (read === undefined) return

  version = read
  $.ui.invalidate('ui.render')
}

/** The stored look, if it is one. */
function readLatest(value: unknown): Latest | undefined {
  if (typeof value !== 'object' || value === null) return undefined
  const { version, checkedAt } = value as Record<string, unknown>

  return typeof version === 'string' && typeof checkedAt === 'number'
    ? { version, checkedAt }
    : undefined
}

/**
 * Looks up the released version on GitHub, at most once a day across
 * sessions, and toasts once for each newer version. Without the network, or
 * with nonessential traffic turned off, it stays quiet.
 */
export async function lookUpLatest($: EngineInterface) {
  if (isLooking) return
  isLooking = true
  try {
    await lookUpVersion($).catch(() => undefined)
    const now = await $.clock.now()
    let known = readLatest(await $.store.get('latest').catch(() => undefined))

    if (
      (known === undefined || !isRecent(known.checkedAt, now, CHECK_MS)) &&
      !(await $.env.get('CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC'))
    ) {
      const answer = await $.http
        .fetch(LATEST_URL, { timeoutMs: FETCH_MS })
        .catch(() => undefined)
      const found = answer?.ok ? safeVersionOf(answer.text) : undefined
      if (found !== undefined) {
        known = { version: found, checkedAt: now }
        await $.store.set('latest', known).catch(() => undefined)
      }
    }
    if (known === undefined) return

    latest = known.version
    $.ui.invalidate('ui.render')

    const newer = newerVersion()
    if (newer === undefined) return
    if ((await $.store.get('notified').catch(() => undefined)) === newer) return
    await $.store.set('notified', newer).catch(() => undefined)
    $.ui.toast((await currentMessages($)).toast(newer, version!))
  } finally {
    isLooking = false
  }
}

function safeVersionOf(text: string) {
  try {
    return versionOf(text)
  } catch {
    return undefined
  }
}
