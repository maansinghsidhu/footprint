/**
 * What is unlocked.
 *
 * Everything is free in the default Pro preview so users get the full
 * converter, brand charts, cross-brand matrix, and household profiles out of
 * the box, while a runtime preview toggle on the Account screen lets Free vs
 * Pro gating be tested locally without Google Play Billing.
 */
export type TierPreview = 'pro' | 'free'

export interface Entitlements {
  tier: TierPreview
  /** The brand charts that are not in the everyday pack. */
  brandPacks: boolean
  /** The same size in every brand, side by side. */
  crossBrand: boolean
  /** Adding a chart of your own, or correcting one. */
  customCharts: boolean
  /** Keeping the feet and the sizes of the people in the household. */
  profiles: boolean
}

export const TIER_PREVIEW_STORAGE_KEY = 'fp.tierPreview.v1'

export const ENTITLEMENTS_BY_TIER: Record<TierPreview, Entitlements> = {
  pro: {
    tier: 'pro',
    brandPacks: true,
    crossBrand: true,
    customCharts: true,
    profiles: true,
  },
  free: {
    tier: 'free',
    brandPacks: false,
    crossBrand: false,
    customCharts: false,
    profiles: false,
  },
}

export const ENTITLEMENTS: Entitlements = ENTITLEMENTS_BY_TIER.pro

/** The pack everybody has, whatever the tier. */
export const EVERYDAY_PACK = 'lifestyle'

export function readStoredTierPreview(): TierPreview {
  try {
    if (typeof localStorage === 'undefined') return 'pro'
    return localStorage.getItem(TIER_PREVIEW_STORAGE_KEY) === 'free' ? 'free' : 'pro'
  } catch {
    return 'pro'
  }
}

export function writeStoredTierPreview(tier: TierPreview): void {
  try {
    if (typeof localStorage === 'undefined') return
    localStorage.setItem(TIER_PREVIEW_STORAGE_KEY, tier)
  } catch {
    /* storage can be unavailable in private mode - not fatal */
  }
}

export function entitlementsForTier(tier: TierPreview): Entitlements {
  return ENTITLEMENTS_BY_TIER[tier]
}
