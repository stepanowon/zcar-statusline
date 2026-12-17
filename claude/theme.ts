import type { Tones } from '../shared/colors'

/** The theme's own colors, for a value with no background painted behind it. */
export const THEME_TONES = {
  success: 'success',
  warning: 'warning',
  error: 'error',
} as const satisfies Tones
