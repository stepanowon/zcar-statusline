import type { Light } from '../shared/layout'
import { BATTERY_PLAY } from './plays/battery'
import { CAMPFIRE_PLAY } from './plays/campfire'
import { CANDLE_PLAY } from './plays/candle'
import { CAT_PLAY } from './plays/cat'
import { COFFEE_PLAY } from './plays/coffee'
import { ECG_PLAY } from './plays/ecg'
import { FISH_PLAY } from './plays/fish'
import { HOURGLASS_PLAY } from './plays/hourglass'
import { Dots, type Play, type Run } from './plays/kit'
import { KITT_PLAY } from './plays/kitt'
import { OWL_PLAY } from './plays/owl'
import { PENGUIN_PLAY } from './plays/penguin'
import { PUPPY_PLAY } from './plays/puppy'
import { ROCKET_PLAY } from './plays/rocket'
import { SCANNER_PLAY } from './plays/scanner'
import { SEBAE_PLAY } from './plays/sebae'
import { SHEEP_PLAY } from './plays/sheep'
import { TRAIN_PLAY } from './plays/train'
import { VOLCANO_PLAY } from './plays/volcano'
import { WAVE_PLAY } from './plays/wave'
import { WEATHER_PLAY } from './plays/weather'

/** All but the sign, whose words are letters. */
type Figure = Exclude<Light, 'sign'>

/** How each light plays above the prompt. */
const PLAYS: Record<Figure, Play> = {
  scanner: SCANNER_PLAY,
  kitt: KITT_PLAY,
  fire: CAMPFIRE_PLAY,
  candle: CANDLE_PLAY,
  wave: WAVE_PLAY,
  rocket: ROCKET_PLAY,
  penguin: PENGUIN_PLAY,
  cat: CAT_PLAY,
  puppy: PUPPY_PLAY,
  owl: OWL_PLAY,
  coffee: COFFEE_PLAY,
  fish: FISH_PLAY,
  train: TRAIN_PLAY,
  sebae: SEBAE_PLAY,
  hourglass: HOURGLASS_PLAY,
  volcano: VOLCANO_PLAY,
  ecg: ECG_PLAY,
  battery: BATTERY_PLAY,
  weather: WEATHER_PLAY,
  sheep: SHEEP_PLAY,
}

/** The light at play in dots, as it is drawn in the status line. */
export function drawDotStage(light: Figure, isColorless: boolean, time: number, columns: number, rows: number): Run[][] {
  const { draw, holes } = PLAYS[light]
  const stage = new Dots(columns, rows, isColorless ? new Set(holes.filter(rgb => rgb !== undefined)) : undefined)
  draw(stage, time)

  return stage.runs()
}
