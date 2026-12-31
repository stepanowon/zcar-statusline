import { hash } from '../../shared/scene'
import { PAINTS as ROCK, volcanoOf } from '../../shared/volcano'
import { turnOf } from '../ride'
import { type Draw, type Play, twinkle } from './kit'

/** How far the volcano and the hollow in it reach from their middle, from the ground up. */
const SLOPES = [15, 13, 11, 9, 8, 6, 5, 4, 3]
const HOLLOWS = [10, 8, 6, 4, 2, 1, 0, 0, 0]
/** The seconds from one eruption to the next, and when in them it breaks out and is over. */
const ERUPTION_LAP = 14
const OUTBREAK = 3.5
const LULL = 10
/** How fast what it throws is drawn down again, in dots a second, each second. */
const GRAVITY = 13
const BOMBS = 16

/** Lava rises in the volcano until it breaks out, throws rocks far over the ground and runs down it. */
const erupt: Draw = (stage, time) => {
  const { columns, height } = stage
  const middle = Math.floor(columns / 2)
  const now = time % ERUPTION_LAP
  const isOut = now >= OUTBREAK && now < LULL
  const high = Math.min(SLOPES.length, height - 5)
  const slopes = SLOPES.slice(-high)
  const used = now < OUTBREAK ? 0.25 + (0.75 * now) / OUTBREAK : isOut ? 1 : 1 - (0.75 * (now - LULL)) / (ERUPTION_LAP - LULL)
  const { partAt } = volcanoOf(slopes, HOLLOWS.slice(-high), used)
  const flow = Math.floor(time * 7)
  const lava = (isHot: boolean) => (isHot ? ROCK.L : ROCK.V)
  // How far the lava has come: down the slopes first, and then over the ground.
  const run = Math.max(0, now < LULL ? (now - OUTBREAK) * 7 : (LULL - OUTBREAK) * 7 - (now - LULL) * 11)
  const reach = slopes[0]! + Math.max(0, run - high)

  stage.line(0, column => {
    const far = Math.abs(column - middle)
    if (far <= reach && run > high) return lava(turnOf(far - time * 5, 5) === 0)

    return hash(column, 9) > 0.6 ? ROCK.R : ROCK.D
  })
  for (let up = 0; up < high; up++) {
    const slope = slopes[up]!
    for (let x = -slope; x <= slope; x++) {
      const part = partAt(x, up)
      const isStream = Math.abs(x) >= slope - 1 && high - up <= run
      const isLava = part === 'V' || isStream
      stage.put(middle + x, 1 + up, isLava ? lava(hash(x + 20, up * 31 + flow) > 0.65) : part && ROCK[part])
    }
  }

  const crater = high + 1
  // Smoke that the wind takes along, in puffs that thin out.
  for (let i = 0; i < 12; i++) {
    const age = (time * 0.16 + i / 12) % 1
    const x = middle + 1 + age * columns * 0.35
    const up = crater + (height - crater) * Math.sqrt(age)
    for (let by = 0; by < 3 - Math.floor(age * 3); by++) stage.put(x + by, up + (by === 1 ? 1 : 0), by === 0 ? ROCK.S : ROCK.D)
  }
  if (isOut) {
    for (let up = crater; up < height; up++) {
      for (let x = -3; x <= 3; x++) {
        const isThere = x === 0 || (Math.abs(x) <= 1 + (up - crater) / 2 && hash(x + 9, flow - up) > 0.4)
        if (isThere) stage.put(middle + x, up, lava((up + flow + x) % 3 === 0))
      }
    }
  }
  for (let i = 0; i < BOMBS; i++) {
    const age = now - OUTBREAK - (i * (LULL - OUTBREAK)) / BOMBS
    if (age < 0) continue
    // Each flies until it is back on the ground, and glows there for a while.
    const lift = 5 + 5 * hash(i, 71)
    const flight = (lift + Math.sqrt(lift * lift + 2 * GRAVITY * crater)) / GRAVITY
    const wide = (i % 2 === 0 ? 1 : -1) * (0.3 + 0.65 * hash(i, 72)) * (columns / 2)
    if (age >= flight) {
      if (age < flight + 1.6) for (const by of [-1, 0, 1]) stage.put(middle + wide + by, 0, lava(by === 0 && age < flight + 0.8))
      continue
    }
    for (const [late, color] of [[0.12, ROCK.S], [0.06, ROCK.V], [0, ROCK.L]] as const) {
      const at = age - late
      if (at > 0) stage.put(middle + (wide * at) / flight, crater + lift * at - (GRAVITY * at * at) / 2, color)
    }
  }
  twinkle(stage, time, 0)
}

export const VOLCANO_PLAY: Play = {
  draw: erupt,
  holes: [ROCK.H],
}
