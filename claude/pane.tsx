import type { Elements } from 'claude-code'

import { nextPair, paint } from '../shared/colors'
import {
  type Facts,
  ITEMS,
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
  SUGGESTED,
  cycle,
} from '../shared/layout'
import { REPOSITORY_URL, type Star } from './star'

/** The buttons above the items, in order, each with what it reads. */
const BUTTONS = [
  { id: 'suggested', label: () => 'Suggested' },
  { id: 'clear', label: () => 'Clear' },
  {
    id: 'own',
    label: layout =>
      layout.isOwnHidden ? 'Show own status line' : 'Hide own status line',
  },
  {
    id: 'colors',
    label: layout => `Colors: ${layout.colors?.join(' + ') ?? 'off'}`,
  },
  { id: 'light', label: layout => `Light: ${layout.light}` },
] as const satisfies readonly { id: string; label: (layout: Layout) => string }[]

/** The pane's buttons from top to bottom, the order the arrows walk. */
const STOPS = [...BUTTONS.map(({ id }) => id), 'star', ...ITEM_IDS] as const
export type Stop = (typeof STOPS)[number]

/** Where the keyboard goes when the star's button is gone. */
export const BEFORE_STAR = BUTTONS[BUTTONS.length - 1]!.id

/** The pane's rows: its stops, two of help, two of warnings and one to spare. */
export const PANE_ROWS = STOPS.length + 5

/** `[ ] off → [1] 1st line → … → off`, the way Space moves an item. */
const ORDER = [
  '[ ] off',
  ...Array.from(
    { length: MAX_LINES },
    (_, at) => `[${at + 1}] ${at + 1}${['st', 'nd', 'rd'][at] ?? 'th'} line`,
  ),
  'off',
].join(' → ')

/** The layout once one of the pane's buttons is pressed. */
export function press(layout: Layout, stop: Exclude<Stop, 'star'>): Layout {
  switch (stop) {
    case 'suggested':
      return { ...layout, lines: SUGGESTED }
    case 'clear':
      return { ...layout, lines: EMPTY.lines }
    case 'own':
      return { ...layout, isOwnHidden: !layout.isOwnHidden }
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
 * The button a key moves to, or the one it presses, if either. The star is
 * passed over while there is no button for it.
 */
export function takeKey(
  e: Key,
  star: Star,
): { move: Stop } | { press: Stop } | undefined {
  const at = STOPS.findIndex(stop => stop === focused)
  const step = stepOf(e)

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
  { layout, facts, isColorless, hiddenLines, star, version, newer, onPress }: Pane,
) {
  const item = (id: ItemId) => {
    const line = layout.lines.findIndex(one => one.includes(id)) + 1

    return (
      <Box gap={1}>
        <Button
          key={id}
          plain
          autoFocus={id === ITEM_IDS[0] ? true : undefined}
          onPress={() => onPress(id)}
        >
          {`[${line || ' '}] ${ITEMS[id].name.padEnd(24)}`}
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
        {`Space: change line · Up/Down: move · Esc: close${version ? ` · zcar-statusline v${version}` : ''}`}
      </Text>
      <Text dimColor>{ORDER}</Text>
      {newer && (
        <Text color="warning" wrap="truncate-end">
          {`v${newer} is out: /plugin → Marketplaces → zcar-statusline → Update marketplace, then /reload-plugins`}
        </Text>
      )}
      {/* Above the items: a low pane cuts the list, not the buttons. */}
      {hiddenLines > 0 && (
        <Text color="warning">
          {`No room for ${hiddenLines} line(s): hide your own status line or use fewer lines.`}
        </Text>
      )}
      <Box gap={1} flexWrap="wrap">
        {BUTTONS.flatMap(({ id, label }) => [
          <Button key={id} onPress={() => onPress(id)}>
            {label(layout)}
          </Button>,
          // The chosen colors, shown beside their button.
          ...(id === 'colors' ? [samples] : []),
        ])}
      </Box>
      {star === 'unstarred' ? (
        <Box gap={1}>
          <Text dimColor>Like it?</Text>
          <Button key="star" onPress={() => onPress('star')}>
            ★ Star on GitHub
          </Button>
        </Box>
      ) : star === 'starred' ? (
        <Text color="warning">★ Starred, thank you!</Text>
      ) : (
        <Text>
          <Text color="warning">★ </Text>
          <Text dimColor>
            {star === 'failed' ? 'That did not work. ' : 'Like it? '}
          </Text>
          <Link href={REPOSITORY_URL}>Star zcar-statusline on GitHub</Link>
        </Text>
      )}
      {ITEM_IDS.map(item)}
    </Box>
  )
}
