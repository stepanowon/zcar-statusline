// An Antigravity CLI status line command: agy runs it whenever the agent's state
// changes, with the session as JSON on stdin, and shows what it prints.
import { readFileSync } from 'node:fs'

import '../codex/resolve.mjs'

const { readConfig } = await import('./config.ts')
const { draw } = await import('./draw.ts')
const { parseJson } = await import('../shared/json.ts')

const payload = parseJson(readFileSync(0, 'utf8'))
process.stdout.write(`${(await draw(payload, Date.now(), readConfig())).join('\n')}\n`)
