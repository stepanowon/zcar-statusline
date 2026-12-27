import { render, clean, style, widthOf } from '../agy/render'
import { type ColorPair, nextPair } from '../shared/colors'
import { type Facts, type ItemId, drawItem, plain } from '../shared/items'
import { LIGHTS, type Light, MAX_LINES, cycle, isItem, reorder } from '../shared/layout'
import type { Messages } from '../shared/messages'
import { SIGN_COLUMNS, type Sign, lettersOf, readSign } from '../shared/sign'

export type Settings = {
  lines: ItemId[][]
  colors: ColorPair | undefined
  light: Light
  sign?: Sign
}

/** The program whose status line is set. */
export type Host = {
  name: string
  /** The rows its status line has; the last holds the figures. */
  rows: number
  items: ItemId[]
  suggested: ItemId[][]
  /** Read before every change, as another window may have made one. */
  read: () => Settings & { error?: string }
  /** What went wrong, if anything did. */
  save: (change: Partial<Settings>) => string | undefined
}

type Stop = 'light' | 'sign' | 'colors' | 'suggested' | 'clear' | ItemId
export type State = {
  focus: Stop
  /** The sign's words as they are being typed. */
  typing?: string
  /** What went wrong with the last change. */
  problem?: string
}

const stopsOf = (host: Host, { light }: Settings): Stop[] => [
  'light',
  ...(light === 'sign' ? (['sign'] as const) : []),
  'colors',
  'suggested',
  'clear',
  ...host.items,
]

/** All the lines there can be, as an item moves through them. */
const fill = (lines: ItemId[][]) => Array.from({ length: MAX_LINES }, (_, at) => lines[at] ?? [])

/** The pair before this one, which is the one that this follows. */
function lastPair(pair: ColorPair | undefined): ColorPair | undefined {
  let before: ColorPair | undefined
  for (let next = nextPair(undefined); next && next.join() !== pair?.join(); next = nextPair(next)) {
    before = next
  }

  return before
}

/** What pressing a stop changes; `by` is -1 to step back. */
function press(host: Host, settings: Settings, stop: Stop, by: -1 | 1): Partial<Settings> {
  switch (stop) {
    case 'light':
      return { light: LIGHTS[(LIGHTS.indexOf(settings.light) + by + LIGHTS.length) % LIGHTS.length]! }
    case 'colors':
      return { colors: by === 1 ? nextPair(settings.colors) : lastPair(settings.colors) }
    case 'suggested':
      return { lines: fill(host.suggested) }
    case 'clear':
      return { lines: fill([]) }
    case 'sign':
      return {}
    default:
      return { lines: cycle(fill(settings.lines), stop) }
  }
}

/** The keys in what a terminal sent, which may be several at once. */
export function readKeys(data: string): string[] {
  const names: Record<string, string> = {
    A: 'up', B: 'down', C: 'right', D: 'left', Z: 'back',
    ' ': 'space', '\t': 'tab', '\r': 'enter', '\n': 'enter', '\x1b': 'escape', '\x03': 'quit',
    '\x7f': 'erase', '\b': 'erase',
  }

  return (data.match(/\x1b[[O][\d;]*[A-Za-z~]|[^]/gu) ?? []).map(key =>
    key.length > 1 && key[0] === '\x1b' ? (names[key.at(-1)!] ?? 'other') : (names[key] ?? key),
  )
}

/** Takes one key: the state after it, or undefined to close. Changes are saved at once. */
export function takeKey(host: Host, state: State, key: string, say: Messages): State | undefined {
  if (key === 'quit') return undefined
  const { focus, typing } = state
  const save = (change: Partial<Settings>): State => ({ focus, problem: host.save(change) })

  if (typing !== undefined) {
    if (key === 'escape') return { focus }
    if (key === 'erase') {
      return { focus, typing: lettersOf(typing).slice(0, -1).map(({ segment }) => segment).join('') }
    }
    if (key === 'enter') {
      const sign = readSign(typing)
      return sign ? save({ sign }) : { focus, typing, problem: say.signLimits(SIGN_COLUMNS) }
    }
    const letter = key === 'space' ? ' ' : key
    // The names of the other keys are longer than any one character.
    return [...letter].length === 1 && !/\p{Cc}/u.test(letter)
      ? { focus, typing: typing + letter }
      : { focus, typing }
  }

  if (key === 'escape' || key === 'q') return undefined
  const settings = host.read()
  const stops = stopsOf(host, settings)
  const at = Math.max(0, stops.indexOf(focus))
  const step = key === 'down' || key === 'tab' ? 1 : key === 'up' || key === 'back' ? -1 : 0
  if (step) return { focus: stops[(at + step + stops.length) % stops.length]! }

  const isPressed = key === 'space' || key === 'enter'
  if (focus === 'sign') {
    return isPressed ? { focus, typing: settings.sign?.join(' / ') ?? '' } : { focus }
  }
  if (isPressed) return save(press(host, settings, focus, 1))
  if (key !== 'left' && key !== 'right') return state
  const by = key === 'left' ? -1 : 1
  if (isItem(focus)) return save({ lines: reorder(fill(settings.lines), focus, by) })

  return focus === 'light' || focus === 'colors' ? save(press(host, settings, focus, by)) : state
}

/** Figures to show the items with, as no session is at hand. */
const sampleOf = (now: number): Facts => ({
  now,
  state: 'working',
  model: 'Model',
  effort: 'high',
  context: { tokens: 84_600, window: 1_000_000, percent: 14 },
  limits: [
    { kind: 'five_hour', percentUsed: 42, resetsAt: new Date(now + 5_430_000).toISOString() },
    { kind: 'seven_day', percentUsed: 30, resetsAt: new Date(now + 280_000_000).toISOString() },
  ],
  branch: 'main',
  diff: { added: 12, removed: 3 },
  cwd: '~/project',
  tokens: { input_tokens: 12_000, cache_read_input_tokens: 60_000, output_tokens: 3000 },
  startedAt: now - 5_000_000,
  version: '1.0.0',
})

/** Cut to the columns there are; only for text without color codes. */
function cut(text: string, columns: number): string {
  let used = 0
  let shown = ''
  for (const { segment, columns: width } of lettersOf(clean(text))) {
    used += width
    if (used > columns) break
    shown += segment
  }

  return shown
}

const orderOf = (say: Messages, rows: number) =>
  [
    `[ ] ${say.off}`,
    ...Array.from(
      { length: MAX_LINES },
      (_, at) => `[${at + 1}]${at === 0 ? ` ${say.line(1)}` : at === rows - 1 ? ' tok/s' : ''}`,
    ),
    say.off,
  ].join(' → ')

export type Screen = { columns: number; rows: number; pose: number; now: number; isColorless: boolean }

/** The whole screen, a row of text each. */
export function drawPane(host: Host, state: State, say: Messages, screen: Screen): string[] {
  const { columns, rows, pose, now, isColorless } = screen
  const settings = host.read()
  const facts = sampleOf(now)
  const stops = stopsOf(host, settings)
  const nameOf = (id: ItemId) => say.names[id].replace('Claude Code', host.name)
  const nameColumns = Math.max(...host.items.map(id => widthOf(nameOf(id))))

  const labelOf = (stop: Stop): string => {
    switch (stop) {
      case 'light':
        return `${say.light}: ◀ ${settings.light} ▶`
      case 'colors':
        return `${say.colors}: ◀ ${settings.colors?.join(' + ') ?? 'off'} ▶`
      case 'sign':
        return `sign: ${state.typing === undefined ? (settings.sign?.join(' / ') ?? '…') : `${state.typing}█`}`
      case 'suggested':
        return `[ ${say.suggested} ]`
      case 'clear':
        return `[ ${say.clear} ]`
      default: {
        const line = settings.lines.findIndex(one => one.includes(stop)) + 1
        const name = nameOf(stop)

        return `[${line || ' '}] ${name}${' '.repeat(nameColumns - widthOf(name))}  ${plain(drawItem(stop, facts))}`
      }
    }
  }

  const problem = state.problem ?? settings.error
  const dim = (text: string) => `\x1b[2m${cut(text, columns)}\x1b[0m`
  const top = [
    style(cut(`zcar · ${host.name}`, columns), undefined, undefined, true),
    dim(state.typing === undefined ? say.keys : `Enter: ✓ · Esc: ✗ · ${say.signLimits(SIGN_COLUMNS)}`),
    dim(orderOf(say, host.rows)),
    '',
    ...render(
      { facts, rate: 40, isAwake: true, pose, total: 149_300, costUsd: 0.42, columns, rows: host.rows },
      settings,
      isColorless,
    ),
    problem ? style(cut(problem, columns), isColorless ? undefined : '#f0443a') : '',
  ]

  // A low window shows the stops around the chosen one.
  const room = Math.max(1, rows - top.length)
  const at = Math.max(0, stops.indexOf(state.focus))
  const from = Math.min(Math.max(0, at - Math.floor(room / 2)), Math.max(0, stops.length - room))
  const list = stops.slice(from, from + room).map(stop => {
    const text = cut(`${stop === state.focus ? '›' : ' '} ${labelOf(stop)}`, columns)
    if (stop === state.focus) return `\x1b[7m${text}\x1b[0m`

    return isItem(stop) && !settings.lines.some(line => line.includes(stop)) ? dim(text) : text
  })

  return [...top, ...list].slice(0, rows)
}
