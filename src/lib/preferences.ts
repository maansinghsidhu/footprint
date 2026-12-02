import { round, type Category } from '@/engine'

export type ThemeMode = 'system' | 'light' | 'dark'
export type LengthUnit = 'cm' | 'in'

export interface Preferences {
  theme: ThemeMode
  lengthUnit: LengthUnit
  defaultCategory: Category
  haptics: boolean
}

export const PREFERENCES_STORAGE_KEY = 'fp.preferences.v1'

export const DEFAULT_PREFERENCES: Preferences = {
  theme: 'system',
  lengthUnit: 'cm',
  defaultCategory: 'men',
  haptics: true,
}

export function readPreferences(): Preferences {
  try {
    if (typeof localStorage === 'undefined') return DEFAULT_PREFERENCES
    const raw = localStorage.getItem(PREFERENCES_STORAGE_KEY)
    if (!raw) return DEFAULT_PREFERENCES
    const parsed = JSON.parse(raw) as Partial<Preferences>
    return {
      theme:
        parsed.theme === 'light' || parsed.theme === 'dark' || parsed.theme === 'system'
          ? parsed.theme
          : DEFAULT_PREFERENCES.theme,
      lengthUnit:
        parsed.lengthUnit === 'in' || parsed.lengthUnit === 'cm'
          ? parsed.lengthUnit
          : DEFAULT_PREFERENCES.lengthUnit,
      defaultCategory:
        parsed.defaultCategory === 'men' ||
        parsed.defaultCategory === 'women' ||
        parsed.defaultCategory === 'kids' ||
        parsed.defaultCategory === 'unisex'
          ? parsed.defaultCategory
          : DEFAULT_PREFERENCES.defaultCategory,
      haptics: typeof parsed.haptics === 'boolean' ? parsed.haptics : DEFAULT_PREFERENCES.haptics,
    }
  } catch {
    return DEFAULT_PREFERENCES
  }
}

export function writePreferences(prefs: Preferences): void {
  try {
    if (typeof localStorage === 'undefined') return
    localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(prefs))
  } catch {
    /* non-fatal when storage is unavailable */
  }
}

export function resolveTheme(mode: ThemeMode): 'light' | 'dark' {
  if (mode === 'light' || mode === 'dark') return mode
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }
  return 'light'
}

export function applyThemeToDocument(mode: ThemeMode): 'light' | 'dark' {
  const resolved = resolveTheme(mode)
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = resolved
    document.documentElement.style.colorScheme = resolved
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) {
      meta.setAttribute('content', resolved === 'dark' ? '#120e0b' : '#f7f3eb')
    }
  }
  return resolved
}

export function formatLength(
  mm: number,
  unit: LengthUnit,
): { primary: string; secondary: string } {
  const cm = `${round(mm / 10, 1)} cm`
  const inches = `${round(mm / 25.4, 2)} in`
  return unit === 'in' ? { primary: inches, secondary: cm } : { primary: cm, secondary: inches }
}

export function formatLengthRange(
  minMm: number,
  maxMm: number,
  unit: LengthUnit,
): { primary: string; secondary: string } {
  const cm = `${round(minMm / 10, 1)} to ${round(maxMm / 10, 1)} cm`
  const inches = `${round(minMm / 25.4, 2)} to ${round(maxMm / 25.4, 2)} in`
  return unit === 'in' ? { primary: inches, secondary: cm } : { primary: cm, secondary: inches }
}

export function triggerHaptic(enabled: boolean, durationMs = 10): void {
  if (!enabled) return
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(durationMs)
    }
  } catch {
    /* ignore unsupported platforms */
  }
}
