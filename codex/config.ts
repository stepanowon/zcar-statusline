import { readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

import { type ColorPair, DEFAULT_COLORS, parseColors } from '../shared/colors'
import { CLAUDE_ONLY_IDS, type ItemId } from '../shared/items'
import {
  DEFAULT_LIGHT,
  LIGHTS,
  type Light,
  SUGGESTED,
  parseLines,
  readLight,
} from '../shared/layout'
import { SIGN_COLUMNS, type Sign, readSign } from '../shared/sign'

export type Config = {
  lines: ItemId[][]
  colors: ColorPair | undefined
  light: Light
  /** The words on the sign, if the file has some. */
  sign?: Sign
  /** What could not be used, in place of which the suggested is. */
  error?: string
}

/** What is drawn without a settings file, or in place of a setting it cannot use. */
const SUGGESTED_CONFIG: Config = {
  lines: SUGGESTED,
  colors: DEFAULT_COLORS,
  light: DEFAULT_LIGHT,
}

/** An error's first line: the status line has room for no more. */
const firstLine = (error: string) => error.split('\n')[0]!

/** Reads the settings file's `items`, `colors`, `light` and `sign`, as `/zcar` takes them. */
export function readConfig(json: string | undefined): Config {
  if (json === undefined) return SUGGESTED_CONFIG

  let saved: Partial<Record<'items' | 'colors' | 'light' | 'sign', unknown>> | null
  try {
    // Some Windows editors open a file with a byte order mark.
    saved = JSON.parse(json.replace(/^\uFEFF/, ''))
  } catch {
    return { ...SUGGESTED_CONFIG, error: 'zcar.json is not valid JSON' }
  }
  const { items, colors, light: named = DEFAULT_LIGHT, sign: written } = saved ?? {}
  const light = readLight(named)
  if (!light) {
    return {
      ...SUGGESTED_CONFIG,
      error: `Unknown light: ${String(named)} (${LIGHTS.join(', ')})`,
    }
  }
  // From here on the light is kept, whatever else cannot be used.
  const fallback: Config = { ...SUGGESTED_CONFIG, light, sign: readSign(written) }
  const lines =
    items === undefined ? SUGGESTED : items === 'off' ? [] : parseLines(String(items))
  if ('error' in lines) return { ...fallback, error: firstLine(lines.error) }
  const missing = lines.flat().filter(id => CLAUDE_ONLY_IDS.includes(id))
  if (missing.length > 0) {
    return { ...fallback, error: `Not available in Codex: ${missing.join(', ')}` }
  }
  const pair =
    colors === undefined ? { colors: DEFAULT_COLORS } : parseColors(String(colors))
  if ('error' in pair) return { ...fallback, lines, error: firstLine(pair.error) }

  if (written !== undefined && !fallback.sign) {
    return {
      ...fallback,
      lines,
      colors: pair.colors,
      error: `The sign takes 1 or 2 lines of up to ${SIGN_COLUMNS} columns`,
    }
  }

  return { ...fallback, lines, colors: pair.colors }
}

export const configPath = () =>
  join(process.env.CODEX_HOME || join(homedir(), '.codex'), 'zcar.json')

export function readConfigFile(): string | undefined {
  try {
    return readFileSync(configPath(), 'utf8')
  } catch {
    return undefined
  }
}
