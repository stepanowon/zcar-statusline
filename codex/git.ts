import { GIT_MS, readBranch, readDiff } from '../shared/git'
import type { Facts } from '../shared/items'
import { keep } from './recent'
import { gitIn } from './run-git'

/** How often git is asked again. */
const GIT_EVERY_MS = 5000

/** Git runs behind the reads, which show what it last said. */
export function createGit() {
  const known = new Map<string, Pick<Facts, 'branch' | 'diff'> & { at: number }>()

  return (cwd: string, now: number): Pick<Facts, 'branch' | 'diff'> => {
    const last = known.get(cwd)
    // Either way, or a clock set back would hold it up until it caught up.
    if (!last || Math.abs(now - last.at) >= GIT_EVERY_MS) {
      keep(known, cwd, { ...last, at: now })
      void (async () => {
        const run = gitIn(cwd, GIT_MS)
        const [branch, diff] = await Promise.all([readBranch(run), readDiff(run)])
        keep(known, cwd, { at: now, branch, diff })
      })()
    }

    return { branch: last?.branch, diff: last?.diff }
  }
}
