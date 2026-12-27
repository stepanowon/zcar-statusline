import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

import { parseCommand } from '../claude/command'
import { COLORS } from '../shared/colors'
import { CLAUDE_ONLY_IDS, ITEM_IDS } from '../shared/items'
import { LIGHTS, type Layout } from '../shared/layout'
import { ENGLISH } from '../shared/messages'
import { configPath, readConfig, readConfigFile } from './config'

type Saved = Record<string, unknown>
type Answer = { text: string; isOk: boolean }

/** The items Codex sends something for. */
export const ITEMS = ITEM_IDS.filter(id => !CLAUDE_ONLY_IDS.includes(id))
const HELP = `Lights: ${LIGHTS.join(' ')} (the sign's words: sign one / two)
Items: ${ITEMS.join(' ')} (a / starts a new line, up to 4; "off" shows none, "default" the suggested)
Colors: color <two of ${Object.keys(COLORS).join(' ')}>, or color off`

const refuse = (text: string): Answer => ({ text: `${text}\n\n${HELP}`, isOk: false })

/** A change as the settings file spells it. */
function spell({ light, sign, lines, ...rest }: Partial<Layout>): Saved {
  return {
    ...(light && { light }),
    ...(sign && { sign }),
    ...(lines && {
      items: lines.map(line => line.join(' ')).join(' / ').replace(/[\s/]+$/, '') || 'off',
    }),
    // Undefined colors turn them off; without the key nothing changes.
    ...('colors' in rest && { colors: rest.colors?.join(' ') ?? 'off' }),
  }
}

function describe(json: string | undefined): string {
  const { lines, colors, light, sign, error } = readConfig(json)
  const { items, colors: pair } = spell({ lines, colors })

  return [
    `Light: ${light}`,
    ...(sign ? [`Sign: ${sign.join(' / ')}`] : []),
    `Items: ${items}`,
    `Colors: ${pair}`,
    ...(error ? [`Problem: ${error}`] : []),
  ].join('\n')
}

/** Does what was typed after `$zcar`: what to answer, and whether it was done. */
export function runCommand(typed: string): Answer {
  const json = readConfigFile()
  const command = parseCommand(typed, ENGLISH)
  if (command.kind === 'open') return { text: `${describe(json)}\n\n${HELP}`, isOk: true }
  if (command.kind === 'refuse') return refuse(command.text)
  if (command.kind !== 'change' || 'isNotifying' in command.change) {
    return refuse('Only the Claude Code version has this setting.')
  }

  const change = spell(command.change)
  // On its own, so that a mistake elsewhere in the file is not held against it.
  const { error } = readConfig(JSON.stringify(change))
  if (error) return refuse(error)

  const problem = save(json, change)

  return problem ? refuse(problem) : { text: `Saved.\n${describe(readConfigFile())}`, isOk: true }
}

/** Writes a change into the settings file, `json` being what it holds; what went wrong, if anything did. */
function save(json: string | undefined, change: Saved): string | undefined {
  let saved: unknown
  try {
    saved = JSON.parse((json ?? '{}').replace(/^\uFEFF/, ''))
  } catch {
    saved = undefined
  }
  // Whatever was meant there is not to be lost.
  if (typeof saved !== 'object' || saved === null || Array.isArray(saved)) {
    return `${configPath()} is not valid JSON: fix or delete it first.`
  }
  mkdirSync(dirname(configPath()), { recursive: true })
  writeFileSync(configPath(), `${JSON.stringify({ ...saved, ...change }, null, 2)}\n`)

  return undefined
}

/** Saves a change made in the settings screen. */
export const applyChange = (change: Partial<Layout>) => save(readConfigFile(), spell(change))
