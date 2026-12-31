import { execFile } from 'node:child_process'

import { GIT_ENV, type RunGit } from '../shared/git'

/**
 * Windows looks for a program in the folder it is to run in before the PATH,
 * so a workspace's own `git.exe` would run in git's place. This turns that off
 * for this process, and for git and what it runs. Other systems ignore it.
 */
process.env.NoDefaultCurrentDirectoryInExePath = '1'

/** Runs git in a folder, for as long as `timeout` milliseconds. */
export const gitIn =
  (cwd: string, timeout: number): RunGit =>
  args =>
    new Promise(resolve => {
      execFile(
        'git',
        args,
        { cwd, env: { ...process.env, ...GIT_ENV }, timeout, windowsHide: true },
        (error, stdout) => resolve(error ? undefined : stdout.trim()),
      )
    })
