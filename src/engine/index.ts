/**
 * The engine.
 *
 * No React and no Firebase in here. The calculation is the part of the app
 * that has to be right, so it is the part with the most tests, and it is
 * the part that can be tested without a browser.
 */
export type {
  Category,
  Conversion,
  Lookup,
  SizeChart,
  SizeInput,
  SizeRow,
  System,
} from './types'
export { SYSTEMS, SYSTEM_LABELS, SYSTEM_NAMES } from './types'

export {
  formatIn,
  formatMm,
  formatSize,
  mmToCm,
  mmToIn,
  cmToMm,
  inToMm,
  round,
  MM_PER_INCH,
  MM_PER_CM,
} from './units'

export {
  ANGLO_STEP_MM,
  EU_STEP_MM,
  STANDARD_SOURCE,
  STANDARD_SPECS,
  STANDARD_VERIFIED_AT,
  brLabel,
  cmLabel,
  inchLabel,
} from './standards'

export {
  euLadder,
  jpLadder,
  ukAdultLadder,
  ukKidsLadder,
  usKidsBrannockLadder,
  usKidsRetailSmallLadder,
  usKidsRetailYLadder,
  usMenLadder,
  usWomenLadder,
} from './standards'

export {
  buildChart,
  CHARTS,
  STANDARD_CHARTS,
  chartById,
  chartsForCategory,
} from './charts'

export {
  ALL_BRAND_CHARTS,
  BRAND_CHARTS,
  BRAND_DATA_SOURCE,
  MARKET_CHARTS,
} from './brands/index'

export {
  BRANDS,
  PACKS,
  brandById,
  brandsInPack,
  brandsWithTheirOwnChart,
} from './brands/list'
export type { BrandEntry, PackId } from './brands/list'

export { MARKET_SOURCE, marketLengths } from './market'
export { chartForBrand } from './brands/index'

export {
  alternativesFor,
  convertFootLength,
  convertSize,
  coversFootLength,
  footRangeOf,
  labelAt,
  labelKey,
  labelsAtLength,
  labelsForFootLength,
  parseSize,
  rowForFootLength,
  scaleEntryFor,
  sizeToRow,
  sizesIn,
  targetLength,
} from './convert'
