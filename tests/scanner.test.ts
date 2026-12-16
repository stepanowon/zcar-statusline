import { expect, test } from 'claude-code/testing'

import { color, glow, halo, shade, speedFor } from '../hooks/scanner'
import { formatTokens } from '../hooks/usage'

const brightest = (lit: number[]) => lit.indexOf(Math.max(...lit))

test('the head bounces between both ends', () => {
  const path = Array.from({ length: 9 }, (_, i) => brightest(glow(i, 10, 5)))
  expect(path.join('')).toBe('012343210')
})

test('more tokens mean a faster sweep, up to a limit', () => {
  const speeds = [0, 10, 100, 1000, 5000].map(speedFor)
  expect([...speeds].sort((a, b) => a - b).join()).toBe(speeds.join())
  expect(new Set(speeds).size).toBe(5)
  expect(speedFor(1e9)).toBe(speedFor(5000))
})

test('the light trails behind the head and goes out at rest', () => {
  const lit = glow(8, 10)
  expect(lit[8]).toBe(1)
  expect((lit[6] ?? 0) > (lit[4] ?? 0)).toBe(true)
  expect((lit[6] ?? 0) > (lit[10] ?? 0)).toBe(true)
  expect(Math.max(...glow(8, 0))).toBe(0)
})

test('colors run from an unlit lamp to a hot core', () => {
  expect(color(0)).toBe('#2a0609')
  expect(color(0.78)).toBe('#ff2418')
  expect(color(1)).toBe('#ffd9b8')
})

test('the housing glows around the head and is dark elsewhere', () => {
  const behind = halo([0, 0, 0, 1, 0])
  expect(behind[0]).toBe('#0a0a0c')
  expect(behind[2]).toBe(behind[4])
  expect(behind[2]).not.toBe(behind[0])
  expect(halo([1, 1, 1])[1]).toBe('#6e1010')
})

test('without color the light still shows its head and tail', () => {
  expect(glow(8, 10, 12).map(shade).join('')).toBe('··░░░▒▒▓█░··')
  expect(glow(8, 0, 5).map(shade).join('')).toBe('·····')
})

test('totals are short at every size', () => {
  const shown = [999, 1500, 999_960, 2_160_441].map(formatTokens)
  expect(shown.join()).toBe('999,1.5k,1.00M,2.16M')
})
