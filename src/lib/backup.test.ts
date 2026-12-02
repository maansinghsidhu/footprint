// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest'
import {
  exportBackupJson,
  importBackupData,
  parseBackupJson,
  type FootprintBackup,
} from '@/lib/backup'
import { readHistory } from '@/lib/history'
import { DEFAULT_PREFERENCES, readPreferences, writePreferences } from '@/lib/preferences'
import { listLocalProfiles, saveLocalProfile, type Profile } from '@/lib/profiles'
import { readUserCharts, writeUserCharts, type UserChart } from '@/lib/userCharts'

function makeProfile(id: string, name: string, updatedAt: number): Profile {
  return {
    id,
    name,
    sizes: [],
    createdAt: 1000,
    updatedAt,
  }
}

function makeChart(id: string, brand: string, at: number): UserChart {
  return {
    id,
    brand,
    category: 'men',
    source: 'https://example.com/chart',
    rows: 'US 9 / EU 42.5 / UK 8',
    at,
  }
}

describe('backup', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('exports current profiles, custom charts, history, and preferences as JSON', () => {
    const profile = makeProfile('p1', 'Alex', 2000)
    const chart = makeChart('c1', 'Timberland', 3000)
    saveLocalProfile(profile)
    writeUserCharts([chart])
    writePreferences({ ...DEFAULT_PREFERENCES, theme: 'dark', lengthUnit: 'in' })
    window.localStorage.setItem(
      'footprint.measurements.v1',
      JSON.stringify([
        { id: 'm1', lengthMm: 265, widthMm: 95, foot: 'left', at: 4000, confidence: 'high' },
      ]),
    )

    const raw = exportBackupJson()
    const parsed = parseBackupJson(raw)

    expect(parsed.app).toBe('app.footprint.size')
    expect(parsed.version).toBe(1)
    expect(parsed.profiles).toEqual([profile])
    expect(parsed.userCharts).toEqual([chart])
    expect(parsed.history).toHaveLength(1)
    expect(parsed.history[0].lengthMm).toBe(265)
    expect(parsed.preferences?.theme).toBe('dark')
    expect(parsed.preferences?.lengthUnit).toBe('in')
  })

  it('rejects invalid JSON, non-object payloads, and backups from another app', () => {
    expect(() => parseBackupJson('{invalid')).toThrow(/not valid JSON/i)
    expect(() => parseBackupJson('null')).toThrow(/not recognized/i)
    expect(() =>
      parseBackupJson(JSON.stringify({ version: 1, app: 'other.app', profiles: [] })),
    ).toThrow(/not a Footprint backup/i)
    expect(() =>
      parseBackupJson(JSON.stringify({ version: 2, app: 'app.footprint.size', profiles: [] })),
    ).toThrow(/not a Footprint backup/i)
  })

  it('merges imported profiles and custom charts without losing existing items', () => {
    const existingProfile = makeProfile('existing-p', 'Marnie', 5000)
    const olderSharedProfile = makeProfile('shared-p', 'Old Name', 1000)
    const existingChart = makeChart('existing-c', 'Red Wing', 5000)
    const olderSharedChart = makeChart('shared-c', 'Old Brand', 1000)

    saveLocalProfile(existingProfile)
    saveLocalProfile(olderSharedProfile)
    writeUserCharts([existingChart, olderSharedChart])

    const incomingBackup: FootprintBackup = {
      version: 1,
      app: 'app.footprint.size',
      exportedAt: new Date().toISOString(),
      profiles: [
        makeProfile('shared-p', 'Updated Name', 6000),
        makeProfile('new-p', 'Jordan', 4000),
      ],
      userCharts: [
        makeChart('shared-c', 'Updated Brand', 6000),
        makeChart('new-c', 'Salomon', 4000),
      ],
      history: [
        { id: 'm-new', lengthMm: 272, widthMm: null, foot: 'right', at: 7000, confidence: 'medium' },
      ],
      preferences: {
        theme: 'dark',
        lengthUnit: 'in',
        defaultCategory: 'unisex',
        haptics: false,
      },
    }

    const counts = importBackupData(incomingBackup)
    expect(counts).toEqual({ profilesCount: 2, chartsCount: 2 })

    const profiles = listLocalProfiles()
    expect(profiles.map((p) => p.id)).toEqual(['shared-p', 'existing-p', 'new-p'])
    expect(profiles.find((p) => p.id === 'shared-p')?.name).toBe('Updated Name')
    expect(profiles.find((p) => p.id === 'existing-p')?.name).toBe('Marnie')

    const charts = readUserCharts()
    expect(charts.map((c) => c.id)).toEqual(['shared-c', 'existing-c', 'new-c'])
    expect(charts.find((c) => c.id === 'shared-c')?.brand).toBe('Updated Brand')
    expect(charts.find((c) => c.id === 'existing-c')?.brand).toBe('Red Wing')

    expect(readHistory()).toHaveLength(1)
    expect(readPreferences().theme).toBe('dark')
  })
})
