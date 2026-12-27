// What the `$zcar` skill runs: `node zcar.mjs [what was typed after $zcar]`.
// `node zcar.mjs ui` opens the settings screen.
import { fileURLToPath } from 'node:url'

import './resolve.mjs'

const { ITEMS, applyChange, runCommand } = await import('./command.ts')
const { readConfig, readConfigFile } = await import('./config.ts')
const { MAX_ROWS } = await import('./render.ts')
const { open } = await import('../pane/run.ts')
const { SUGGESTED } = await import('../shared/layout.ts')

const host = {
  name: 'Codex',
  rows: MAX_ROWS,
  items: ITEMS,
  suggested: SUGGESTED,
  read: () => readConfig(readConfigFile()),
  save: applyChange,
}
const typed = process.argv.slice(2).join(' ')
const { text, isOk } =
  typed === 'ui' ? await open(host, fileURLToPath(import.meta.url)) : runCommand(typed)
if (text) console.log(text)
process.exitCode = isOk ? 0 : 1
