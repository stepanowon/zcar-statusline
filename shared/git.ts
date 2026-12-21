import type { Facts } from './items'

/** How long one git command may take. */
export const GIT_MS = 5000

/** Runs git with these arguments: its trimmed output, or undefined if it fails. */
export type RunGit = (args: string[]) => Promise<string | undefined>

/** Reading must not take the lock that the person's own git may want. */
const read = (run: RunGit, ...args: string[]) =>
  run(['--no-optional-locks', ...args])

export async function readBranch(run: RunGit): Promise<string | undefined> {
  return (
    (await read(run, 'branch', '--show-current')) ||
    // A detached head has no branch.
    (await read(run, 'rev-parse', '--short', 'HEAD'))
  )
}

/** Reads `git diff --shortstat`; no output means nothing changed. */
export function parseShortstat(text: string): { added: number; removed: number } {
  return {
    added: Number(/(\d+) insertion/.exec(text)?.[1] ?? 0),
    removed: Number(/(\d+) deletion/.exec(text)?.[1] ?? 0),
  }
}

export async function readDiff(run: RunGit): Promise<Facts['diff']> {
  const shortstat = await read(run, 'diff', '--no-ext-diff', '--shortstat', 'HEAD')

  return shortstat === undefined ? undefined : parseShortstat(shortstat)
}
