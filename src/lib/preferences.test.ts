// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest'
import {
  DEFAULT_PREFERENCES,
  PREFERENCES_STORAGE_KEY,
  formatLength,
  formatLengthRange,
  readPreferences,
  writePreferences,
  type Preferences,
} from '@/lib/preferences'

describe('preferences', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('returns default preferences when nothing is stored or stored data is invalid', () => {
    expect(readPreferences()).toEqual(DEFAULT_PREFERENCES)

    window.localStorage.setItem(PREFERENCES_STORAGE_KEY, 'not-json')
    expect(readPreferences()).toEqual(DEFAULT_PREFERENCES)
  })

  it('round-trips theme, lengthUnit, defaultCategory, and haptics via localStorage', () => {
    const custom: Preferences = {
      theme: 'dark',
      lengthUnit: 'in',
      defaultCategory: 'women',
      haptics: false,
    }

    writePreferences(custom)
    expect(readPreferences()).toEqual(custom)

    const updated: Preferences = {
      theme: 'light',
      lengthUnit: 'cm',
      defaultCategory: 'kids',
      haptics: true,
    }
    writePreferences(updated)
    expect(readPreferences()).toEqual(updated)
  })

  it('formats a single foot length in both cm and in', () => {
    expect(formatLength(270, 'cm')).toEqual({
      primary: '27 cm',
      secondary: '10.63 in',
    })
    expect(formatLength(270, 'in')).toEqual({
      primary: '10.63 in',
      secondary: '27 cm',
    })

    expect(formatLength(254, 'cm')).toEqual({
      primary: '25.4 cm',
      secondary: '10 in',
    })
    expect(formatLength(254, 'in')).toEqual({
      primary: '10 in',
      secondary: '25.4 cm',
    })
  })

  it('formats a foot length range in both cm and in', () => {
    expect(formatLengthRange(260, 270, 'cm')).toEqual({
      primary: '26 to 27 cm',
      secondary: '10.24 to 10.63 in',
    })
    expect(formatLengthRange(260, 270, 'in')).toEqual({
      primary: '10.24 to 10.63 in',
      secondary: '26 to 27 cm',
    })
  })
})
