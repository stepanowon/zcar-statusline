import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

import type { Facts } from '../shared/items'

/**
 * What one run leaves for the next, as each is a process of its own. Nothing of
 * the payload is kept but its count of output tokens and the folder git ran in.
 */
export type Memory = {
  at: number
  /** How many poses the figure has taken. */
  pose: number
  output: number
  samples: { at: number; tokens: number }[]
  git?: Pick<Facts, 'branch' | 'diff'> & { cwd: string; at: number }
}

const KEEP_MS = 7 * 24 * 3_600_000

const folder = () =>
  process.env.ZCAR_AGY_CACHE || join(homedir(), '.cache', 'zcar-statusline', 'agy')
const fileOf = (id: string) =>
  join(folder(), `${createHash('sha256').update(id).digest('hex').slice(0, 16)}.json`)

export function recall(id: string): Memory | undefined {
  try {
    const memory = JSON.parse(readFileSync(fileOf(id), 'utf8'))

    return Array.isArray(memory?.samples) ? memory : undefined
  } catch {
    // The first run, or a file that another run is still writing.
    return undefined
  }
}

/** Forgets conversations left alone for a week. */
function prune(now: number) {
  for (const name of readdirSync(folder())) {
    const path = join(folder(), name)
    if (name.endsWith('.json') && now - statSync(path).mtimeMs > KEEP_MS) rmSync(path)
  }
}

export function remember(id: string, memory: Memory, isNew: boolean) {
  try {
    mkdirSync(folder(), { recursive: true })
    writeFileSync(fileOf(id), JSON.stringify(memory))
    if (isNew) prune(memory.at)
  } catch {
    // Without it the figure keeps one pose, but the line is still drawn.
  }
}
