import type { EngineInterface } from 'claude-code'

import type { Layout, Light } from '../shared/layout'
import { CAMPFIRE_BACKDROP } from './backdrops/campfire'
import { CANDLE_BACKDROP } from './backdrops/candle'
import { CAT_BACKDROP } from './backdrops/cat'
import { COFFEE_BACKDROP } from './backdrops/coffee'
import { FISH_BACKDROP } from './backdrops/fish'
import type { Backdrop } from './backdrops/kit'
import { KITT_BACKDROP } from './backdrops/kitt'
import { OWL_BACKDROP } from './backdrops/owl'
import { PENGUIN_BACKDROP } from './backdrops/penguin'
import { PUPPY_BACKDROP } from './backdrops/puppy'
import { ROCKET_BACKDROP } from './backdrops/rocket'
import { SCANNER_BACKDROP } from './backdrops/scanner'
import { SIGN_BACKDROP } from './backdrops/sign'
import { TRAIN_BACKDROP } from './backdrops/train'
import { WAVE_BACKDROP } from './backdrops/wave'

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
  sign: SIGN_BACKDROP,
}

/** The scene last drawn. It moves by its own style, so it is drawn only once. */
let drawn: { key: string; source: string } | undefined
/** The light whose theme this session was last given, if one still stands. */
let shown: Light | undefined

/** The scene of a light as an SVG, `words` on its sign. */
export function drawBackdrop(light: Light, words: string[]): string {
  const key = light === 'sign' ? `${light}\n${words.join('\n')}` : light
  if (drawn?.key !== key) drawn = { key, source: BACKDROPS[light].draw(words) }

  return drawn.source
}

/** Puts the light's scene behind the conversation; why nothing shows it, if nothing does. */
export async function showBackdrop($: EngineInterface, light: Light): Promise<string | undefined> {
  shown = light
  const set = await $.theme.set({
    backdrop: { scene: light, glass: { blur: 14, tint: BACKDROPS[light].tint, opacity: 0.6 } },
    // Every scene is a night, so the app's words are drawn for a dark ground.
    overrideColorScheme: 'dark',
  })

  return set.isDrawn ? undefined : set.reason
}

/**
 * Makes the theme follow the layout: another light's scene, or none. There is
 * one theme for all plugins, so it is cleared only if this one set it.
 */
export async function followLayout($: EngineInterface, { hasBackdrop, light }: Layout) {
  if (hasBackdrop && light !== shown) {
    await showBackdrop($, light)
  } else if (!hasBackdrop && shown !== undefined) {
    shown = undefined
    await $.theme.clear()
  }
}
