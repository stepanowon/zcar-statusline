// What `/zcar` runs: `node zcar.mjs [what was typed after /zcar]`.
// `ui` opens the settings screen, and `ui wait` also lasts until it is closed, as
// agy closes the windows of a command that ends. `on` and `remove` put the
// status line in and out of agy's settings, and `install` adds the `/zcar`
// skill without the plugin.
import { fileURLToPath } from 'node:url'

import '../codex/resolve.mjs'

const { DEFAULTS, ITEMS, applyChange, readConfig, runCommand } = await import('./config.ts')
const { ROWS } = await import('./render.ts')
const { remove, turnOn } = await import('./register.ts')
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
const commands = {
  install,
  on: () => turnOn(false),
  'on replace': () => turnOn(true),
  remove,
  ui: () => open(host, fileURLToPath(import.meta.url)),
  'ui wait': () => open(host, fileURLToPath(import.meta.url), true),
}
const name = typed.trim()
const { text, isOk } = Object.hasOwn(commands, name) ? await commands[name]() : runCommand(typed)
if (text) console.log(text)
process.exitCode = isOk ? 0 : 1
