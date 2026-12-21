import { expect, test } from 'claude-code/testing'

import { isNewer } from '../version'

test('versions compare by their numbers', () => {
  expect(isNewer('0.10.0', '0.9.0')).toBe(true)
  expect(isNewer('1.0.0', '0.99.99')).toBe(true)
  expect(isNewer('0.9.0', '0.9.0')).toBe(false)
  expect(isNewer('0.8.9', '0.9.0')).toBe(false)
  expect(isNewer('v0.9.1', '0.9.0')).toBe(true)
  expect(isNewer('garbage', '0.9.0')).toBe(false)
})
