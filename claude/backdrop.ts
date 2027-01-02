import type { EngineInterface, Timer } from 'claude-code'

import type { Layout, Light } from '../shared/layout'
import { BATTERY_BACKDROP } from './backdrops/battery'
import { CAMPFIRE_BACKDROP } from './backdrops/campfire'
import { CANDLE_BACKDROP } from './backdrops/candle'
import { CAT_BACKDROP } from './backdrops/cat'
import { COFFEE_BACKDROP } from './backdrops/coffee'
import { ECG_BACKDROP } from './backdrops/ecg'
import { FISH_BACKDROP } from './backdrops/fish'
import { HOURGLASS_BACKDROP } from './backdrops/hourglass'
import type { Backdrop } from './backdrops/kit'
import { KITT_BACKDROP } from './backdrops/kitt'
import { OWL_BACKDROP } from './backdrops/owl'
import { PENGUIN_BACKDROP } from './backdrops/penguin'
import { PUPPY_BACKDROP } from './backdrops/puppy'
import { ROCKET_BACKDROP } from './backdrops/rocket'
import { SCANNER_BACKDROP } from './backdrops/scanner'
import { SEBAE_BACKDROP } from './backdrops/sebae'
import { SHEEP_BACKDROP } from './backdrops/sheep'
import { SIGN_BACKDROP } from './backdrops/sign'
import { TRAIN_BACKDROP } from './backdrops/train'
import { VOLCANO_BACKDROP } from './backdrops/volcano'
import { WAVE_BACKDROP } from './backdrops/wave'
import { WEATHER_BACKDROP } from './backdrops/weather'

/** What stands behind the conversation for each light. */
export const BACKDROPS: Record<Light, Backdrop> = {
  scanner: SCANNER_BACKDROP,
  kitt: KITT_BACKDROP,
  fire: CAMPFIRE_BACKDROP,
  candle: CANDLE_BACKDROP,
  wave: WAVE_BACKDROP,
  rocket: ROCKET_BACKDROP,
  penguin: PENGUIN_BACKDROP,
  cat: CAT_BACKDROP,
  puppy: PUPPY_BACKDROP,
  owl: OWL_BACKDROP,
  coffee: COFFEE_BACKDROP,
  fish: FISH_BACKDROP,
  train: TRAIN_BACKDROP,
  sebae: SEBAE_BACKDROP,
  hourglass: HOURGLASS_BACKDROP,
  volcano: VOLCANO_BACKDROP,
  ecg: ECG_BACKDROP,
  battery: BATTERY_BACKDROP,
  weather: WEATHER_BACKDROP,
  sheep: SHEEP_BACKDROP,
  sign: SIGN_BACKDROP,
}

/** Where a scene without a time of its own is first seen, in seconds. */
const START = 2

/** The scene last drawn, and the same as it was last shown. */
let drawn: { key: string; source: string } | undefined
let timed: { key: string; source: string } | undefined
/** The light whose theme this session was last given, if one still stands. */
let shown: Light | undefined

// The scene moves by its own style, and nothing outside it can hold it still.
// So it is drawn anew when it starts or stops, from the second it had come to.
/** The second of the scene it stands at, or set off from. */
let from = START
/** When it set off, while it moves. */
let since: number | undefined
let isWorking = false
/** Brings the scene to rest a little after the work ended. */
let stopping: Timer | undefined

/** The first second from `time` on at which the light's scene may come to rest. */
export function restAfter(light: Light, time: number): number {
  const { rest } = BACKDROPS[light]
  if (!rest) return time
  const { lap, spans } = rest
  const began = Math.floor(time / lap) * lap
  // A span may reach into the next lap.
  const waits = [-lap, 0, lap].flatMap(by =>
    spans.map(([first, last]) => {
      const start = began + by + first
      if (time > began + by + last) return Infinity

      return Math.max(0, start - time)
    }),
  )

  return time + Math.min(...waits)
}

/** The scene from its second `time` on, moving or still. */
export function setTime(source: string, time: number, isMoving: boolean): string {
  const delay = (own: number) => `animation-delay:${Math.round((own - time) * 1000) / 1000}s`

  return source
    .replace(/animation-delay:(-?[\d.]+)s/g, (_, own: string) => delay(Number(own)))
    .replace(/animation:([^;}"]+)/g, (all, value: string) => {
      // The second time of the short form, where it has one, is a delay.
      const own = /\d\S*s .*?(-[\d.]+)s/.exec(value)?.[1]

      return `${all};${delay(Number(own ?? 0))}${isMoving ? '' : ';animation-play-state:paused'}`
    })
}

/** The scene of a light as an SVG, `words` on its sign, as it moves or rests now. */
export function drawBackdrop(light: Light, words: string[]): string {
  const key = light === 'sign' ? `${light}\n${words.join('\n')}` : light
  if (drawn?.key !== key) drawn = { key, source: BACKDROPS[light].draw(words) }
  // The same words as long as nothing changes, or the app would start it anew.
  const moment = `${key}\n${from} ${since}`
  if (timed?.key !== moment) {
    timed = { key: moment, source: setTime(drawn.source, from, since !== undefined) }
  }

  return timed.source
}

/** Lets the scene move while the session works, and come to rest after it. */
export async function moveBackdrop($: EngineInterface, isNowWorking: boolean) {
  if (isNowWorking === isWorking) return
  isWorking = isNowWorking
  const now = await $.clock.now()
  // The work went on, or ended, in the meantime.
  if (isNowWorking !== isWorking) return

  stopping?.cancel()
  stopping = undefined
  if (isWorking) {
    if (since !== undefined) return
    since = now
    $.ui.invalidate('ui.render')
  } else if (since !== undefined) {
    const time = from + (now - since) / 1000
    const rest = shown === undefined ? time : restAfter(shown, time)
    stopping = $.clock.after((rest - time) * 1000, () => {
      stopping = undefined
      from = rest
      since = undefined
      $.ui.invalidate('ui.render')
    })
  }
}

/** Another light's scene starts at its own time, and moves if there is work. */
async function startScene($: EngineInterface, light: Light) {
  stopping?.cancel()
  stopping = undefined
  from = BACKDROPS[light].rest?.start ?? START
  since = isWorking ? await $.clock.now() : undefined
}

/** Puts the light's scene behind the conversation, where an app shows it. */
export async function showBackdrop($: EngineInterface, light: Light) {
  if (light !== shown) {
    shown = light
    await startScene($, light)
  }
  await $.theme.set({
    backdrop: { scene: light, glass: { blur: 14, tint: BACKDROPS[light].tint, opacity: 0.6 } },
    // Every scene is a night, so the app's words are drawn for a dark ground.
    overrideColorScheme: 'dark',
  })
}

/**
 * Makes the theme follow the layout: another light's scene, or none. There is
 * one theme for all plugins, so it is cleared only if this one set it.
 */
export async function followLayout($: EngineInterface, { hasBackdrop, light }: Layout) {
  if (hasBackdrop !== false) {
    if (light !== shown) await showBackdrop($, light)
  } else if (shown !== undefined) {
    shown = undefined
    await $.theme.clear()
  }
}
