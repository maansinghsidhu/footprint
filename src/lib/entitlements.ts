/**
 * What is unlocked.
 *
 * Everything is free today. When the paid tier comes back, this is the one
 * file that changes: the pages ask here instead of deciding for themselves.
 */
export interface Entitlements {
  /** The brand charts that are not in the pack everybody has. */
  brandPacks: boolean
  /** The same size in every brand, side by side. */
  crossBrand: boolean
  /** Adding a chart of your own, or correcting one. */
  customCharts: boolean
  /** Keeping the feet and the sizes of the people in the household. */
  profiles: boolean
}

export const ENTITLEMENTS: Entitlements = {
  brandPacks: true,
  crossBrand: true,
  customCharts: true,
  profiles: true,
}

/** The pack everybody has, whatever the tier. */
export const EVERYDAY_PACK = 'Everyday'
