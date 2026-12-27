import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'

import { COLORS, type ColorPair, DEFAULT_COLORS, parseColors } from '../shared/colors'
import type { ItemId } from '../shared/items'
import { LIGHTS, type Light, parseLines, readLight } from '../shared/layout'
import { SIGN_COLUMNS, type Sign, readSign } from '../shared/sign'

/** The items agy sends something for. */
export const ITEMS: ItemId[] = [
  'model', 'effort', 'context', 'branch', 'diff', 'week', 'week-reset', 'week-pace', 'cwd',
  'cache-hit', 'version',
]

export type Config = {
  /** The fourth line goes on after the figures. */
  lines: ItemId[][]
  colors: ColorPair | undefined
  light: Light
  /** The words on the sign, once the person wrote some. */
  sign?: Sign
}

export const DEFAULTS: Config = {
  lines: [
    ['model', 'effort', 'branch', 'diff', 'cwd'],
    ['context', 'week', 'week-reset'],
  ],
  colors: DEFAULT_COLORS,
  light: 'cat',
}

const fileOf = () =>
  process.env.ZCAR_AGY_CONFIG || join(homedir(), '.gemini', 'antigravity-cli', 'zcar.json')

function readItems(text: string): { lines: ItemId[][] } | { error: string } {
  if (text === 'off') return { lines: [] }
  const lines = parseLines(text)
  if ('error' in lines) return { error: `${lines.error.split('\n')[0]}\nItems: ${ITEMS.join(' ')}` }
  const missing = lines.flat().filter(id => !ITEMS.includes(id))

  return missing.length > 0
    ? { error: `Not available in Antigravity CLI: ${missing.join(', ')}\nItems: ${ITEMS.join(' ')}` }
    : { lines }
}

function readWords(text: string): Pick<Config, 'light' | 'sign'> | { error: string } {
  const sign = readSign(text)

  return sign
    ? { light: 'sign', sign }
    : { error: `The sign takes 1 or 2 lines of up to ${SIGN_COLUMNS} columns` }
}

/** What is saved; the default stands in for a setting that cannot be used. */
export function readConfig(): Config {
  let saved: Partial<Record<'items' | 'colors' | 'light' | 'sign', unknown>> | null
  try {
    // Some Windows editors open a file with a byte order mark.
    saved = JSON.parse(readFileSync(fileOf(), 'utf8').replace(/^\uFEFF/, ''))
  } catch {
    return DEFAULTS
  }
  const { items, colors, light, sign: written } = saved ?? {}
  const read = typeof items === 'string' ? readItems(items) : DEFAULTS
  const pair = typeof colors === 'string' ? parseColors(colors) : DEFAULTS
  const sign = readSign(written)

  return {
    lines: 'error' in read ? DEFAULTS.lines : read.lines,
    colors: 'error' in pair ? DEFAULTS.colors : pair.colors,
    light: readLight(light) ?? DEFAULTS.light,
    ...(sign && { sign }),
  }
}

/** The settings as the file and `/zcar` spell them. */
const spell = ({ lines, colors, light, sign }: Config) => ({
  items: lines.map(line => line.join(' ')).join(' / ').replace(/[\s/]+$/, '') || 'off',
  colors: colors?.join(' ') ?? 'off',
  light,
  ...(sign && { sign }),
})

/** Whether the file is there but cannot be read: it is not to be written over. */
function isBroken(): boolean {
  if (!existsSync(fileOf())) return false
  try {
    JSON.parse(readFileSync(fileOf(), 'utf8').replace(/^\uFEFF/, ''))
    return false
  } catch {
    return true
  }
}

/** Saves a change to the settings; what went wrong, if anything did. */
export function applyChange(change: Partial<Config>): string | undefined {
  if (isBroken()) return `${fileOf()} is not valid JSON: fix or delete it first.`
  mkdirSync(dirname(fileOf()), { recursive: true })
  writeFileSync(fileOf(), `${JSON.stringify(spell({ ...readConfig(), ...change }), null, 2)}\n`)

  return undefined
}

const describe = (config: Config) => {
  const { items, colors, light, sign } = spell(config)

  return `Figure: ${light}${sign ? `\nSign: ${sign.join(' / ')}` : ''}\nItems: ${items}\nColors: ${colors}`
}

const HELP = `Usage: /zcar [<figure> | sign one / two | <items> | color <two colors> | color off | off | default | on | remove]
Figures: ${LIGHTS.join(' ')}
Items: ${ITEMS.join(' ')} (a / starts a new line, up to 4; "off" shows none)
Colors: ${Object.keys(COLORS).join(' ')}
"on" puts the status line in agy's settings, "remove" takes it out`

/** Does what was typed after `/zcar`: what to answer, and whether it was understood. */
export function runCommand(typed: string): { text: string; isOk: boolean } {
  const args = typed.trim()
  const config = readConfig()
  if (args === '') return { text: `${describe(config)}\n\n${HELP}`, isOk: true }

  const color = /^colors?(?:\s+(.*))?$/s.exec(args)
  const words = /^sign\s+(.*)$/is.exec(args)
  const light = readLight(args)
  const change = color
    ? parseColors(color[1] ?? '')
    : words
      ? readWords(words[1]!)
      : light
        ? { light }
        : args === 'default'
          ? DEFAULTS
          : readItems(args)
  if ('error' in change) return { text: `${change.error}\n\n${HELP}`, isOk: false }

  const problem = applyChange(change)

  return problem
    ? { text: problem, isOk: false }
    : { text: `Saved.\n${describe(readConfig())}`, isOk: true }
}
