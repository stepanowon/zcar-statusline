import type { EngineInterface, Timer } from 'claude-code'

import { type Burning, burn } from '../shared/scene'
import { createRate } from '../shared/rate'
import { glow, speedFor } from '../shared/scanner'

/** The engine redraws a status line ten times a second at most. */
const FRAME_MS = 100

const recent = createRate()
let timer: Timer | undefined
let lastTick: number | undefined
/** Used since the last tick. */
let pending = 0
let openSteps = 0
let isWorking = false
let rate = 0
let speed = 0
let distance = 0
let fire: Burning = { heat: 0, burnt: 0 }

async function tick($: EngineInterface) {
  const now = await $.clock.now()
  const elapsed = lastTick === undefined ? 0 : Math.max(0, now - lastTick)
  lastTick = now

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

  if (!isBusy && speed < 0.5 && fire.heat === 0) {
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

/** Each lamp's brightness, the fire's state, and the tokens a second or undefined while idle. */
export const readMeter = () => ({
  lit: glow(distance, speed),
  fire,
  rate: timer ? rate : undefined,
})
