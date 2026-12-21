import type { EngineInterface } from 'claude-code'

const REPOSITORY = 'stepanowon/zcar-statusline'
export const REPOSITORY_URL = `https://github.com/${REPOSITORY}`
const STARRED_PATH = `user/starred/${REPOSITORY}`
const GH_MS = 10_000

/**
 * Whether the person's account has starred the repository. `unknown` until
 * GitHub's CLI tells, so also without it or a login; `failed` when it could
 * not add the star.
 */
export type Star = 'unknown' | 'unstarred' | 'starred' | 'failed'

let star: Star = 'unknown'
let isStarring = false
/** Counts the requests, so that an answer overtaken by a later one is dropped. */
let asked = 0

/** The HTTP status GitHub answers with, or undefined if it is not reached. */
async function request($: EngineInterface, method: 'GET' | 'PUT') {
  const ran = await $.process
    .run(
      // The host is named, as `GH_HOST` may stand for a company's own server.
      ['gh', 'api', '-i', '--hostname', 'github.com', '-X', method, STARRED_PATH],
      { timeoutMs: GH_MS },
    )
    .catch(() => undefined)
  const status = /^HTTP\/\S+ (\d{3})/.exec(ran?.stdout ?? '')?.[1]

  return status === undefined ? undefined : Number(status)
}

/** Only looks whether there is a star; it never adds one. */
export async function lookUpStar($: EngineInterface) {
  if (isStarring) return
  const mine = ++asked
  const status = await request($, 'GET')
  if (mine !== asked) return

  star =
    status === 204 ? 'starred' : status === 404 ? 'unstarred' : 'unknown'
  $.ui.invalidate('ui.render')
}

/**
 * Stars the repository from the person's own account, in public: to be called
 * for a press of the star button and for nothing else.
 */
export async function addStar($: EngineInterface) {
  if (isStarring || star !== 'unstarred') return
  isStarring = true
  asked++

  try {
    star = (await request($, 'PUT')) === 204 ? 'starred' : 'failed'
  } finally {
    isStarring = false
  }
  $.ui.invalidate('ui.render')
}

export const currentStar = () => star
