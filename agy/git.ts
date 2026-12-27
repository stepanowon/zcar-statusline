import { execFile } from 'node:child_process'

import { GIT_ENV, type RunGit, readBranch, readDiff } from '../shared/git'
import { isRecent } from '../shared/clock'
import type { Memory } from './memory'

const GIT_EVERY_MS = 5000
/** Shorter than elsewhere: the line waits for it, and agy stops a run at 5 seconds. */
const GIT_MS = 1000

/** On Windows, keeps a folder's own `git.exe` from running in git's place. */
process.env.NoDefaultCurrentDirectoryInExePath = '1'

/** The folder's branch and diff, asked again only every few seconds. */
export async function readGit(
  cwd: string,
  last: Memory['git'],
  now: number,
): Promise<NonNullable<Memory['git']>> {
  if (last?.cwd === cwd && isRecent(last.at, now, GIT_EVERY_MS)) return last

  const run: RunGit = args =>
    new Promise(resolve => {
      execFile(
        'git',
        args,
        { cwd, env: { ...process.env, ...GIT_ENV }, timeout: GIT_MS, windowsHide: true },
        (error, stdout) => resolve(error ? undefined : stdout.trim()),
      )
    })
  const [branch, diff] = await Promise.all([readBranch(run), readDiff(run)])

  return { cwd, at: now, branch, diff }
}
