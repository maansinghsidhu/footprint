/**
 * A brand's own size chart, as it was read from the brand.
 *
 * The files are the ones the Stride project transcribed from the brands'
 * own size pages. Nothing here is a guess: each file says where it came
 * from, when it was read, and what every one of its columns means.
 */

/** One part of a chart: the men, the women, the children, the toddlers. */
export interface BrandSegment {
  /** What part of the range this is. */
  id: string
  /** The columns, in order. */
  columns: string[]
  /** The rows, in order. */
  rows: unknown[][]
  /** The ages this part is for, when the brand says. */
  ageGuidance?: string
}

/** A chart, as the brand published it. */
export interface BrandChartFile {
  schemaVersion: number
  datasetType: string
  /** The brand's name, as the brand writes it. */
  brand: string
  /** The brand's short name, for the app's own use. */
  brandId: string
  /** Who the chart is for. */
  audience: string
  /** The market the chart was read from. */
  market?: string
  /** The day it was read. */
  retrievedAt: string
  /** Where it was read from. */
  officialUrl: string
  /** What each column means. */
  measurementMeaning?: Record<string, string>
  /** Anything the brand says that a user needs to know. */
  warning?: string
  /** The columns, when the chart is one table. */
  columns?: string[]
  /** The rows, when the chart is one table. */
  rows?: unknown[][]
  /** The tables, when the chart is several. */
  segments?: BrandSegment[]
}

/** Where the charts came from, and under what licence. */
export const BRAND_DATA_SOURCE = {
  title: 'Brand size charts transcribed by the Stride project',
  url: 'https://github.com/274335390/stride-metric',
  licence: 'MIT',
  note: 'Each chart was read from the brand\'s own size page, and says which one and when.',
}
