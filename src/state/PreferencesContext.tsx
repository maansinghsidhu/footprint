import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Category } from '@/engine'
import {
  applyThemeToDocument,
  readPreferences,
  resolveTheme,
  triggerHaptic,
  writePreferences,
  type LengthUnit,
  type Preferences,
  type ThemeMode,
} from '@/lib/preferences'

export interface PreferencesContextValue {
  preferences: Preferences
  resolvedTheme: 'light' | 'dark'
  setTheme: (theme: ThemeMode) => void
  setLengthUnit: (unit: LengthUnit) => void
  setDefaultCategory: (category: Category) => void
  setHaptics: (enabled: boolean) => void
  refreshPreferences: () => void
  vibrate: (durationMs?: number) => void
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null)

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<Preferences>(() => readPreferences())
  const [systemTheme, setSystemTheme] = useState<'light' | 'dark'>(() => resolveTheme('system'))

  const resolvedTheme: 'light' | 'dark' =
    preferences.theme === 'system' ? systemTheme : preferences.theme

  useEffect(() => {
    applyThemeToDocument(preferences.theme)
    if (preferences.theme !== 'system' || typeof window === 'undefined' || !window.matchMedia) {
      return
    }
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => {
      setSystemTheme(applyThemeToDocument('system'))
    }
    mq.addEventListener?.('change', onChange)
    return () => mq.removeEventListener?.('change', onChange)
  }, [preferences.theme])

  const update = useCallback((patch: Partial<Preferences>) => {
    setPreferences((current) => {
      const next = { ...current, ...patch }
      writePreferences(next)
      return next
    })
  }, [])

  const setTheme = useCallback((theme: ThemeMode) => update({ theme }), [update])
  const setLengthUnit = useCallback((lengthUnit: LengthUnit) => update({ lengthUnit }), [update])
  const setDefaultCategory = useCallback(
    (defaultCategory: Category) => update({ defaultCategory }),
    [update],
  )
  const setHaptics = useCallback((haptics: boolean) => update({ haptics }), [update])
  const refreshPreferences = useCallback(() => setPreferences(readPreferences()), [])
  const vibrate = useCallback(
    (durationMs = 10) => triggerHaptic(preferences.haptics, durationMs),
    [preferences.haptics],
  )

  const value = useMemo<PreferencesContextValue>(
    () => ({
      preferences,
      resolvedTheme,
      setTheme,
      setLengthUnit,
      setDefaultCategory,
      setHaptics,
      refreshPreferences,
      vibrate,
    }),
    [
      preferences,
      resolvedTheme,
      setTheme,
      setLengthUnit,
      setDefaultCategory,
      setHaptics,
      refreshPreferences,
      vibrate,
    ],
  )

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>
}

export function usePreferences(): PreferencesContextValue {
  const ctx = useContext(PreferencesContext)
  if (!ctx) throw new Error('usePreferences must be used inside PreferencesProvider')
  return ctx
}
