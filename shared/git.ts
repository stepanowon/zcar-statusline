import type { Facts } from './items'

/** How long one git command may take. */
export const GIT_MS = 5000

/**
 * Runs git with these arguments, under `GIT_ENV`: its trimmed output, or
 * undefined if it fails.
 */
export type RunGit = (args: string[]) => Promise<string | undefined>

/**
 * Runs before every command: reading must not take the lock that the person's
 * own git may want, nor run the command a repository's `core.fsmonitor` names,
 * which `git diff` would, every few seconds, in any folder opened.
 */
export const GIT_OPTIONS = [
  '-c',
  'core.fsmonitor=false',
  '--no-optional-locks',
] as const

/**
 * Set for every command: a repository may name a remote that it gets missing
 * objects from, and `git diff` would then run what its config gives for that,
 * such as `core.sshCommand`. The first variable turns such fetches off; the
 * second refuses every transport, for a git too old to know the first.
 */
export const GIT_ENV = {
  GIT_NO_LAZY_FETCH: '1',
  GIT_ALLOW_PROTOCOL: 'none',
} as const

const read = (run: RunGit, ...args: string[]) => run([...GIT_OPTIONS, ...args])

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

/** The configs a stranger may have written: the repository's own. */
const REPOSITORY_SCOPES = ['local', 'worktree']
/** The keys that name a command a filter runs over a file it reads. */
const FILTER_COMMAND = /^(filter\..+\.)(?:clean|process)$/i

/**
 * Settings that blank each filter command the repository's own config names,
 * from `git config --list --show-scope --name-only`: `git diff` would run one
 * over a file its attributes give that filter, and those attributes may be
 * the repository's too. Nor is such a filter required any more, or git would
 * give up on the diff. The person's own filters, such as Git LFS's, stay.
 * Undefined for a key that cannot be blanked, as one holding `=` could not.
 */
export function blankFilters(listed: string): string[] | undefined {
  const settings: string[] = []
  for (const line of listed.split('\n')) {
    const tab = line.indexOf('\t')
    const scope = line.slice(0, tab)
    const key = line.slice(tab + 1)
    if (tab < 0 || !REPOSITORY_SCOPES.includes(scope)) continue
    const filter = FILTER_COMMAND.exec(key)?.[1]
    if (filter === undefined) continue
    if (key.includes('=')) return undefined
    settings.push('-c', `${key}=`, '-c', `${filter}required=false`)
  }

  return settings
}

/**
 * Reads `git diff --shortstat` with the repository's filters blanked, and
 * nothing if they cannot be. Submodules are left out, as each is a repository
 * of its own, whose config git would read there.
 */
export async function readDiff(run: RunGit): Promise<Facts['diff']> {
  const listed = await read(
    run,
    'config',
    '--list',
    '--show-scope',
    '--includes',
    '--name-only',
  )
  const blanked = listed === undefined ? undefined : blankFilters(listed)
  if (blanked === undefined) return undefined

  const shortstat = await run([
    ...GIT_OPTIONS,
    ...blanked,
    'diff',
    '--no-ext-diff',
    '--ignore-submodules',
    '--shortstat',
    'HEAD',
  ])

  return shortstat === undefined ? undefined : parseShortstat(shortstat)
}
