import { execFile } from 'node:child_process'

import { GIT_ENV, GIT_MS, type RunGit, readBranch, readDiff } from '../shared/git'
import type { Facts } from '../shared/items'
import { keep } from './recent'

/** How often git is asked again. */
const GIT_EVERY_MS = 5000

/**
 * Windows looks for a program in the folder it is to run in before the PATH,
 * so a workspace's own `git.exe` would run in git's place. This turns that off
 * for this process, and for git and what it runs. Other systems ignore it.
 */
process.env.NoDefaultCurrentDirectoryInExePath = '1'

/** Git runs behind the reads, which show what it last said. */
export function createGit() {
  const known = new Map<string, Pick<Facts, 'branch' | 'diff'> & { at: number }>()
  const runIn =
    (cwd: string): RunGit =>
    args =>
      new Promise(resolve => {
        execFile(
          'git',
          args,
          {
            cwd,
            env: { ...process.env, ...GIT_ENV },
            timeout: GIT_MS,
            windowsHide: true,
          },
          (error, stdout) => resolve(error ? undefined : stdout.trim()),
        )
      })

  return (cwd: string, now: number): Pick<Facts, 'branch' | 'diff'> => {
    const last = known.get(cwd)
    // Either way, or a clock set back would hold it up until it caught up.
    if (!last || Math.abs(now - last.at) >= GIT_EVERY_MS) {
      keep(known, cwd, { ...last, at: now })
      void (async () => {
        const run = runIn(cwd)
        const [branch, diff] = await Promise.all([readBranch(run), readDiff(run)])
        keep(known, cwd, { at: now, branch, diff })
      })()
    }

    return { branch: last?.branch, diff: last?.diff }
  }
}
