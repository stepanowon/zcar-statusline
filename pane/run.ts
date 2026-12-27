import { spawn, spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { Readable, Writable } from 'node:stream'

import { MESSAGES, type Messages, readLanguage } from '../shared/messages'
import { type Host, type State, drawPane, readKeys, takeKey } from './pane'

/** How often the figure moves, about as often as it does in the status line. */
const MOVE_MS = 1000

type Input = Readable & { isTTY?: boolean; setRawMode?: (isRaw: boolean) => unknown }
type Output = Writable & { isTTY?: boolean; columns?: number; rows?: number }

/** The words in the system's language; Windows sets none of the variables. */
function systemMessages(): Messages {
  const { LC_ALL, LC_MESSAGES, LANG } = process.env
  const locale = LC_ALL || LC_MESSAGES || LANG || Intl.DateTimeFormat().resolvedOptions().locale

  return MESSAGES[readLanguage(locale) ?? 'en']
}

/** Shows the settings until they are closed. */
export function show(
  host: Host,
  input: Input = process.stdin,
  output: Output = process.stdout,
  say = systemMessages(),
): Promise<void> {
  return new Promise(resolve => {
    let state: State = { focus: 'light' }
    let pose = 0
    const draw = () => {
      const rows = drawPane(host, state, say, {
        columns: output.columns ?? 80,
        rows: output.rows ?? 24,
        pose,
        now: Date.now(),
        isColorless: Boolean(process.env.NO_COLOR),
      })
      output.write(`\x1b[H${rows.map(row => `${row}\x1b[K`).join('\r\n')}\x1b[J`)
    }
    const timer = setInterval(() => {
      pose++
      draw()
    }, MOVE_MS)
    /** The person's own screen comes back, however this ends. */
    const restore = () => {
      output.write('\x1b[?25h\x1b[?1049l')
    }
    const close = () => {
      clearInterval(timer)
      input.off('data', take)
      input.off('end', close)
      output.off('resize', draw)
      process.off('exit', restore)
      input.setRawMode?.(false)
      input.pause()
      restore()
      resolve()
    }
    const take = (data: string) => {
      for (const key of readKeys(data)) {
        const next = takeKey(host, state, key, say)
        if (!next) return close()
        state = next
      }
      draw()
    }

    process.on('exit', restore)
    input.setRawMode?.(true)
    input.setEncoding('utf8')
    input.on('data', take)
    input.on('end', close)
    output.on('resize', draw)
    // A screen of its own, without the cursor.
    output.write('\x1b[?1049h\x1b[?25l')
    draw()
    input.resume()
  })
}

/** What says where the settings are; a new window on a Mac does not inherit it. */
const PASSED_ON = ['CODEX_HOME', 'ZCAR_AGY_CONFIG']

const quote = (text: string) => `'${text.replaceAll("'", "'\\''")}'`

/** The file a Mac's terminal runs: it removes itself, then shows the settings. */
export const macCommand = (script: string, env: NodeJS.ProcessEnv = process.env) =>
  [
    '#!/bin/sh',
    'rm -f "$0"',
    'rmdir "$(dirname "$0")"',
    ...PASSED_ON.filter(name => env[name]).map(name => `export ${name}=${quote(env[name]!)}`),
    'clear',
    `exec ${quote(process.execPath)} ${quote(script)} ui`,
    '',
  ].join('\n')

/**
 * Opens a window on a Mac: in iTerm if that is where the agent runs, else in
 * Terminal. The window belongs to that app, so it outlives this command, and
 * opening a file needs no leave to control the app.
 */
export function openOnMac(
  script: string,
  runOpen = (args: string[]) => spawnSync('/usr/bin/open', args, { stdio: 'ignore' }).status === 0,
): boolean {
  let folder: string | undefined
  try {
    folder = mkdtempSync(join(tmpdir(), 'zcar-'))
    const file = join(folder, 'zcar.command')
    writeFileSync(file, macCommand(script), { mode: 0o700 })
    const apps = process.env.TERM_PROGRAM === 'iTerm.app' ? ['iTerm', 'Terminal'] : ['Terminal']
    if (apps.some(app => runOpen(['-a', app, file]))) return true
  } catch {
    // Told below, as when no app opened it.
  }
  if (folder) rmSync(folder, { recursive: true, force: true })

  return false
}

/** What Windows ends a program with when its window is closed. */
const WINDOW_CLOSED = 0xc000013a

/**
 * Opens the settings here, or in a window of their own where no one can type.
 * An agent may close every window its command opened once the command ends, so
 * with `isWaiting` this one lasts as long as the window.
 */
export async function open(
  host: Host,
  script: string,
  isWaiting = false,
): Promise<{ text?: string; isOk: boolean }> {
  if (process.stdin.isTTY && process.stdout.isTTY) {
    await show(host)
    return { isOk: true }
  }
  const byHand = `Run this in a terminal of your own:\nnode "${script}" ui`
  if (process.platform === 'darwin') {
    return openOnMac(script)
      ? { text: 'Opened the settings in a new window.', isOk: true }
      : { text: `The window could not be opened. ${byHand}`, isOk: false }
  }
  if (process.platform !== 'win32') return { text: byHand, isOk: false }

  // An agent's shell turns color off for itself; the new window is a person's.
  const { NO_COLOR: _, ...env } = process.env
  const start = `start "zcar"${isWaiting ? ' /wait' : ''}`
  const child = spawn(
    process.env.ComSpec || 'cmd.exe',
    ['/d', '/s', '/c', `"${start} "${process.execPath}" "${script}" ui"`],
    { env, stdio: 'ignore', windowsVerbatimArguments: true },
  )
  if (isWaiting) console.log('Opening the settings in a new window. This command ends when it is closed.')
  const status = await new Promise<number | null>(resolve => {
    child.once('error', () => resolve(null))
    child.once('exit', resolve)
  })
  if (status !== 0 && !(isWaiting && status !== null && status >>> 0 === WINDOW_CLOSED)) {
    return { text: `The window could not be opened. ${byHand}`, isOk: false }
  }

  return { text: isWaiting ? 'The settings were closed.' : 'Opened the settings in a new window.', isOk: true }
}
