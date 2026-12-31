import { PAINTS as POWER, batteryOf } from '../../shared/battery'
import type { Rgb } from '../../shared/rgb'
import { clamp, hash } from '../../shared/scene'
import { turnOf } from '../ride'
import { type Dots, type Draw, type Paints, type Play, twinkle } from './kit'

/** The columns of a cell and the rows of its charge; the case adds two rows. */
const WIDE = 3
const HIGH = 8
/** The columns from the middle of the battery to the side of its case. */
const HALF = 10

/** The seconds from one charge to the next, when in them it is full, and when it gives its power away. */
const LAP = 13
const FULL = 5
const GIVES = 6.8
/** Dots a second that the power goes along the wire, and between two sparks of it. */
const PACE = 22
const SPARKS = 7

const WIRE: Rgb = [0x48, 0x54, 0x64]
/** A lamp on the wire, dark and lit. */
const LAMP = [' GGG ', 'GHGGG', 'GGGGG', ' GGG ', '  M  ']
const DARK: Paints = { G: [0x34, 0x40, 0x50], H: [0x5c, 0x6c, 0x80], M: POWER.E }
const LIT: Paints = { G: POWER.Y, H: POWER.W, M: POWER.E }
const LAMP_HALF = 2
/** The columns from one lamp to the next, and from the battery to the first. */
const LAMPS = 13
const FIRST_LAMP = HALF + 8

/** The bolt over the battery while it is full, and the one in it. */
const BOLT = ['     YYY', '    YYY ', '   YYY  ', '  YYY   ', ' YYYYYYY', '    YYY ', '   YYY  ', '  YYY   ', '  YY    ', ' YY     ']

/** Lightning that leaps from the battery to one side, other each time it is drawn anew. */
function arc(stage: Dots, x: number, up: number, away: number, seed: number) {
  let high = up
  for (let far = 1; far <= 9; far++) {
    const next = high + Math.floor(hash(seed, far) * 3) - 1
    for (let at = Math.min(high, next); at <= Math.max(high, next); at++) {
      stage.put(x + away * far, at, seed % 2 === 0 ? POWER.W : POWER.Y)
    }
    high = next
  }
}

/** Power comes in along the wire and fills the battery; full, it flashes, and then lights lamp after lamp. */
const charge: Draw = (stage, time) => {
  const { columns, height } = stage
  const middle = Math.floor(columns / 2)
  const now = time % LAP
  const isCharging = now < FULL
  const isFull = !isCharging && now < GIVES
  const share = isCharging ? now / FULL : isFull ? 1 : 1 - (now - GIVES) / (LAP - GIVES)
  const low = height > HIGH + 2 ? 1 : 0
  /** How far from the battery the power has come, once it is given away. */
  const reach = isCharging || isFull ? -1 : HALF + (now - GIVES) * PACE

  stage.line(0, column => {
    const far = Math.abs(column - middle)
    // It runs towards the battery, and then away from it.
    const isSpark = isCharging
      ? turnOf(far + time * PACE, SPARKS) < 2
      : far <= reach && turnOf(far - time * PACE, SPARKS) < 2

    return isSpark ? POWER.Y : WIRE
  })
  if (low > 0) {
    for (let far = FIRST_LAMP; far <= middle - LAMP_HALF; far += LAMPS) {
      for (const side of [-1, 1]) {
        const isLit = far <= reach && share > 0.06
        stage.sprite(LAMP, middle + side * far - LAMP_HALF, low, isLit ? LIT : DARK)
        if (!isLit) continue
        for (const [over, up] of [[-4, 3], [4, 3], [-3, 6], [3, 6], [0, 7]] as const) {
          stage.speck(middle + side * far + over, low + up, POWER.N)
        }
      }
    }
  }

  const { columns: wide, charged, partAt } = batteryOf(WIDE, HIGH, clamp(share))
  const flicker = Math.floor(time * 8)
  for (let x = 0; x < wide; x++) {
    for (let up = 0; up < HIGH + 2; up++) {
      const part = partAt(x, up)
      // The cell that fills or empties now gleams.
      const isGleaming = part === charged - 1 ? flicker % 4 === 0 : isFull && typeof part === 'number' && hash(part, flicker) > 0.5
      const color = typeof part === 'number' ? (isGleaming ? GLEAM : POWER.C) : part && POWER[part]
      stage.put(middle - HALF + x, low + up, color)
    }
  }
  if (isFull && flicker % 4 !== 3) {
    const color = flicker % 2 === 0 ? POWER.W : POWER.Y
    // Dark around it, or it would run together with the charge.
    for (const over of [-1, 1]) stage.sprite(BOLT, middle - 4 + over, low, { Y: POWER.I })
    stage.sprite(BOLT, middle - 4, low, { Y: color })
    arc(stage, middle - HALF - 1, low + 6, -1, flicker)
    arc(stage, middle + HALF + 2, low + 6, 1, flicker + 50)
  }
  twinkle(stage, time, 0)
}

const GLEAM: Rgb = [0xa8, 0xf4, 0xb8]

export const BATTERY_PLAY: Play = {
  draw: charge,
  holes: [POWER.I, WIRE, DARK.G],
}
