import { expect, test } from 'claude-code/testing'

import { BATTERY, PAINTS as POWER } from '../battery'
import { CAMPFIRE } from '../campfire'
import { CANDLE } from '../candle'
import { CAT } from '../cat'
import { COFFEE_MUG } from '../coffee'
import { ECG } from '../ecg'
import { FISH_TANK } from '../fish'
import { HOURGLASS, PAINTS as GLASS } from '../hourglass'
import { SCENES } from '../layout'
import { OWL } from '../owl'
import { PENGUIN } from '../penguin'
import { PUPPY } from '../puppy'
import { ROCKET } from '../rocket'
import { KITT } from '../kitt'
import {
  type Burning,
  FIRE_ROWS,
  type Scene,
  burn,
  drawCells,
  drawShades,
  heatFor,
  sceneColumns,
  timeOf,
} from '../scene'
import { SEBAE } from '../sebae'
import { tintFor } from '../tint'
import { FENCE, PAINTS as FLEECE, SHEEP } from '../sheep'
import { TRAIN } from '../train'
import { PAINTS as ROCK, VOLCANO } from '../volcano'
import { WAVE } from '../wave'
import { PAINTS as SKY, WEATHER, skyColor } from '../weather'

const TIMES = Array.from({ length: 40 }, (_, i) => i * 0.37)
const inked = (heat: number, time: number) =>
  drawCells(CAMPFIRE, FIRE_ROWS, { time, heat })
    .flat()
    .filter(({ glyph }) => glyph !== ' ' && glyph !== '·').length
const average = (heat: number) =>
  TIMES.reduce((sum, time) => sum + inked(heat, time), 0) / TIMES.length

test('a scene fills its rows and columns at every size', () => {
  for (const scene of Object.values(SCENES)) {
    if (!scene) continue
    for (const rows of [1, 2, 3, FIRE_ROWS]) {
      const cells = drawCells(scene, rows, { time: 1, heat: 1 })
      const columns = sceneColumns(scene, rows)
      expect(cells.length).toBe(rows)
      expect(cells.every(row => row.length === columns)).toBe(true)
    }
  }
})

test('more tokens make a taller fire, up to a limit', () => {
  expect(heatFor(0) < heatFor(100)).toBe(true)
  expect(heatFor(1e9)).toBe(1)
  expect(average(heatFor(0)) < average(1)).toBe(true)
})

test('the flames move, and only logs and embers are left without heat', () => {
  const frame = (time: number) => JSON.stringify(drawCells(CAMPFIRE, FIRE_ROWS, { time, heat: 1 }))
  expect(frame(1)).not.toBe(frame(1.1))
  const cold = drawCells(CAMPFIRE, FIRE_ROWS, { time: 1, heat: 0 })
  expect(cold.slice(0, 3).flat().every(({ glyph }) => glyph === ' ')).toBe(true)
  expect(cold[3]!.every(({ glyph }) => glyph !== ' ')).toBe(true)
})

test('without color every scene is drawn in lines, in its place, and moves at work', () => {
  for (const scene of Object.values(SCENES)) {
    if (!scene) continue
    for (const rows of [3, FIRE_ROWS]) {
      const text = (time: number, heat: number) =>
        drawShades(scene, rows, { time, heat }).map(row => row.map(({ glyph }) => glyph).join(''))
      const columns = sceneColumns(scene, rows)
      for (const heat of [0, 0.15, 0.4, heatFor(0), 1]) {
        for (const time of TIMES) {
          const drawn = text(time, heat)
          expect(drawn.length).toBe(rows)
          expect(drawn.every(row => row.length === columns)).toBe(true)
          // Letters any terminal has; the car's lamps alone are shades.
          expect(drawn.every(row => /^[ -~·]*$/.test(scene === KITT ? row.replace(/[░▒▓█]/g, '') : row))).toBe(true)
        }
      }
      expect(new Set(TIMES.map(time => text(time, 1).join())).size).toBeGreaterThan(3)
      expect(text(1, 0)).not.toEqual(text(1, 1))
    }
  }
})

test('a candle without heat keeps its wax and a glowing wick', () => {
  const glyphs = (heat: number) =>
    drawCells(CANDLE, FIRE_ROWS, { time: 1, heat }).map(row =>
      row.map(({ glyph }) => glyph).join(''),
    )
  expect(glyphs(0)[1]).toBe(' '.repeat(7))
  expect(glyphs(1)[1]).not.toBe(' '.repeat(7))
  expect(drawCells(CANDLE, FIRE_ROWS, { time: 1, heat: 0 })[2]![3]!.back).toBeDefined()
})

/** The scene as text, a line to a row. */
const glyphs = (scene: Scene, time: number, heat: number) =>
  drawCells(scene, FIRE_ROWS, { time, heat })
    .map(row => row.map(({ glyph }) => glyph).join(''))
    .join('\n')

// A test for each, as drawing them all takes longer than one test may.
for (const [name, scene] of Object.entries({
  WAVE,
  ROCKET,
  PENGUIN,
  PUPPY,
  OWL,
  KITT,
  COFFEE_MUG,
  FISH_TANK,
  TRAIN,
  SEBAE,
  HOURGLASS,
  VOLCANO,
  ECG,
  BATTERY,
  WEATHER,
  SHEEP,
})) {
  test(`${name} moves at work and shows a signal, at rest as well`, () => {
    const frames = TIMES.map(time => JSON.stringify(drawCells(scene, FIRE_ROWS, { time, heat: 0.8 })))
    expect(new Set(frames).size).toBeGreaterThan(5)
    for (const heat of [0, 1]) {
      for (const signal of ['waiting', 'context', 'tool', 'done'] as const) {
        const told = drawCells(scene, FIRE_ROWS, { time: 1, heat, tint: tintFor(signal, 0) })
        expect(told).not.toEqual(drawCells(scene, FIRE_ROWS, { time: 1, heat }))
      }
    }
  })
}

test('the sea is calm at rest and higher the more tokens are used', () => {
  // The top half stays clear, whenever the work ended.
  for (const time of TIMES) {
    expect(glyphs(WAVE, time, 0).split('\n').slice(0, 2).join('').trim()).toBe('')
  }
  // Rows the highest wave reaches, spray aside.
  const reach = (heat: number) =>
    Math.max(
      ...TIMES.map(
        time => glyphs(WAVE, time, heat).split('\n').filter(row => /[^ ·]/.test(row)).length,
      ),
    )
  expect(reach(heatFor(0)) < reach(1)).toBe(true)
})

test('the rocket stands on its pad at rest and leaves it at work', () => {
  const rows = (heat: number) => glyphs(ROCKET, 1, heat).split('\n')
  expect(rows(0)[0]!.trim()).toBe('')
  expect(rows(1)[0]!.trim()).not.toBe('')
  // At rest nothing changes: no flame, no stars.
  expect(glyphs(ROCKET, 1, 0)).toBe(glyphs(ROCKET, 2.3, 0))
  expect(rows(0).join('').includes('·')).toBe(false)
})

test('the penguin waddles to and fro at work and stands in the middle at rest', () => {
  // The columns of its feet: orange dots just above the ice.
  const feet = (time: number, heat: number, rows: number) => {
    const at = (rows === FIRE_ROWS ? PENGUIN : PENGUIN.short!).at({ time, heat })

    return Array.from({ length: PENGUIN.columns }, (_, x) => x).filter(
      x => at(x - PENGUIN.columns / 2 + 0.5, 1.5) !== undefined,
    )
  }
  for (const rows of [FIRE_ROWS, FIRE_ROWS - 1]) {
    // Whenever the work ended, it stands on both feet and does not slide.
    for (const time of TIMES) expect(feet(time, 0, rows)).toEqual([5, 6, 8, 9])

    // Redrawn once a second, it still changes feet and gets about.
    for (const heat of [heatFor(0), 1]) {
      let fire = { heat, burnt: 0, swept: 0 }
      const walked = Array.from({ length: 40 }, () => {
        fire = burn(fire, true, heat === 1 ? 1e9 : 0, 1000)

        return { step: Math.floor(fire.burnt * 2), feet: feet(fire.burnt, fire.heat, rows) }
      })
      expect(walked.every(one => one.feet.length === 2)).toBe(true)
      const changes = walked.filter((one, i) => i > 0 && (one.step - walked[i - 1]!.step) % 2 === 1)
      expect(changes.length).toBeGreaterThan(20)
      const places = walked.map(one => one.feet[0]!)
      expect(Math.max(...places) - Math.min(...places)).toBeGreaterThan(4)
    }
  }
})

test('the cat types with one paw after the other at work and sleeps at rest', () => {
  for (const cat of [CAT, CAT.short!]) {
    const frame = (time: number, heat: number) => {
      const at = cat.at({ time, heat })

      return Array.from({ length: cat.rows * 2 }, (_, y) =>
        Array.from({ length: cat.columns }, (_, x) =>
          at(x - cat.columns / 2 + 0.5, y + 0.5)?.join() ?? '',
        ),
      )
    }
    // The key that is pressed is the one of another color.
    const keyAt = (time: number, heat: number) => {
      const keys = frame(time, heat)[0]!
      const pressed = keys.flatMap((key, x) => (key !== '' && key !== keys[0] ? [x] : []))
      expect(pressed.length).toBe(1)

      return pressed[0]
    }
    for (const heat of [heatFor(0), 1]) {
      expect(new Set(TIMES.map(time => keyAt(time, heat)))).toEqual(new Set([2, 6]))
    }
    const taps = (heat: number) =>
      Array.from({ length: 200 }, (_, i) => keyAt(i / 20, heat)).filter(
        (key, i, all) => i > 0 && key !== all[i - 1],
      ).length
    expect(taps(1)).toBeGreaterThan(taps(heatFor(0)))

    const lettersAt = (heat: number) =>
      [drawCells, drawShades].map(draw =>
        draw(CAT, cat.rows, { time: 0, heat })
          .map(row => row.map(({ glyph }) => glyph).join(''))
          .filter(row => row.includes('ZZZ')).length,
      )
    expect(lettersAt(0)).toEqual([1, 1])
    expect(lettersAt(heatFor(0))).toEqual([0, 0])

    // Asleep it lies still, whenever the work ended.
    const asleep = JSON.stringify(frame(0, 0))
    expect(TIMES.every(time => JSON.stringify(frame(time, 0)) === asleep)).toBe(true)
    expect(asleep).not.toBe(JSON.stringify(frame(0, heatFor(0))))
  }
})

test('the light runs to and fro in the nose of the car, which stands still', () => {
  for (const car of [KITT, KITT.short!]) {
    const dots = (time: number, heat: number) => {
      const at = car.at({ time, heat })

      return Array.from({ length: car.rows * 2 }, (_, y) =>
        Array.from({ length: car.columns }, (_, x) => at(x - car.columns / 2 + 0.5, y + 0.5)),
      )
    }
    const [lampRow, ...others] = [2, ...Array.from({ length: car.rows * 2 }, (_, y) => y).filter(y => y !== 2)]
    const headAt = (time: number) => {
      const greens = dots(time, 1)[lampRow!]!.slice(4, 15).map(rgb => rgb![1])

      return greens.indexOf(Math.max(...greens))
    }
    expect([0, 5, 10, 15, 20].map(headAt)).toEqual([0, 5, 10, 5, 0])
    for (const y of others) expect(dots(3, 1)[y]).toEqual(dots(8, 1)[y])

    // At rest the lamps are out, wherever the light was.
    expect(dots(3, 0)).toEqual(dots(8, 0))
    expect(new Set(dots(3, 0)[lampRow!]!.slice(4, 15).map(String)).size).toBe(1)
  }
  // Without color the light still shows.
  const shades = (time: number) => JSON.stringify(drawShades(KITT, FIRE_ROWS, { time, heat: 1 }))
  expect(shades(0)).not.toBe(shades(5))
})

test('the light in the car runs faster with more tokens, and does not jump', () => {
  const sweep = (rate: number, from = { heat: 0.75, burnt: 0, swept: 100 }) => {
    const next = burn(from, true, rate, 100)

    return timeOf(KITT, next) - timeOf(KITT, from)
  }
  expect(sweep(0) > 0).toBe(true)
  expect(sweep(5000) > sweep(0)).toBe(true)
  // Two lamps and a bit at most from one frame to the next.
  expect(sweep(1e9, { heat: 1, burnt: 0, swept: 100 })).toBeLessThan(2.5)
})

test('without color the car is drawn in lines, its light in shades', () => {
  const text = (rows: number, time: number, heat: number) =>
    drawShades(KITT, rows, { time, heat }).map(row => row.map(({ glyph }) => glyph).join(''))
  expect(text(4, 5, 1)).toEqual([
    '    ___________    ',
    '  _/           \\_  ',
    '[(O)░░▒▒▓█░····(O)]',
    ' [_]-----------[_] ',
  ])
  expect(text(4, 5, 0)[2]).toBe('[(O)···········(O)]')
  expect(text(3, 5, 0)).toEqual([
    '  _/-----------\\_  ',
    '[(O)···········(O)]',
    ' [_]-----------[_] ',
  ])
  // Smaller still it has no letters of its own, but keeps its place.
  for (const rows of [1, 2, 3, 4]) {
    expect(text(rows, 5, 1).every(row => row.length === sceneColumns(KITT, rows))).toBe(true)
  }
})

test('some scenes warn in their pictures, at rest as well', () => {
  for (const scene of [KITT, CANDLE, ROCKET, COFFEE_MUG, FISH_TANK, TRAIN]) {
    for (const rows of [3, FIRE_ROWS]) {
      for (const heat of [0, 1]) {
        for (const draw of [drawCells, drawShades]) {
          const frame = (alarm?: { isOn: boolean }) => {
            const drawn = draw(scene, rows, { time: 1, heat, alarm })
            expect(drawn.length).toBe(rows)
            expect(drawn.every(row => row.length === sceneColumns(scene, rows))).toBe(true)

            return JSON.stringify(drawn)
          }
          expect(frame({ isOn: true })).not.toBe(frame())
          // What is used up is low, and does not blink.
          expect(frame({ isOn: true }) === frame({ isOn: false })).toBe(
            scene === CANDLE || scene === COFFEE_MUG || scene === FISH_TANK,
          )
        }
      }
    }
  }
})

test('the puppy, the owl, the coffee, the fish, the train, the children, the hourglass, the volcano, the heart and the sheep stand still at rest', () => {
  for (const scene of [PUPPY, OWL, COFFEE_MUG, FISH_TANK, TRAIN, SEBAE, HOURGLASS, VOLCANO, ECG, SHEEP]) {
    for (const draw of [drawCells, drawShades]) {
      for (const rows of [3, FIRE_ROWS]) {
        const asleep = JSON.stringify(draw(scene, rows, { time: 0, heat: 0 }))
        expect(TIMES.every(time => JSON.stringify(draw(scene, rows, { time, heat: 0 })) === asleep)).toBe(true)
      }
    }
  }
})

test('the fish stays whole in the water, however little there is', () => {
  for (const tank of [FISH_TANK, FISH_TANK.short!]) {
    for (const alarm of [undefined, { isOn: true }]) {
      for (const heat of [0, 0.4, 0.75, 1]) {
        for (const time of TIMES) {
          const at = tank.at({ time, heat, alarm })
          let white = 0
          for (let x = 0; x < tank.columns; x++) {
            for (let y = 0; y < tank.rows * 2; y++) {
              if (String(at(x - tank.columns / 2 + 0.5, y + 0.5)) === '255,244,230') white++
            }
          }
          expect(white).toBe(3)
        }
      }
    }
  }
})

/** What is seen in the middle of each dot, row by row from the top. */
const dotsOf = (scene: Scene, time: number, heat: number) => {
  const at = scene.at({ time, heat })

  return Array.from({ length: scene.rows * 2 }, (_, row) =>
    Array.from({ length: scene.columns }, (_, x) =>
      String(at(x - scene.columns / 2 + 0.5, scene.rows * 2 - row - 0.5) ?? ''),
    ),
  )
}

test('the rocket is as wide to its left as to its right, and its flame does not stain it', () => {
  for (const rocket of [ROCKET, ROCKET.short!]) {
    for (const row of dotsOf(rocket, 1, 0)) {
      expect(row.map(Boolean)).toEqual(row.map(Boolean).reverse())
    }
    const top = (time: number) => dotsOf(rocket, time, 1).slice(0, rocket.rows * 2 - 3)
    for (const time of TIMES) expect(top(time)).toEqual(top(0))
  }
})

test('the pupils of the owl have its eyes or feathers above them', () => {
  for (const owl of [OWL, OWL.short!]) {
    for (const time of TIMES) {
      const dots = dotsOf(owl, time, heatFor(0))
      dots.forEach((row, y) =>
        row.forEach((dot, x) => {
          if (dot === '36,26,24') expect(dots[y - 1]![x]).not.toBe('')
        }),
      )
    }
  }
})

test('the wisps of steam do not meet', () => {
  for (const mug of [COFFEE_MUG, COFFEE_MUG.short!]) {
    for (const heat of [heatFor(0), 1]) {
      for (const time of TIMES) {
        for (const row of dotsOf(mug, time, heat)) {
          const steam = row.map(dot => dot === '168,178,196')
          expect(steam.some((is, x) => is && steam[x + 1])).toBe(false)
        }
      }
    }
  }
})

test('without color no bubble touches the fish', () => {
  for (const rows of [3, FIRE_ROWS]) {
    for (const time of TIMES) {
      const text = drawShades(FISH_TANK, rows, { time, heat: 1 }).map(row => row.map(({ glyph }) => glyph).join(''))
      expect(text.some(row => /o[<>]|[<>]o/.test(row))).toBe(false)
    }
  }
})

test('the puppy sleeps at rest, and its tongue is out with many tokens alone', () => {
  for (const rows of [3, FIRE_ROWS]) {
    const text = (heat: number) => glyphLines(rows, 0.1, heat).join('')
    expect(text(0)).toContain('-')
    expect(text(0)).toContain(' ZZZ')
    expect(text(0.8)).not.toContain('Z')
    expect(text(0.8)).not.toContain('u')
    expect(text(1)).toContain('u')
  }
})

test('the puppy keeps its ball in sight, however high it bounces', () => {
  for (const rows of [3, FIRE_ROWS]) {
    for (const heat of [0, 0.4, 0.8, 1]) {
      for (const time of TIMES) {
        const lines = glyphLines(rows, time, heat)
        expect(lines.every(line => line.length === PUPPY.columns)).toBe(true)
        expect(lines.filter(line => line[14] === 'o').length).toBe(1)
      }
    }
  }
})

/** The puppy as a terminal without color shows it. */
const glyphLines = (rows: number, time: number, heat: number) =>
  drawShades(PUPPY, rows, { time, heat }).map(row => row.map(({ glyph }) => glyph).join(''))

test('the owl sleeps at rest, looks about at work, and beats its wings with many tokens alone', () => {
  for (const rows of [3, FIRE_ROWS]) {
    const text = (time: number, heat: number) =>
      drawShades(OWL, rows, { time, heat }).map(row => row.map(({ glyph }) => glyph).join(''))
    const all = (heat: number) => TIMES.map(time => text(time, heat).join('\n'))
    expect(all(0).every(one => one.includes('ZZZ') && one.includes('-,-'))).toBe(true)
    expect(all(heatFor(0)).some(one => /ZZZ|@|\\\)/.test(one))).toBe(false)
    // To the left, ahead and to the right.
    const eyes = all(heatFor(0)).map(one => one.split('\n').find(row => row.includes('O,O'))?.indexOf('O,O'))
    expect(new Set(eyes.filter(at => at !== undefined)).size).toBe(3)
    expect(all(1).some(one => one.includes('\\)___(/'))).toBe(true)
    expect(all(1).some(one => one.includes('@,@'))).toBe(true)
  }
})

test('the sand above is what is left of the 5h limit, and none is lost', () => {
  for (const glass of [HOURGLASS, HOURGLASS.short!]) {
    /** The dots of sand in the upper and the lower bulb at rest. */
    const sandAt = (left?: number) => {
      const at = glass.at({ time: 1, heat: 0, left })
      const count = (from: number) =>
        Array.from({ length: glass.rows * glass.columns }, (_, i) =>
          at((i % glass.columns) - glass.columns / 2 + 0.5, from + Math.floor(i / glass.columns) + 0.5),
        ).filter(rgb => [GLASS.S.join(), '255,92,64'].includes(String(rgb))).length

      return [count(glass.rows), count(0)] as const
    }
    const [all, none] = sandAt(1)
    expect(none).toBe(0)
    expect(sandAt(0)).toEqual([0, all])
    const shares = [1, 0.75, 0.5, 0.25, 0.1, 0]
    const above = shares.map(left => sandAt(left)[0])
    expect(above).toEqual([...above].sort((a, b) => b - a))
    expect(shares.every(left => sandAt(left)[0] + sandAt(left)[1] === all)).toBe(true)
    // However little is left, it is seen; not known, it is half.
    expect(sandAt(0.001)[0]).toBe(1)
    expect(sandAt()).toEqual(sandAt(0.5))
    // The last of it warns by its color.
    const colors = (left: number) => JSON.stringify(drawCells(glass, glass.rows, { time: 1, heat: 0, left }))
    expect(colors(0.15)).toContain('#ff5c40')
    expect(colors(0.2)).not.toContain('#ff5c40')
  }
  // Without color it is told as well.
  const text = (left: number, rows: number) =>
    drawShades(HOURGLASS, rows, { time: 1, heat: 0, left }).map(row => row.map(({ glyph }) => glyph).join(''))
  expect(text(1, 4)).toEqual(['  _______  ', '  \\ooooo/  ', '   )   (   ', '  /_____\\  '])
  expect(text(0.2, 3)).toEqual(['  _______  ', '  \\  o  /  ', '  /oooo_\\  '])
})

test('the lava rises with the context, and runs over once it is nearly full', () => {
  for (const mountain of [VOLCANO, VOLCANO.short!]) {
    /** The dots of lava at rest. */
    const lavaAt = (used?: number) => {
      const at = mountain.at({ time: 1, heat: 0, used })

      return Array.from({ length: mountain.rows * 2 * mountain.columns }, (_, i) =>
        at((i % mountain.columns) - mountain.columns / 2 + 0.5, Math.floor(i / mountain.columns) + 0.5),
      ).filter(rgb => [ROCK.V.join(), ROCK.L.join()].includes(String(rgb))).length
    }
    // However little is used, some is seen; not known, it is as in a new session.
    expect(lavaAt(0)).toBe(1)
    expect(lavaAt()).toBe(lavaAt(0.1))
    const seen = [0, 0.2, 0.4, 0.6, 0.8].map(lavaAt)
    expect(seen).toEqual([...new Set(seen)].sort((a, b) => a - b))
    // More than the hollow gained: it is on the slopes as well.
    expect(lavaAt(0.9) - lavaAt(0.89)).toBeGreaterThan(5)
  }
  const text = (used: number, rows: number) =>
    drawShades(VOLCANO, rows, { time: 1, heat: 0, used }).map(row => row.map(({ glyph }) => glyph).join(''))
  expect(text(0.1, 4)).toEqual(['       ~       ', '      / \\      ', '    _/   \\_    ', '  _/   o   \\_  '])
  expect(text(1, 3)).toEqual(['       ~       ', '    */ooo\\*    ', '  */ooooooo\\*  '])
})

test('the charge is what is left of the context, and turns amber and then red', () => {
  for (const battery of [BATTERY, BATTERY.short!]) {
    /** The dots with charge at work, by color. */
    const chargeAt = (used?: number) => {
      // A step in which no cell gleams, as all of them have been through.
      const at = battery.at({ time: 0, heat: 0, used })
      const seen = Array.from({ length: battery.rows * 2 * battery.columns }, (_, i) =>
        String(at((i % battery.columns) - battery.columns / 2 + 0.5, Math.floor(i / battery.columns) + 0.5)),
      )
      const others = [undefined, POWER.F, POWER.E, POWER.N, POWER.I].map(String)
      const charge = seen.filter(rgb => !others.includes(rgb))

      return { dots: charge.length, colors: new Set(charge) }
    }
    const left = [0, 0.2, 0.4, 0.6, 0.8, 0.95].map(used => chargeAt(used).dots)
    expect(left).toEqual([...new Set(left)].sort((a, b) => b - a))
    // However little is left, some is seen; not known, it is as in a new session.
    expect(chargeAt(1).dots).toBeGreaterThan(0)
    expect(chargeAt()).toEqual(chargeAt(0.1))
    const colorAt = (used: number) => [...chargeAt(used).colors].join(' ')
    expect(colorAt(0.69)).toBe(colorAt(0))
    expect(new Set([0, 0.7, 0.9].map(colorAt)).size).toBe(3)
    expect(colorAt(0.89)).toBe(colorAt(0.7))
  }
  const text = (used: number, rows: number) =>
    drawShades(BATTERY, rows, { time: 1, heat: 0, used }).map(row => row.map(({ glyph }) => glyph).join(''))
  expect(text(0, 4)).toEqual([' ______________  ', '|== == == == ==|)', '|== == == == ==|)', '|______________| '])
  expect(text(0.7, 3)).toEqual([' ______________  ', '|== =          |)', '|______________| '])
})

test('the sheep walks at work, and leaps over the fences without touching them with many tokens', () => {
  for (const sheep of [SHEEP, SHEEP.short!]) {
    const rowsAt = (time: number, heat: number) => {
      const at = sheep.at({ time, heat })

      return Array.from({ length: sheep.rows * 2 }, (_, y) =>
        Array.from({ length: sheep.columns }, (_, x) => String(at(x - sheep.columns / 2 + 0.5, y + 0.5))),
      )
    }
    const has = (row: string[], rgb: readonly number[]) => row.includes(String(rgb))
    // Plain work has no fences, and it is always on its feet.
    for (const time of TIMES) {
      const rows = rowsAt(time, heatFor(0))
      expect(rows.some(row => has(row, FENCE))).toBe(false)
      expect(has(rows[1]!, FLEECE.N!)).toBe(true)
    }
    const frames = Array.from({ length: 200 }, (_, i) => rowsAt(i / 10, 1))
    const fenced = frames.filter(rows => has(rows[1]!, FENCE))
    expect(fenced.length).toBeGreaterThan(20)
    for (const rows of fenced) {
      // The whole fence is seen: the sheep is above it, or beside it on its feet.
      expect(has(rows[2]!, FENCE)).toBe(true)
      const at = rows[1]!.indexOf(String(FENCE))
      expect(has(rows[1]!, FLEECE.N!)).toBe(at > 12)
    }
    expect(frames.some(rows => has(rows[1]!, FLEECE.N!))).toBe(true)
  }
})

test('the sky tells what is left of the 5h limit, and the weather how much is used now', () => {
  for (const weather of [WEATHER, WEATHER.short!]) {
    const colorsAt = (heat: number, left?: number) =>
      TIMES.map(time => {
        const at = weather.at({ time, heat, left })

        return Array.from({ length: weather.rows * 2 * weather.columns }, (_, i) =>
          String(at((i % weather.columns) - weather.columns / 2 + 0.5, Math.floor(i / weather.columns) + 0.5)),
        )
      }).flat()
    const has = (seen: string[], ...rgbs: (readonly number[])[]) => rgbs.map(rgb => seen.includes(String(rgb)))
    // Not known, the day is as clear as with all of it left.
    expect(colorsAt(0)).toEqual(colorsAt(0, 1))
    for (const left of [1, 0.5, 0.25, 0.1, 0]) expect(has(colorsAt(0, left), skyColor(left))).toEqual([true])
    const kinds = [SKY.S, SKY.C, SKY.W, SKY.T, SKY.L]
    expect(has(colorsAt(0), ...kinds)).toEqual([true, false, false, false, false])
    expect(has(colorsAt(heatFor(0)), ...kinds)).toEqual([true, true, true, false, false])
    expect(has(colorsAt(1), ...kinds)).toEqual([false, false, true, true, true])
  }
  // Blue by day, and ever redder.
  const [day, dusk, night] = [skyColor(1), skyColor(0.25), skyColor(0.1)]
  expect(day[2] > day[0] && dusk[0] > dusk[2] && night[1] < dusk[1]).toBe(true)
})

test('the paper keeps the beats, closer and higher the more tokens, and is blank again at rest', () => {
  let fire: Burning = { heat: 0, burnt: 0, swept: 0 }
  /** Goes on for so many seconds, and tells the paper as it is then. */
  const after = (seconds: number, isBusy: boolean, rate = 0) => {
    for (let i = 0; i < seconds * 10; i++) fire = burn(fire, isBusy, rate, 100)

    return fire.paper!.marks
  }
  const peaks = (marks: number[]) => marks.filter(mark => mark > 1)
  const calm = after(8, true)
  expect(peaks(calm).length).toBeLessThan(3)
  expect(Math.max(...calm)).toBe(3)
  // A moment later the calm beats are still there, beside the first hurried ones.
  const turn = Array.from({ length: 20 }, () => after(0.1, true, 1e9))
  expect(turn.some(marks => marks.includes(3) && Math.max(...marks) > 3)).toBe(true)
  const hurried = after(5, true, 1e9)
  expect(peaks(hurried).length).toBeGreaterThan(2)
  expect(Math.max(...hurried)).toBe(5)
  // The frames end once the fire is out; no beat may be left standing then.
  while (fire.heat > 0) after(0.1, false)
  expect(fire.paper!.marks.every(mark => mark === 0)).toBe(true)
  const at = (moment: object) => JSON.stringify(drawCells(ECG, FIRE_ROWS, { time: 1, heat: 0, ...moment }))
  expect(at({ paper: fire.paper })).toBe(at({}))
})

test('the children wait on their feet at rest, and bow to the floor at work', () => {
  for (const rows of [3, FIRE_ROWS]) {
    const text = (time: number, heat: number) =>
      drawShades(SEBAE, rows, { time, heat }).map(row => row.map(({ glyph }) => glyph).join('')).join('\n')
    const all = (heat: number) => TIMES.map(time => text(time, heat))
    expect(all(0).every(one => one.split('(o,o)').length === 3)).toBe(true)
    // Hands to the brow, then heads to the floor, his and hers.
    expect(all(heatFor(0)).some(one => one.includes('(\\=/)'))).toBe(true)
    expect(all(heatFor(0)).some(one => one.includes('_=(n)=_') && one.includes('(=(_)=)'))).toBe(true)
  }
})

test('the children keep to the mat, each picture as wide as the other', () => {
  for (const children of [SEBAE, SEBAE.short!]) {
    for (const time of TIMES) {
      const dots = dotsOf(children, time, heatFor(0))
      expect(dots.at(-1)!.every(Boolean)).toBe(true)
      // A column of night is between them, whatever they do.
      expect(dots.slice(0, -1).every(row => row[7] === '')).toBe(true)
    }
  }
})

test('the train passes more sleepers with more tokens, under a dot a frame', () => {
  const sweep = (rate: number, from = { heat: 0.75, burnt: 0, swept: 100 }) =>
    timeOf(TRAIN, burn(from, true, rate, 100)) - 100
  expect(sweep(5000) > sweep(0)).toBe(true)
  expect(sweep(1e9, { heat: 1, burnt: 0, swept: 100 }) * 0.4).toBeLessThan(1)
})

test('the fish and the stars do not jump when the speed changes', () => {
  // Long into the work, where a speed that rescaled the time would tell most.
  for (const time of TIMES.map(one => 600 + one)) {
    for (const tank of [FISH_TANK, FISH_TANK.short!]) {
      const fish = (heat: number) => {
        const at = tank.at({ time, heat })

        return Array.from({ length: tank.rows * 2 }, (_, y) =>
          Array.from({ length: tank.columns }, (_, x) =>
            String(at(x - tank.columns / 2 + 0.5, y + 0.5)) === '255,244,230',
          ),
        )
      }
      expect(fish(0.89)).toEqual(fish(0.87))
    }
    for (const rocket of [ROCKET, ROCKET.short!]) {
      expect(rocket.sparks!({ time, heat: 0.91 })).toEqual(rocket.sparks!({ time, heat: 0.9 }))
    }
  }
})
