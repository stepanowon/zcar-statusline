import { gitIn } from '../codex/run-git'
import { isRecent } from '../shared/clock'
import { readBranch, readDiff } from '../shared/git'
import type { Memory } from './memory'

const GIT_EVERY_MS = 5000
/** Shorter than elsewhere: the line waits for it, and agy stops a run at 5 seconds. */
const GIT_MS = 1000

/** The folder's branch and diff, asked again only every few seconds. */
export async function readGit(
  cwd: string,
  last: Memory['git'],
  now: number,
): Promise<NonNullable<Memory['git']>> {
  if (last?.cwd === cwd && isRecent(last.at, now, GIT_EVERY_MS)) return last

  const run = gitIn(cwd, GIT_MS)
  const [branch, diff] = await Promise.all([readBranch(run), readDiff(run)])

  return { cwd, at: now, branch, diff }
}
