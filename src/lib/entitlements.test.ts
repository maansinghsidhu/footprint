import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  ENTITLEMENTS,
  EVERYDAY_PACK,
  TIER_PREVIEW_STORAGE_KEY,
  entitlementsForTier,
  readStoredTierPreview,
  writeStoredTierPreview,
} from './entitlements'

describe('entitlements', () => {
  const store = new Map<string, string>()

  beforeEach(() => {
    store.clear()
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v)
      },
      removeItem: (k: string) => {
        store.delete(k)
      },
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('defaults to pro preview with all features unlocked', () => {
    expect(ENTITLEMENTS).toEqual({
      tier: 'pro',
      brandPacks: true,
      crossBrand: true,
      customCharts: true,
      profiles: true,
    })
    expect(EVERYDAY_PACK).toBe('lifestyle')
    expect(readStoredTierPreview()).toBe('pro')
  })

  it('locks specialty packs, cross-brand matrix, custom charts, and profiles in free preview', () => {
    expect(entitlementsForTier('free')).toEqual({
      tier: 'free',
      brandPacks: false,
      crossBrand: false,
      customCharts: false,
      profiles: false,
    })
  })

  it('persists and reads tier preview selection', () => {
    writeStoredTierPreview('free')
    expect(store.get(TIER_PREVIEW_STORAGE_KEY)).toBe('free')
    expect(readStoredTierPreview()).toBe('free')
    writeStoredTierPreview('pro')
    expect(readStoredTierPreview()).toBe('pro')
  })
})
