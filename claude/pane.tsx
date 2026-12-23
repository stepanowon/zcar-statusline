import type { Elements } from 'claude-code'

import { nextPair, paint } from '../shared/colors'
import {
  type Facts,
  ITEM_IDS,
  type ItemId,
  drawItem,
  plain,
} from '../shared/items'
import {
  EMPTY,
  LIGHTS,
  type Layout,
  MAX_LINES,
  OWN_LINES,
  SUGGESTED,
  cycle,
  isItem,
} from '../shared/layout'
import { type Messages, columnsOf } from '../shared/messages'
import { languageName } from './language'
import { REPOSITORY_URL, type Star } from './star'

/** The buttons above the items, in order, each with what it reads. */
const BUTTONS = [
  { id: 'suggested', label: (_, say) => say.suggested },
  { id: 'clear', label: (_, say) => say.clear },
  {
    id: 'own',
    label: (layout, say) => (layout.isOwnHidden ? say.showOwn : say.hideOwn),
  },
  {
    id: 'colors',
    label: (layout, say) =>
      `${say.colors}: ${layout.colors?.join(' + ') ?? 'off'}`,
  },
  { id: 'light', label: (layout, say) => `${say.light}: ${layout.light}` },
  {
    id: 'notify',
    label: (layout, say) => `${say.notify}: ${layout.isNotifying ? 'on' : 'off'}`,
  },
  { id: 'language', label: (_, say) => say.language(languageName()) },
] as const satisfies readonly {
  id: string
  label: (layout: Layout, say: Messages) => string
}[]

/** The pane's buttons from top to bottom, the order the arrows walk. */
const STOPS = [...BUTTONS.map(({ id }) => id), 'star', ...ITEM_IDS] as const
export type Stop = (typeof STOPS)[number]

/** Where the keyboard goes when the star's button is gone. */
export const BEFORE_STAR = BUTTONS[BUTTONS.length - 1]!.id

/** The pane's rows: its stops, two of help, two of warnings and one to spare. */
export const PANE_ROWS = STOPS.length + 5

/** `[ ] off → [1] 1st line → [2] → … → off`, the way Space moves an item. */
const orderOf = (say: Messages) =>
  [
    `[ ] ${say.off}`,
    ...Array.from(
      { length: MAX_LINES },
      // The first tells what the numbers are, the last that it is the tokens' row.
      (_, at) =>
        `[${at + 1}]${at === 0 ? ` ${say.line(1)}` : at === OWN_LINES ? ' tok/s' : ''}`,
    ),
    say.off,
  ].join(' → ')

/** The layout once one of the pane's buttons that change it is pressed. */
export function press(
  layout: Layout,
  stop: Exclude<Stop, 'star' | 'language'>,
): Layout {
  switch (stop) {
    case 'suggested':
      return { ...layout, lines: SUGGESTED }
    case 'clear':
      return { ...layout, lines: EMPTY.lines }
    case 'own':
      return { ...layout, isOwnHidden: !layout.isOwnHidden }
    case 'notify':
      return { ...layout, isNotifying: !layout.isNotifying }
    case 'light':
      return {
        ...layout,
        light: LIGHTS[(LIGHTS.indexOf(layout.light) + 1) % LIGHTS.length]!,
      }
    case 'colors':
      return { ...layout, colors: nextPair(layout.colors) }
    default:
      return { ...layout, lines: cycle(layout.lines, stop) }
  }
}

type Key = { key: string; shift?: boolean }

/** How far a key moves along the stops; 0 for one that does not. */
function stepOf({ key, shift }: Key): number {
  if (key === 'up' || key === 'left' || (key === 'tab' && shift)) return -1

  return key === 'down' || key === 'right' || key === 'tab' ? 1 : 0
}

/** The button that Space presses. */
let focused: string | undefined

export function setFocused(element: string | undefined) {
  focused = element
}

export const isFocused = (stop: Stop) => focused === stop

/**
 * The button a key moves to, the one it presses, or the item it reorders, if
 * any. Left and right walk the buttons, which stand side by side, but move an
 * item within its line. The star is passed over while there is no button for it.
 */
export function takeKey(
  e: Key,
  star: Star,
): { move: Stop } | { press: Stop } | { reorder: ItemId; by: -1 | 1 } | undefined {
  const at = STOPS.findIndex(stop => stop === focused)
  const step = stepOf(e)
  const stop = STOPS[at]

  if (isItem(stop) && (e.key === 'left' || e.key === 'right')) {
    return { reorder: stop, by: e.key === 'left' ? -1 : 1 }
  }

  if (step !== 0) {
    let to = at < 0 ? 0 : (at + step + STOPS.length) % STOPS.length
    if (STOPS[to] === 'star' && star !== 'unstarred') to += step
    const move = STOPS[to]!
    // Set at once, so that a quick second key moves on from here.
    focused = move

    return { move }
  }
  if ((e.key === 'space' || e.key === ' ') && at >= 0) {
    return { press: STOPS[at]! }
  }

  return undefined
}

export type Pane = {
  /** The words, in the person's language. */
  say: Messages
  layout: Layout
  facts: Facts
  isColorless: boolean
  /** Lines that found no room when the status line was last drawn. */
  hiddenLines: number
  star: Star
  /** zcar-statusline's version, once read from its manifest. */
  version: string | undefined
  /** A released version newer than this one, if GitHub told of one. */
  newer: string | undefined
  onPress: (stop: Stop) => Promise<void>
}

/** The settings pane. */
export function drawPane(
  {
    Box,
    Button,
    Link,
    Text,
  }: Pick<Elements['terminal'], 'Box' | 'Button' | 'Link' | 'Text'>,
  {
    say,
    layout,
    facts,
    isColorless,
    hiddenLines,
    star,
    version,
    newer,
    onPress,
  }: Pane,
) {
  const nameColumns = Math.max(
    ...ITEM_IDS.map(id => columnsOf(say.names[id])),
  )
  const item = (id: ItemId) => {
    const line = layout.lines.findIndex(one => one.includes(id)) + 1
    const name = say.names[id]
    const gap = ' '.repeat(nameColumns - columnsOf(name))

    return (
      <Box gap={1}>
        <Button
          key={id}
          plain
          autoFocus={id === ITEM_IDS[0] ? true : undefined}
          onPress={() => onPress(id)}
        >
          {`[${line || ' '}] ${name}${gap}`}
        </Button>
        <Text dimColor={line === 0} wrap="truncate-end">
          {plain(drawItem(id, facts))}
        </Text>
      </Box>
    )
  }

  const samples = layout.colors && !isColorless && (
    <Text>
      {[0, 1].map(i => {
        const sample = paint(layout.colors, 0, i)

        return (
          <Text bold color={sample?.text} backgroundColor={sample?.back}>
            {' Aa '}
          </Text>
        )
      })}
    </Text>
  )

  return (
    <Box flexDirection="column">
      <Text dimColor>
        {`${say.keys}${version ? ` · zcar-statusline v${version}` : ''}`}
      </Text>
      <Text dimColor>{orderOf(say)}</Text>
      {newer && (
        <Text color="warning" wrap="truncate-end">
          {say.newer(newer)}
        </Text>
      )}
      {/* Above the items: a low pane cuts the list, not the buttons. */}
      {hiddenLines > 0 && (
        <Text color="warning">
          {say.noRoom(hiddenLines)}
        </Text>
      )}
      <Box gap={1} flexWrap="wrap">
        {BUTTONS.flatMap(({ id, label }) => [
          <Button key={id} onPress={() => onPress(id)}>
            {label(layout, say)}
          </Button>,
          // The chosen colors, shown beside their button.
          ...(id === 'colors' ? [samples] : []),
        ])}
      </Box>
      {star === 'unstarred' ? (
        <Box gap={1}>
          <Text dimColor>{say.likeIt}</Text>
          <Button key="star" onPress={() => onPress('star')}>
            {`★ ${say.star}`}
          </Button>
        </Box>
      ) : star === 'starred' ? (
        <Text color="warning">{`★ ${say.starred}`}</Text>
      ) : (
        <Text>
          <Text color="warning">★ </Text>
          <Text dimColor>
            {`${star === 'failed' ? say.starFailed : say.likeIt} `}
          </Text>
          <Link href={REPOSITORY_URL}>{say.starLink}</Link>
        </Text>
      )}
      {ITEM_IDS.map(item)}
    </Box>
  )
}
