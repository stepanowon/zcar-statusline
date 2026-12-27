// What `/zcar` runs: `node zcar.mjs [what was typed after /zcar]`.
// `node zcar.mjs ui` opens the settings screen, and `node zcar.mjs install`
// adds the `/zcar` skill to Antigravity CLI.
import { fileURLToPath } from 'node:url'

import '../codex/resolve.mjs'

const { DEFAULTS, ITEMS, applyChange, readConfig, runCommand } = await import('./config.ts')
const { ROWS } = await import('./render.ts')
const { install } = await import('./skill.ts')
const { open } = await import('../pane/run.ts')

const host = {
  name: 'Antigravity CLI',
  rows: ROWS,
  items: ITEMS,
  suggested: DEFAULTS.lines,
  read: readConfig,
  save: applyChange,
}
const typed = process.argv.slice(2).join(' ')
const { text, isOk } =
  typed === 'install'
    ? install()
    : typed === 'ui'
      ? await open(host, fileURLToPath(import.meta.url))
      : runCommand(typed)
if (text) console.log(text)
process.exitCode = isOk ? 0 : 1
