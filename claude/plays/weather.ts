import { type Rgb, mix } from '../../shared/rgb'
import { clamp, hash } from '../../shared/scene'
import { PAINTS as SKY } from '../../shared/weather'
import { turnOf } from '../ride'
import { type Draw, type Play, twinkle } from './kit'

/** The seconds from one fine day to the next, and when in them each thing begins or ends. */
const LAP = 18
const CLOUDS_COME = 2
const CLOUDS_HERE = 5
const STORM = 7.5
const STORM_OVER = 11.5
const CLOUDS_GO = 11.5
const CLOUDS_GONE = 14
const BOW = 12.5
const BOW_GOES = 15.3
/** The seconds that the rainbow takes to be drawn, and to go. */
const BOW_SECONDS = 1.4

const SUN = [' SSS ', 'SSSSS', 'SSSSS', 'SSSSS', ' SSS ']
/** Its rays, in turn, by the dots from its middle. */
const RAYS = [
  [[0, 4], [4, 0], [0, -4], [-4, 0], [0, 5], [5, 0], [-5, 0], [0, -5]],
  [[3, 3], [3, -3], [-3, -3], [-3, 3], [4, 4], [4, -4], [-4, -4], [-4, 4]],
] as const

const CLOUDS = [
  ['     CCCC      ', '  CCCCCCCCC    ', ' CCCCCCCCCCCCC ', 'CCCCCCCCCCCCCCC', ' DDDDDDDDDDDDD '],
  ['      CCC    ', '   CCCCCCCC  ', ' CCCCCCCCCCC ', 'CCCCCCCCCCCCC', ' DDDDDDDDDDD '],
]
/** The columns from one cloud to the next. */
const CLOUD_PITCH = 13

/** The colors of the rainbow, from its outside. */
const BOWS: readonly Rgb[] = [[0xf0, 0x50, 0x50], [0xff, 0xa8, 0x40], [0xff, 0xe0, 0x58], [0x58, 0xc8, 0x68], [0x50, 0x98, 0xf0]]

/** Drops a second fall so many dots. */
const FALL = 16
/** Strikes a second, and the share of the time to the next that each is seen. */
const STRIKES = 1.2
const STRIKE_SHARE = 0.45

/** How far something has come between two moments, slowly at its end. */
const comeBy = (now: number, from: number, to: number) => 1 - (1 - clamp((now - from) / (to - from))) ** 2

/** A fine day clouds over: it rains, there is a storm, and a rainbow stands where it was. */
const pass: Draw = (stage, time) => {
  const { columns, height } = stage
  const now = time % LAP
  const isStorm = now >= STORM && now < STORM_OVER
  const middle = Math.floor(columns / 2)

  stage.line(0, column => (hash(column, 21) > 0.3 ? SKY.G : GRASS))

  // The rainbow is drawn from its left foot to its right one, and goes the same way.
  const half = Math.floor(Math.min(columns * 0.42, 34))
  const [drawn, gone] = [comeBy(now, BOW, BOW + BOW_SECONDS), clamp((now - BOW_GOES) / BOW_SECONDS)]
  if (now > BOW) {
    for (let x = -half; x <= half; x++) {
      const along = (x + half) / (2 * half)
      if (along > drawn || along < gone) continue
      for (let up = 1; up < height; up++) {
        // How far inside its outer edge this is, in dots at its top.
        const inside = (1 - Math.hypot(x / half, up / (height - 0.5))) * height
        if (inside >= 0) stage.put(middle + x, up, BOWS[Math.floor(inside)])
      }
    }
  }

  // The sun, before the storm and after it, below the rainbow.
  if (now < STORM || now > CLOUDS_GO) {
    const center = Math.max(6, height - 6)
    const isAfter = now > CLOUDS_GO
    const bowGone = BOW_GOES + BOW_SECONDS
    const isUnderBow = now > BOW && now < bowGone
    // It climbs again once there is room above it.
    const up = isAfter ? Math.round(4 + (center - 4) * comeBy(now, bowGone, LAP)) : center
    stage.sprite(SUN, middle - 2, up - 2, SKY)
    if (!isUnderBow) for (const [over, high] of RAYS[turnOf(time * 2, 2)]!) if (up + high > 0) stage.put(middle + over, up + high, SKY.R)
  }

  const come = comeBy(now, CLOUDS_COME, CLOUDS_HERE)
  const go = clamp((now - CLOUDS_GO) / (CLOUDS_GONE - CLOUDS_GO)) ** 2
  // They come in from the left and leave to the right.
  const shift = Math.floor((come - 1 + go) * (columns + CLOUD_PITCH * 2) + Math.sin(time * 0.5) * 2)
  const count = Math.ceil(columns / CLOUD_PITCH) + 1
  const over = new Map<number, number>()
  const dark = clamp(isStorm ? 1 : now < STORM ? (now - CLOUDS_HERE) / (STORM - CLOUDS_HERE) : 1 - (now - STORM_OVER) / 1.5)
  const paints = { C: mix(SKY.C, SKY.T, dark), D: mix(SKY.D, SKY.U, dark) }
  if (come > 0 && go < 1) {
    for (let i = 0; i < count; i++) {
      const cloud = CLOUDS[i % 2]!
      const [x, low] = [i * CLOUD_PITCH - 7 + shift, height - 5 - (i % 3 === 1 ? 1 : 0)]
      stage.sprite(cloud, x, low, paints)
      for (let at = 1; at < cloud[0]!.length - 1; at++) over.set(x + at, low)
    }
  }

  const isRaining = now > CLOUDS_HERE - 0.6 && now < CLOUDS_GO + 0.8
  if (isRaining) {
    const seldom = isStorm ? 0.35 : 0.68
    for (const [x, low] of over) {
      if (hash(x, 31) < seldom) continue
      // In a storm the wind drives it.
      const far = (time * FALL * (0.8 + 0.4 * hash(x, 32)) + hash(x, 33) * low) % low
      for (const tail of isStorm ? [0, 1] : [0]) {
        const up = low - 1 - far + tail
        if (up >= 1 && up < low) stage.put(x - (isStorm ? Math.floor(far / 3) : 0), up, SKY.W)
      }
    }
  }
  if (isStorm) {
    const beat = time * STRIKES
    const strike = Math.floor(beat)
    if (beat - strike < STRIKE_SHARE) {
      let x = Math.floor((0.1 + 0.8 * hash(strike, 41)) * columns)
      for (let up = height - 6; up >= 1; up--) {
        const next = x + [-2, -1, 1, -1][Math.floor(hash(strike, up) * 4)]!
        for (let at = Math.min(x, next); at <= Math.max(x, next); at++) stage.put(at, up, SKY.L)
        x = next
      }
      // Where it hit the ground.
      for (let far = -3; far <= 3; far++) stage.put(x + far, 0, SKY.L)
    }
  }
  if (now > CLOUDS_GONE || now < CLOUDS_COME) twinkle(stage, time, 0)
}

const GRASS: Rgb = [0x38, 0x84, 0x44]

export const WEATHER_PLAY: Play = {
  draw: pass,
  holes: [GRASS, SKY.D, SKY.U],
}
