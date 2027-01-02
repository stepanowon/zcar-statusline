import { BATTERY } from './battery'
import { CAMPFIRE } from './campfire'
import { CANDLE } from './candle'
import { CAT } from './cat'
import { COFFEE_MUG } from './coffee'
import { type ColorPair, isPair } from './colors'
import { ECG } from './ecg'
import { FISH_TANK } from './fish'
import { HOURGLASS } from './hourglass'
import { ITEM_IDS, type ItemId } from './items'
import { KITT } from './kitt'
import { ENGLISH, type Messages } from './messages'
import { OWL } from './owl'
import { PENGUIN } from './penguin'
import { PUPPY } from './puppy'
import { ROCKET } from './rocket'
import { SEBAE } from './sebae'
import { SHEEP } from './sheep'
import { type Sign, readSign } from './sign'
import { TRAIN } from './train'
import { VOLCANO } from './volcano'
import { WAVE } from './wave'
import { WEATHER } from './weather'

/** Lines with a row of their own, of the five the engine gives a status line. */
export const OWN_LINES = 3
/** The last line has none: its items go on after the state, the tokens and the cost. */
export const MAX_LINES = OWN_LINES + 1

/** Makes it `MAX_LINES` lines, each what `line` gives for its place. */
const fill = (line: (at: number) => ItemId[] | undefined): ItemId[][] =>
  Array.from({ length: MAX_LINES }, (_, at) => line(at) ?? [])

export const LIGHTS = [
  'scanner',
  'kitt',
  'fire',
  'candle',
  'wave',
  'rocket',
  'penguin',
  'cat',
  'puppy',
  'owl',
  'coffee',
  'fish',
  'train',
  'sebae',
  'hourglass',
  'volcano',
  'ecg',
  'battery',
  'weather',
  'sheep',
  'sign',
] as const
export type Light = (typeof LIGHTS)[number]

/**
 * Other names of the lights: plain ones for the car and the bow of the new year,
 * and those still saved, of the car at first and of a tank of emoji fish that is
 * gone.
 */
const ALIASES: Record<string, Light> = { car: 'kitt', bow: 'sebae', scanner2: 'kitt', 'emoji-fish': 'fish' }

/** The light of this name, in small letters or capitals; undefined if there is none. */
export function readLight(value: unknown): Light | undefined {
  if (typeof value !== 'string') return undefined
  const name = value.toLowerCase()

  return LIGHTS.find(light => light === name) ?? (Object.hasOwn(ALIASES, name) ? ALIASES[name] : undefined)
}

/** What burns where settings name no light, as those of older versions. */
export const DEFAULT_LIGHT: Light = 'scanner'
/** What a new installation of the Claude Code plugin starts with. */
export const FIRST_LIGHT: Light = 'kitt'

export type Layout = {
  /** Always `MAX_LINES` long; an empty line is not drawn. The last one follows the figures. */
  lines: ItemId[][]
  /** Whether the person's own `statusLine` output is left out. */
  isOwnHidden: boolean
  /** Whether the end of a long turn is notified of; absent, it is not. */
  isNotifying?: boolean
  /** What moves beside the figures: the scanner, one of the scenes or the sign. */
  light: Light
  /** The words on the sign, once the person wrote some. */
  sign?: Sign
  /** Whether the light's figure plays above the prompt; absent, it does. */
  hasEffect?: boolean
  /** Whether the light's scene stands behind the conversation in the desktop app; absent, it does. */
  hasBackdrop?: boolean
  /** The colors the items take in turn; absent, they are not colored. */
  colors?: ColorPair
}

export const EMPTY: Layout = {
  lines: fill(() => []),
  isOwnHidden: false,
  light: DEFAULT_LIGHT,
}

/**
 * What each light draws beside the lines. The scanner has a row instead, and
 * the sign is made of letters, which `drawSign` sets.
 */
export const SCENES = {
  scanner: undefined,
  kitt: KITT,
  fire: CAMPFIRE,
  candle: CANDLE,
  wave: WAVE,
  rocket: ROCKET,
  penguin: PENGUIN,
  cat: CAT,
  puppy: PUPPY,
  owl: OWL,
  coffee: COFFEE_MUG,
  fish: FISH_TANK,
  train: TRAIN,
  sebae: SEBAE,
  hourglass: HOURGLASS,
  volcano: VOLCANO,
  ecg: ECG,
  battery: BATTERY,
  weather: WEATHER,
  sheep: SHEEP,
  sign: undefined,
}

const SUGGESTED_LINES: ItemId[][] = [
  ['model', 'effort', 'branch', 'diff', 'cwd'],
  ['context', '5h', '5h-reset', 'week', 'week-reset'],
]
export const SUGGESTED = fill(at => SUGGESTED_LINES[at])

export const isItem = (id: unknown): id is ItemId =>
  (ITEM_IDS as unknown[]).includes(id)

/** What the store holds, which another version may have written. */
export function readLayout(stored: unknown): Layout {
  const { lines, isOwnHidden, isNotifying, light, sign, hasEffect, hasBackdrop, colors } = (stored ?? {}) as Partial<Layout>

  return {
    lines: fill(i => {
      const line: unknown = Array.isArray(lines) ? lines[i] : undefined

      return Array.isArray(line) ? line.filter(isItem) : undefined
    }),
    isOwnHidden: isOwnHidden === true,
    isNotifying: isNotifying === true || undefined,
    light: readLight(light) ?? DEFAULT_LIGHT,
    sign: readSign(sign),
    hasEffect: hasEffect === false ? false : undefined,
    hasBackdrop: hasBackdrop === false ? false : undefined,
    colors: isPair(colors) ? colors : undefined,
  }
}

/** Moves an item on: off, line 1 to the last, off. It joins a line's end. */
export function cycle(lines: ItemId[][], id: ItemId): ItemId[][] {
  const next = lines.findIndex(line => line.includes(id)) + 1

  return lines.map((line, i) => {
    const others = line.filter(one => one !== id)

    return i === next ? [...others, id] : others
  })
}

/**
 * Moves an item one place within its line, towards the start or the end. The
 * same `lines` come back if it is off or has no place to go.
 */
export function reorder(lines: ItemId[][], id: ItemId, by: -1 | 1): ItemId[][] {
  const line = lines.find(one => one.includes(id)) ?? []
  const at = line.indexOf(id)
  const other = line[at + by]
  if (at < 0 || other === undefined) return lines

  return lines.map(one =>
    one === line
      ? one.map(each => (each === id ? other : each === other ? id : each))
      : one,
  )
}

/** The lines as `parseLines` reads them, or `off` if there is nothing on them. */
export const spellLines = (lines: ItemId[][]) =>
  lines.map(line => line.join(' ')).join(' / ').replace(/[\s/]+$/, '') || 'off'

/** An item once, now always shown before the figures: still taken, but left out. */
const FORMER_ITEM = 'state'

/** Reads `model effort / context 5h`, a slash between lines; `say` words the error. */
export function parseLines(
  text: string,
  say: Messages = ENGLISH,
): ItemId[][] | { error: string } {
  const lines = text
    .split('/')
    .map(line => line.split(/[\s,]+/).filter(word => word !== '' && word !== FORMER_ITEM))
  const words = lines.flat()
  const unknown = words.filter(word => !isItem(word))

  if (unknown.length > 0) {
    return {
      error: `${say.unknownItem(unknown.join(', '))}\n${say.items}: ${ITEM_IDS.join(' ')}`,
    }
  }
  if (new Set(words).size < words.length) {
    return { error: say.listedOnce }
  }
  if (lines.length > MAX_LINES) {
    return { error: say.tooManyLines(MAX_LINES) }
  }

  return fill(i => lines[i] as ItemId[] | undefined)
}
