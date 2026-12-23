import { expect, test } from 'claude-code/testing'

import {
  DONE_MS,
  PULSE_MS,
  TOOL_MS,
  beginTool,
  doneLeft,
  endTool,
  isPulsing,
  isSignalMoving,
  setStatus,
  stateAt,
} from '../signal'

const NOW = 1_800_000_000_000
const HOUR = 3_600_000
const CALM = { isContextFull: false, isLimitLow: false }

test('the end of a turn does not stay when the clock is set back', () => {
  setStatus('busy', NOW - 1000)
  setStatus('idle', NOW)
  expect(stateAt(NOW, CALM, false)).toBe('done')
  expect(isSignalMoving(NOW + DONE_MS - 1)).toBe(true)
  expect(isSignalMoving(NOW + DONE_MS)).toBe(false)

  expect(stateAt(NOW - HOUR, CALM, false)).toBe('idle')
  expect(isSignalMoving(NOW - HOUR)).toBe(false)
  expect(doneLeft(NOW - HOUR)).toBe(0)
  // A clock nudged back a little does not cut it short, nor brighten it.
  expect(stateAt(NOW - 100, CALM, false)).toBe('done')
  expect(doneLeft(NOW - 100)).toBeLessThan(1)
})

test('a waiting prompt does not pulse on when the clock is set back', () => {
  setStatus('waiting', NOW)
  expect(isPulsing(NOW + PULSE_MS - 1)).toBe(true)
  expect(isPulsing(NOW - HOUR)).toBe(false)
  expect(isSignalMoving(NOW - HOUR)).toBe(false)
  // It stays lit all the same.
  expect(stateAt(NOW - HOUR, CALM, false)).toBe('waiting')
  setStatus('idle', NOW)
})

test('a tool that has ended does not stay when the clock is set back', () => {
  beginTool()
  endTool(NOW)
  expect(stateAt(NOW + TOOL_MS - 1, CALM, true)).toBe('tool')
  expect(stateAt(NOW - HOUR, CALM, true)).toBe('working')
})
