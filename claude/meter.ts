import type { EngineInterface, Timer } from 'claude-code'

import { type Alarm, type Burning, burn } from '../shared/scene'
import { createRate } from '../shared/rate'
import { glow, speedFor } from '../shared/scanner'
import { type Signal, tintFor } from '../shared/tint'
import { type Warnings, doneLeft, isPulsing, isSignalMoving, stateAt } from './signal'

/** The engine redraws a status line ten times a second at most. */
const FRAME_MS = 100
/** How long a warning light is lit, and then dark. */
const BLINK_MS = 500

const recent = createRate()
let timer: Timer | undefined
let lastTick: number | undefined
/** The time of the last tick, kept after the timer stops. */
let lastNow = 0
/** Used since the last tick. */
let pending = 0
let openSteps = 0
let isWorking = false
let rate = 0
let speed = 0
let distance = 0
let fire: Burning = { heat: 0, burnt: 0, swept: 0 }

async function tick($: EngineInterface) {
  const now = await $.clock.now()
  const elapsed = lastTick === undefined ? 0 : Math.max(0, now - lastTick)
  lastTick = now
  lastNow = now

  if (pending !== 0) {
    recent.add(now, pending)
    pending = 0
  }
  const used = recent.read(now)
  rate = used ?? 0

  const isBusy = isWorking || openSteps > 0 || used !== undefined
  const target = isBusy ? speedFor(rate) : 0
  // Ease toward the target, so the scanner speeds up and coasts down.
  speed += (target - speed) * (1 - Math.exp(-elapsed / 300))
  distance += (speed * elapsed) / 1000
  fire = burn(fire, isBusy, rate, elapsed)

  // A signal that pulses or fades needs frames of its own.
  if (!isBusy && speed < 0.5 && fire.heat === 0 && !isSignalMoving(now)) {
    speed = 0
    timer?.cancel()
    timer = undefined
    lastTick = undefined
  }
  $.ui.invalidate('ui.render')
}

function run($: EngineInterface) {
  timer ??= $.clock.every(FRAME_MS, () => void tick($))
}

/** Adds tokens just used, or takes back what an estimate had too many. */
export function addTokens(tokens: number) {
  pending += tokens
}

export function beginStep($: EngineInterface) {
  openSteps++
  run($)
}

export function endStep() {
  openSteps--
}

export function setWorking($: EngineInterface, isNowWorking: boolean) {
  isWorking = isNowWorking
  if (isWorking) run($)
}

/** Draws frames again, for a signal that has just come. */
export function wake($: EngineInterface) {
  run($)
}

/** The time of the last frame, which runs a tenth of a second behind at most. */
export const lastFrameAt = () => lastNow

/** What the session is doing, in words. Tokens just used do not make it busy. */
export const readState = (warnings: Warnings) =>
  stateAt(lastNow, warnings, isWorking || openSteps > 0)

/**
 * Each lamp's brightness, the fire's state, the tokens a second or undefined
 * while idle, and the light's tint. The scanner holds still and lit to show a
 * signal it could not show by moving: a waiting prompt, the end of a turn, or
 * a full context or a low limit while nothing runs.
 */
export function readMeter(warnings: Warnings) {
  // Taken from the state in words, so that the color changes along with it.
  const state = readState(warnings)
  const signal: Signal | undefined =
    state === 'working' || state === 'idle' ? undefined : state
  const hold =
    signal === 'waiting'
      ? 0.85
      : signal === 'done'
        ? 0.85 * doneLeft(lastNow)
        : signal === 'context' || signal === 'limit'
          ? 0.3
          : 0

  return {
    lit: glow(distance, speed).map(level => Math.max(level, hold)),
    fire,
    rate: timer ? rate : undefined,
    tint: tintFor(signal, lastNow, isPulsing(lastNow)),
  }
}

/**
 * A scene's warning, if there is one. It blinks along with the frames of the
 * light, and stays lit at rest, where it is not worth drawing any for.
 */
export const readAlarm = (isAlarming: boolean): Alarm =>
  isAlarming
    ? { isOn: !timer || Math.floor(lastNow / BLINK_MS) % 2 === 0 }
    : undefined
