import { parseColors } from '../shared/colors'
import {
  EMPTY,
  LIGHTS,
  type Layout,
  type Light,
  SUGGESTED,
  parseLines,
  readLight,
} from '../shared/layout'
import type { Messages } from '../shared/messages'
import { SIGN_COLUMNS, readSign } from '../shared/sign'

/** The lights as the command takes them, those with more to say spelt out. */
const SPELT_OUT: Partial<Record<Light, string>> = {
  kitt: 'kitt (car)',
  sebae: 'sebae (bow)',
  sign: 'sign one / two',
}
const LIGHT_HINTS = LIGHTS.map(light => SPELT_OUT[light] ?? light).join(' | ')

/** What can be typed after `/zcar`, as the menu shows it. */
export const COMMAND_HINT = `[model effort / context 5h | default | off | ${LIGHT_HINTS} | color amber blue | effect off | backdrop off | notify on | lang en]`

/** What the person can type after `/zcar effect`; nothing turns it on or off in turn. */
export const EFFECT_USAGE = '/zcar effect on | off'

/** What the person can type after `/zcar backdrop`, which works as `effect` does. */
export const BACKDROP_USAGE = '/zcar backdrop on | off'

/** Shown under the effect, for it to be easy to be rid of; the same in every language. */
export const EFFECT_HINT = 'Toggle Effect : /zcar effect'
/** The same in the corner of the backdrop, a line each. */
export const BACKDROP_HINT = ['Toggle Backdrop :', '/zcar backdrop']

/** What `/zcar` is asked to do. */
export type Command =
  | { kind: 'open' }
  /** Tells whether the end of a long turn is notified of. */
  | { kind: 'tellNotify' }
  /** Turns the light's effect on or off: to `isOn`, or to the other. */
  | { kind: 'switchEffect'; isOn?: boolean }
  /** The same for the light's scene behind the conversation. */
  | { kind: 'switchBackdrop'; isOn?: boolean }
  /** Changes the layout, and answers with `done`. */
  | { kind: 'change'; change: Partial<Layout>; done: string }
  /** Nothing to do but to answer: what was typed cannot be used. */
  | { kind: 'refuse'; text: string }

/**
 * The language typed after `lang`, empty if none is; undefined for any other
 * command. Read on its own, as the words of the others' answers need a
 * language already.
 */
export function readLanguageCommand(args: string): string | undefined {
  const lang = /^lang(?:uage)?(?:\s+(.*))?$/s.exec(args.trim())

  return lang ? (lang[1] ?? '').trim() : undefined
}

/** Reads what was typed after `/zcar`, the language aside; `say` words the answer. */
export function parseCommand(typed: string, say: Messages): Command {
  const args = typed.trim()
  if (args === '') return { kind: 'open' }

  const color = /^colors?(?:\s+(.*))?$/s.exec(args)
  if (color) {
    const read = parseColors(color[1] ?? '', say)

    return 'error' in read
      ? { kind: 'refuse', text: read.error }
      : { kind: 'change', change: read, done: say.colorsUpdated }
  }

  const notify = /^notify(?:\s+(.*))?$/s.exec(args)
  if (notify) {
    const value = (notify[1] ?? '').trim().toLowerCase()

    return value === 'on' || value === 'off'
      ? {
          kind: 'change',
          change: { isNotifying: value === 'on' },
          done: `${say.notify}: ${value}`,
        }
      : { kind: 'tellNotify' }
  }

  const shown = /^(effects?|backdrop)(?:\s+(.*))?$/s.exec(args)
  if (shown) {
    const isBackdrop = shown[1] === 'backdrop'
    const kind = isBackdrop ? 'switchBackdrop' : 'switchEffect'
    const value = (shown[2] ?? '').trim().toLowerCase()
    if (value === '') return { kind }

    return value === 'on' || value === 'off'
      ? { kind, isOn: value === 'on' }
      : { kind: 'refuse', text: isBackdrop ? BACKDROP_USAGE : EFFECT_USAGE }
  }

  const written = /^sign\s+(.*)$/s.exec(args)
  if (written) {
    const sign = readSign(written[1])

    return sign
      ? { kind: 'change', change: { light: 'sign', sign }, done: say.lit.sign }
      : { kind: 'refuse', text: say.signLimits(SIGN_COLUMNS) }
  }

  const light = readLight(args)
  if (light) return { kind: 'change', change: { light }, done: say.lit[light] }

  const lines =
    args === 'off'
      ? EMPTY.lines
      : args === 'default'
        ? SUGGESTED
        : parseLines(args, say)

  return 'error' in lines
    ? { kind: 'refuse', text: lines.error }
    : { kind: 'change', change: { lines }, done: say.updated }
}
