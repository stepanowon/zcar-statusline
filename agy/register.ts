import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { parseJson } from '../shared/json'

type Answer = { text: string; isOk: boolean }
type Settings = Record<string, unknown>

/** With forward slashes, which every shell takes. */
const SCRIPT = fileURLToPath(new URL('./statusline.mjs', import.meta.url)).replaceAll('\\', '/')
const COMMAND = `node "${SCRIPT}"`

const fileOf = () =>
  process.env.ZCAR_AGY_SETTINGS || join(homedir(), '.gemini', 'antigravity-cli', 'settings.json')

/** agy's settings; none without a file, undefined when they cannot be read. */
function readSettings(): Settings | undefined {
  let text: string
  try {
    text = readFileSync(fileOf(), 'utf8')
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === 'ENOENT' ? {} : undefined
  }
  // A byte order mark alone is trimmed away too.
  if (text.trim() === '') return {}
  try {
    const settings = parseJson(text)

    return typeof settings === 'object' && settings !== null && !Array.isArray(settings)
      ? (settings as Settings)
      : undefined
  } catch {
    return undefined
  }
}

function writeSettings(settings: Settings) {
  mkdirSync(dirname(fileOf()), { recursive: true })
  writeFileSync(fileOf(), `${JSON.stringify(settings, null, 2)}\n`)
}

/** The command of the status line that is set, if one is. */
function commandOf({ statusLine }: Settings): string | undefined {
  const command = (statusLine as { command?: unknown } | null | undefined)?.command

  return typeof command === 'string' && command.trim() !== '' ? command : undefined
}

/** This status line, from here or from another copy. */
const isOurs = (command: string) => /[\\/]agy[\\/]statusline\.mjs"?\s*$/.test(command)

const unreadable = (): Answer => ({
  text: `${fileOf()} cannot be read as JSON, so it was left alone.`,
  isOk: false,
})

/** Puts the status line in agy's settings; another one stays unless it may go. */
export function turnOn(mayReplace: boolean): Answer {
  const settings = readSettings()
  if (!settings) return unreadable()
  const command = commandOf(settings)
  if (command === COMMAND) return { text: 'The zcar status line is already on.', isOk: true }
  if (command !== undefined && !isOurs(command) && !mayReplace) {
    return {
      text: `Another status line is set: ${command}\nNothing was changed. To replace it: /zcar on replace`,
      isOk: false,
    }
  }
  writeSettings({ ...settings, statusLine: { type: 'command', command: COMMAND } })

  return {
    text: 'The zcar status line is on. Quit agy and start it again to see it.',
    isOk: true,
  }
}

/** Takes the status line out of agy's settings; another one stays. */
export function remove(): Answer {
  const settings = readSettings()
  if (!settings) return unreadable()
  const command = commandOf(settings)
  if (command === undefined || !isOurs(command)) {
    return { text: 'The zcar status line is not on. Nothing was changed.', isOk: true }
  }
  const { statusLine: _, ...rest } = settings
  writeSettings(rest)

  return { text: 'The zcar status line is off. If it still shows, restart agy.', isOk: true }
}
