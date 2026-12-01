import {
  listLocalProfiles,
  mergeProfiles,
  saveLocalProfile,
  type Profile,
} from '@/lib/profiles'
import {
  mergeUserCharts,
  readUserCharts,
  writeUserCharts,
  type UserChart,
} from '@/lib/userCharts'
import { clearHistory, readHistory, type HistoryEntry } from '@/lib/history'
import {
  DEFAULT_PREFERENCES,
  readPreferences,
  writePreferences,
  type Preferences,
} from '@/lib/preferences'

export interface FootprintBackup {
  version: 1
  app: 'app.footprint.size'
  exportedAt: string
  profiles: Profile[]
  userCharts: UserChart[]
  history: HistoryEntry[]
  preferences?: Preferences
}

export function createBackupPayload(): FootprintBackup {
  return {
    version: 1,
    app: 'app.footprint.size',
    exportedAt: new Date().toISOString(),
    profiles: listLocalProfiles(),
    userCharts: readUserCharts(),
    history: readHistory(),
    preferences: readPreferences(),
  }
}

export function exportBackupJson(): string {
  return JSON.stringify(createBackupPayload(), null, 2)
}

function isValidProfile(value: unknown): value is Profile {
  if (!value || typeof value !== 'object') return false
  const p = value as Partial<Profile>
  return (
    typeof p.id === 'string' &&
    typeof p.name === 'string' &&
    Array.isArray(p.sizes) &&
    typeof p.updatedAt === 'number' &&
    typeof p.createdAt === 'number'
  )
}

function isValidUserChart(value: unknown): value is UserChart {
  if (!value || typeof value !== 'object') return false
  const c = value as Partial<UserChart>
  return (
    typeof c.id === 'string' &&
    typeof c.brand === 'string' &&
    typeof c.rows === 'string' &&
    typeof c.at === 'number' &&
    (c.category === 'men' || c.category === 'women' || c.category === 'kids' || c.category === 'unisex')
  )
}

function sanitizePreferences(raw: unknown): Preferences | undefined {
  if (!raw || typeof raw !== 'object') return undefined
  const p = raw as Partial<Preferences>
  return {
    theme: p.theme === 'light' || p.theme === 'dark' || p.theme === 'system' ? p.theme : DEFAULT_PREFERENCES.theme,
    lengthUnit: p.lengthUnit === 'in' || p.lengthUnit === 'cm' ? p.lengthUnit : DEFAULT_PREFERENCES.lengthUnit,
    defaultCategory:
      p.defaultCategory === 'men' ||
      p.defaultCategory === 'women' ||
      p.defaultCategory === 'kids' ||
      p.defaultCategory === 'unisex'
        ? p.defaultCategory
        : DEFAULT_PREFERENCES.defaultCategory,
    haptics: typeof p.haptics === 'boolean' ? p.haptics : DEFAULT_PREFERENCES.haptics,
  }
}

export function parseBackupJson(raw: string): FootprintBackup {
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    throw new Error('That file is not valid JSON.')
  }
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Backup file format is not recognized.')
  }
  const obj = parsed as Partial<FootprintBackup>
  if (obj.app !== 'app.footprint.size' || obj.version !== 1) {
    throw new Error('This file is not a Footprint backup.')
  }
  return {
    version: 1,
    app: 'app.footprint.size',
    exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString(),
    profiles: Array.isArray(obj.profiles) ? obj.profiles.filter(isValidProfile) : [],
    userCharts: Array.isArray(obj.userCharts) ? obj.userCharts.filter(isValidUserChart) : [],
    history: Array.isArray(obj.history)
      ? obj.history.filter(
          (h): h is HistoryEntry => Boolean(h) && typeof h.lengthMm === 'number',
        )
      : [],
    preferences: sanitizePreferences(obj.preferences),
  }
}

export function importBackupData(backup: FootprintBackup): {
  profilesCount: number
  chartsCount: number
} {
  const mergedProfiles = mergeProfiles(listLocalProfiles(), backup.profiles)
  for (const profile of mergedProfiles) {
    saveLocalProfile(profile)
  }

  const mergedCharts = mergeUserCharts(readUserCharts(), backup.userCharts)
  writeUserCharts(mergedCharts)

  if (backup.history.length > 0 && typeof window !== 'undefined') {
    const existing = readHistory()
    const seen = new Set(existing.map((e) => e.id))
    const combined = [...existing, ...backup.history.filter((e) => !seen.has(e.id))]
      .sort((a, b) => b.at - a.at)
      .slice(0, 20)
    try {
      window.localStorage.setItem('footprint.measurements.v1', JSON.stringify(combined))
    } catch {
      /* ignore storage errors */
    }
  }

  if (backup.preferences) {
    writePreferences(backup.preferences)
  }

  return {
    profilesCount: backup.profiles.length,
    chartsCount: backup.userCharts.length,
  }
}

export function clearLocalMeasurementCache(): void {
  clearHistory()
}
