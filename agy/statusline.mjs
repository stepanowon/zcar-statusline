// An Antigravity CLI status line command: agy runs it whenever the agent's state
// changes, with the session as JSON on stdin, and shows what it prints.
import { readFileSync } from 'node:fs'
import { enableCompileCache } from 'node:module'
import { homedir } from 'node:os'
import { join } from 'node:path'

import '../codex/resolve.mjs'

// Each run is a process of its own, which would compile every module anew. Kept
// with what `memory.ts` keeps, before any is loaded; without it all still works.
enableCompileCache(
  join(process.env.ZCAR_AGY_CACHE || join(homedir(), '.cache', 'zcar-statusline', 'agy'), 'compiled'),
)

const { readConfig } = await import('./config.ts')
const { draw } = await import('./draw.ts')
const { parseJson } = await import('../shared/json.ts')

const payload = parseJson(readFileSync(0, 'utf8'))
process.stdout.write(`${(await draw(payload, Date.now(), readConfig())).join('\n')}\n`)
