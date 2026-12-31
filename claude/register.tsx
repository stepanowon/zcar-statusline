import type { EngineInterface, Register, Timer } from 'claude-code'

import { drawFigures, drawLines, placeLines } from '../shared/display'
import { type Facts, type ItemId, drawState, contextUsed, isAlarming, limitLeft } from '../shared/items'
import {
  LIGHTS,
  type Layout,
  OWN_LINES,
  SCENES,
  reorder,
} from '../shared/layout'
import type { Messages } from '../shared/messages'
import {
  FIRE_ROWS,
  type Moment,
  type Scene,
  drawCells,
  drawDots,
  drawShades,
  timeOf,
} from '../shared/scene'
import { drawSign } from '../shared/sign'
import { estimateTokens, inputTokens, totalTokens } from '../shared/usage'
import { BACKDROPS, drawBackdrop, followLayout, moveBackdrop, showBackdrop } from './backdrop'
import { drawBand } from './band'
import { COMMAND_HINT, EFFECT_HINT, parseCommand, readLanguageCommand } from './command'
import { forgetEffort, namedEffort, rememberEffort } from './effort'
import {
  currentFacts,
  currentWarnings,
  gatherFacts,
  setEffort,
  setEffortless,
  setPreviewing,
} from './facts'
import {
  chooseLanguage,
  currentMessages,
  loadLanguage,
  nextLanguage,
} from './language'
import {
  addTokens,
  beginStep,
  endStep,
  lastFrameAt,
  readAlarm,
  readMeter,
  setWorking,
  wake,
} from './meter'
import { NOTIFY_USAGE, notifyDone } from './notify'
import {
  BEFORE_STAR,
  PANE_ROWS,
  type Stop,
  drawPane,
  isFocused,
  press,
  setFocused,
  takeKey,
} from './pane'
import { changeLayout, currentLayout } from './settings'
import { beginTool, endTool, setStatus } from './signal'
import { EFFECT_ROWS, HINT_ROWS, MIN_EFFECT_ROWS, type StageProps } from './stage'
import { addStar, currentStar, lookUpStar } from './star'
import { drawStatusLine } from './statusline'
import { addResponse, countSession, readTotals } from './totals'
import { currentVersion, lookUpLatest, newerVersion } from './version'

/** How often the items are read again while nothing happens. */
const POLL_MS = 10_000
const PANE = 'zcar-items'
/** This plugin's name, by which it knows its own backdrop from another's. */
const PLUGIN = 'zcar-statusline'
/** Shown until the person writes a sign: how to. */
const SAMPLE_SIGN = ['Your words here', '/zcar sign one / two']

let poll: Timer | undefined
let isColorless: boolean | undefined
/** Lines that found no room when the status line was last drawn. */
let hiddenLines = 0

// The engine follows `$` only into functions at the top of a file, so what
// the hooks share is kept here and in the modules beside this one.

/** Not awaited by the hooks, so it may not reject; nor may `refresh`. */
async function gather($: EngineInterface) {
  await gatherFacts($).catch(() => undefined)
}

async function refresh($: EngineInterface) {
  await countSession($).catch(() => undefined)
  $.ui.invalidate('ui.render')
  await gather($)
}

/** Changes the layout, and tells what went wrong if it could not. */
async function tryChange(
  $: EngineInterface,
  change: (now: Layout) => Layout,
): Promise<string | undefined> {
  const isRead = await changeLayout($, change).catch(() => undefined)
  if (isRead) {
    await followLayout($, await currentLayout($)).catch(() => undefined)

    return undefined
  }
  const say = await currentMessages($)

  return isRead === undefined ? say.unsaved : say.unread
}

/** Changes the layout as the store has it now, and answers with `done`. */
async function changeByCommand(
  $: EngineInterface,
  change: Partial<Layout>,
  done: string,
) {
  const wrong = await tryChange($, layout => ({ ...layout, ...change }))
  await gather($)

  return { text: wrong ?? done }
}

/** Changes the layout from the pane, which has no answer but a toast. */
async function changeInPane(
  $: EngineInterface,
  change: (now: Layout) => Layout,
) {
  const wrong = await tryChange($, change)
  if (wrong === undefined) return
  $.ui.toast(wrong)
  // Shows again what the store still has.
  await gather($)
}

/** Shows or hides the light's scene behind the conversation. */
async function switchBackdrop($: EngineInterface, asked: boolean | undefined) {
  const { hasBackdrop, light } = await currentLayout($)
  const wasOn = hasBackdrop !== false
  const isOn = asked ?? !wasOn
  const say = await currentMessages($)
  const answer = await changeByCommand($, { hasBackdrop: isOn }, `${say.backdrop}: ${isOn ? 'on' : 'off'}`)
  // Asked for again, it takes the place of a theme that another plugin set since.
  if (isOn && wasOn) await showBackdrop($, light).catch(() => undefined)

  return answer
}

/** Puts the command in the menu, or puts it there anew in another language. */
async function registerCommand($: EngineInterface) {
  await $.command.register({
    name: 'zcar',
    description: (await currentMessages($)).description,
    argumentHint: COMMAND_HINT,
    // Typed while a turn runs, it does not wait for the turn to end.
    immediate: true,
  })
}

/** Opens the settings pane, and looks up what it shows without waiting for it. */
async function openPane($: EngineInterface, say: Messages) {
  await $.ui.open({
    id: PANE,
    title: say.title,
    focus: true,
    closeOnEscape: true,
    rows: PANE_ROWS,
  })
  setPreviewing(true)
  void gather($)
  void lookUpStar($).catch(() => undefined)
  void lookUpLatest($).catch(() => undefined)

  return { text: say.opened }
}

/**
 * Presses one of the pane's buttons. A key does not await it, so it may not
 * reject.
 */
async function choose($: EngineInterface, stop: Stop) {
  if (stop === 'star') {
    await addStar($)
    // Its button is gone, and the keyboard would go with it.
    if (isFocused('star')) {
      setFocused(BEFORE_STAR)
      await $.ui
        .focus({ requestId: PANE, key: BEFORE_STAR })
        .catch(() => undefined)
    }

    return
  }
  if (stop === 'language') {
    try {
      await nextLanguage($)
    } catch {
      // Goes back to the language that is still saved.
      $.ui.toast((await loadLanguage($)).unsaved)
    }
    // The command's description is in the language too.
    await registerCommand($).catch(() => undefined)

    return
  }
  await changeInPane($, layout => press(layout, stop))
  await gather($)
}

/** Moves an item within its line, if it is on one and has a place to go. */
async function moveItem($: EngineInterface, id: ItemId, by: -1 | 1) {
  await changeInPane($, layout => {
    const lines = reorder(layout.lines, id, by)

    return lines === layout.lines ? layout : { ...layout, lines }
  })
}

/** By convention, any value but an empty one turns color off. */
async function readColorless($: EngineInterface) {
  return (isColorless ??= Boolean(await $.env.get('NO_COLOR')))
}

/** The chosen lines that fit into `rows`, and how many do not. */
function fitLines(lines: ItemId[][], facts: Facts, rows: number) {
  const drawn = drawLines(lines, facts)
  const shown = drawn.slice(0, Math.max(0, rows))

  return { shown, hidden: drawn.length - shown.length }
}

/**
 * The chosen lines beside a fire, whose last row is the figures'. Each line
 * stands in the row it was chosen for, unless `taken` rows leave too few.
 */
function fitBeside(lines: ItemId[][], facts: Facts, rows: number, taken: number) {
  const room = rows - taken - 1
  if (taken === 0 && room >= lines.length) {
    return { shown: placeLines(lines, facts), hidden: 0 }
  }
  const { shown, hidden } = fitLines(lines, facts, room)
  const spare = Math.min(FIRE_ROWS, rows) - 1 - taken - shown.length

  return {
    shown: [...shown, ...Array.from({ length: Math.max(0, spare) }, () => [])],
    hidden,
  }
}

/**
 * The light, the figures and the chosen lines as they stand now, in `rows`
 * of which `taken` hold the person's own status line. A scene, drawn by `draw`,
 * or the sign takes the place of the scanner, the lines beside it.
 */
function drawLight<T>(
  { light, lines, sign = SAMPLE_SIGN }: Layout,
  /** The items' colors, which the sign has too, if any are shown. */
  colors: Layout['colors'],
  rows: number,
  taken: number,
  draw: (scene: Scene, rows: number, moment: Moment) => T,
) {
  const scene = SCENES[light]
  const facts = currentFacts()
  const { lit, fire, rate, tint } = readMeter(currentWarnings())
  const { usage, costUsd } = readTotals()
  const height = Math.min(FIRE_ROWS, rows)
  const own = lines.slice(0, OWN_LINES)
  const fitted = light !== 'scanner'
    ? fitBeside(own, facts, rows, taken)
    : fitLines(own, facts, rows - taken - 1)
  // Without a row of their own the figures stand beside the person's status line.
  const after = placeLines(lines.slice(OWN_LINES), facts).flat()
  const hasRow = rows > taken
  hiddenLines = fitted.hidden + (after.length > 0 && !hasRow ? 1 : 0)

  return {
    lit,
    tint,
    state: drawState(facts),
    figures: drawFigures(rate, totalTokens(usage), costUsd),
    after: hasRow ? after : [],
    fire: scene
      ? draw(scene, height, {
          time: timeOf(scene, fire),
          heat: fire.heat,
          tint,
          alarm: readAlarm(isAlarming(facts)),
          left: limitLeft(facts),
          used: contextUsed(facts),
          paper: fire.paper,
        })
      : undefined,
    sign:
      light === 'sign'
        ? drawSign(sign, colors, fire.burnt, fire.heat, height)
        : undefined,
    lines: fitted.shown,
  }
}

/** What the light's figure is drawn from now, or undefined while it is off. */
async function readStage($: EngineInterface): Promise<StageProps | undefined> {
  const { hasEffect, light, sign = SAMPLE_SIGN } = await currentLayout($)
  if (hasEffect === false) return undefined

  return { light, words: sign.join('  '), isColorless: await readColorless($) }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const result = await next(e)
    void refresh($)
    void lookUpLatest($).catch(() => undefined)
    // Resets count down and files change while no turn runs.
    poll ??= $.clock.every(POLL_MS, () => {
      void gather($)
      // Drawing the pane again, if it is still open, sets this anew.
      setPreviewing(false)
    })
    await registerCommand($)
    // After the other plugins', as the last theme set is the one that stands.
    await followLayout($, await currentLayout($)).catch(() => undefined)

    return result
  })

  // A prompt that waits on the person, a turn that ends: the light shows them.
  on('session.state', async ($, e, next) => {
    const took = setStatus(e.status, await $.clock.now())
    if (took !== undefined) void notifyDone($, took).catch(() => undefined)
    wake($)

    return next(e)
  })

  // Every tool call, the subagents' too, colors the light while it runs.
  on('tool.call', async ($, e, next) => {
    beginTool()
    wake($)
    try {
      return await next(e)
    } finally {
      endTool(lastFrameAt())
    }
  })

  // After each turn, once its cost is settled.
  on('session.measure', async ($, e, next) => {
    void refresh($)

    return next(e)
  })

  // Every model request, the subagents' too.
  on('turn.step', async function* ($, e, next) {
    let estimated = 0
    const count = (text: string) => {
      const tokens = estimateTokens(text)
      estimated += tokens
      addTokens(tokens)
    }

    if (e.agentId === undefined && e.effort === undefined) {
      setEffortless(e.model)
    } else if (e.agentId === undefined) {
      const effort = String(e.effort)
      setEffort(effort)
      void rememberEffort($, e.model, effort).catch(() => undefined)
    }
    beginStep($)
    void refresh($)

    try {
      for await (const chunk of next(e)) {
        if (chunk.kind === 'text' || chunk.kind === 'thinking') {
          count(chunk.text)
        } else if (chunk.kind === 'input') {
          count(chunk.json)
        } else if (chunk.kind === 'stop' && chunk.usage) {
          // Cache reads are left out: the whole conversation is read again on
          // each request, which would hold the scanner at full speed.
          const { output_tokens } = chunk.usage
          addTokens(inputTokens(chunk.usage) + (output_tokens - estimated))
          estimated = output_tokens
          addResponse(chunk.usage)
        }
        yield chunk
      }
    } finally {
      endStep()
      void refresh($)
    }
  })

  on('ui.render', { component: 'StatusLine' }, async ($, e, next) => {
    setWorking($, e.props.isWorking)

    const { text, maxRows } = e.props
    const layout = await currentLayout($)
    const { isOwnHidden, colors } = layout
    const rows =
      text && !isOwnHidden ? text.trimEnd().split('\n').length : 0

    // Every mod shares this site, so what is beneath is always asked for, only
    // without the person's own text if that is hidden.
    const beneath = await next(
      isOwnHidden ? { ...e, props: { ...e.props, text: null } } : e,
    )

    // No room without cutting the person's own status line.
    if (maxRows < 1 || rows > maxRows) return beneath

    const isColorless = await readColorless($)

    return drawStatusLine($.ui.resolve(e), {
      ...drawLight(
        layout,
        isColorless ? undefined : colors,
        maxRows,
        rows,
        isColorless ? drawShades : drawCells,
      ),
      isColorless,
      colors,
      own: beneath,
      isStacked: rows < maxRows,
    })
  })

  // The desktop app and VS Code raise no StatusLine, so it goes above the prompt.
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    void moveBackdrop($, e.props.isWorking).catch(() => undefined)
    if (e.surface === 'terminal') {
      const rows = Math.min(EFFECT_ROWS, e.props.maxRows)
      const isShown = !e.props.hasSurvey && rows >= MIN_EFFECT_ROWS
      const stage = isShown ? await readStage($) : undefined
      const beneath = await next(e)
      if (!stage) return beneath
      const { Box, Client, Text } = $.ui.resolve(e)

      return (
        <Box flexDirection="column">
          <Client
            key="effect"
            module="./stage-view.tsx"
            props={stage}
            width={e.props.bodyColumns}
            height={rows - HINT_ROWS}
          />
          <Box width={e.props.bodyColumns} justifyContent="flex-end">
            <Text dimColor wrap="truncate-end">
              {EFFECT_HINT}
            </Text>
          </Box>
          {beneath}
        </Box>
      )
    }
    if (e.surface !== 'desktop' && e.surface !== 'vscode') return next(e)

    setWorking($, e.props.isWorking)
    if (e.props.hasSurvey || e.props.maxRows < 1) return next(e)

    const layout = await currentLayout($)
    const { colors } = layout

    return drawBand($.ui.resolve(e), {
      ...drawLight(layout, colors, e.props.maxRows, 0, drawDots),
      surface: e.surface,
      colors,
    })
  })

  // The desktop and mobile apps alone have a backdrop, and it may be another's.
  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') return next(e)
    const light = LIGHTS.find(name => name === e.props.scene)
    if (e.props.plugin !== PLUGIN || light === undefined) return next(e)
    const { Svg } = $.ui.resolve(e)
    const { sign = SAMPLE_SIGN } = await currentLayout($)

    return <Svg source={drawBackdrop(light, sign)} alt={BACKDROPS[light].alt} />
  })

  on('command.run', { command: 'effort' }, async ($, e, next) => {
    const result = await next(e)
    const level = namedEffort(e.args, result.text)
    if (level === 'auto') {
      setEffort(undefined)
      await forgetEffort($).catch(() => undefined)
    } else if (level) {
      setEffort(level)
    }
    void gather($)

    return result
  })

  on('command.run', { command: 'zcar' }, async ($, e) => {
    const typed = readLanguageCommand(e.args)
    if (typed !== undefined) {
      const text = await chooseLanguage($, typed).catch(
        // Goes back to the language that is still saved.
        async () => (await loadLanguage($)).unsaved,
      )
      await registerCommand($).catch(() => undefined)

      return { text }
    }

    const say = await loadLanguage($)
    const command = parseCommand(e.args, say)
    switch (command.kind) {
      case 'open':
        return openPane($, say)
      case 'tellNotify': {
        const { isNotifying } = await currentLayout($)

        return { text: `${say.notify}: ${isNotifying ? 'on' : 'off'}\n${NOTIFY_USAGE}` }
      }
      case 'switchEffect': {
        const { hasEffect } = await currentLayout($)
        const isOn = command.isOn ?? hasEffect === false

        return changeByCommand($, { hasEffect: isOn }, `${say.effect}: ${isOn ? 'on' : 'off'}`)
      }
      case 'switchBackdrop':
        return switchBackdrop($, command.isOn)
      case 'change':
        return changeByCommand($, command.change, command.done)
      case 'refuse':
        return { text: command.text }
    }
  })

  on('ui.focus', { requestId: PANE }, async (_, e, next) => {
    const moved = await next(e)
    if (moved.deny === undefined) setFocused(e.element)

    return moved
  })

  // Space chooses and only Escape leaves: a key the pane has no use for would
  // otherwise go to the prompt and take the keyboard with it. Nothing here is
  // awaited, as a key not answered within 50 ms goes on.
  on('ui.key', { component: 'Pane', requestId: PANE }, ($, e, next) => {
    if (e.ctrl || e.meta || e.key === 'escape') return next(e)

    const taken = takeKey(e, currentStar())
    if (taken && 'move' in taken) {
      void $.ui
        .focus({ requestId: PANE, key: taken.move })
        .catch(() => undefined)
    } else if (taken && 'reorder' in taken) {
      void moveItem($, taken.reorder, taken.by)
    } else if (taken) {
      void choose($, taken.press)
    }

    return {}
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    setPreviewing(true)

    return drawPane($.ui.resolve(e), {
      say: await currentMessages($),
      layout: await currentLayout($),
      facts: currentFacts(),
      isColorless: await readColorless($),
      hiddenLines,
      star: currentStar(),
      version: currentVersion(),
      newer: newerVersion(),
      onPress: stop => choose($, stop),
    })
  })
}
