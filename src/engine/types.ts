/**
 * The vocabulary.
 *
 * A chart is a ladder of sizes, ordered by the length of the foot they fit.
 * Everything in the app is expressed in millimetres of foot length, because
 * that is the one number every system agrees on, and it is the number the
 * camera measures.
 */

/** Who a chart is for. */
export type Category = 'men' | 'women' | 'kids' | 'unisex'

/**
 * The size systems the app knows.
 *
 * The order is the order they are shown in: the ones people say out loud
 * first, then the ones a chart in another country uses.
 */
export type System = 'us' | 'uk' | 'eu' | 'cm' | 'in' | 'br' | 'jp'

export const SYSTEMS: System[] = ['us', 'uk', 'eu', 'cm', 'in', 'br', 'jp']

/** How each system is written in the interface. */
export const SYSTEM_LABELS: Record<System, string> = {
  us: 'US',
  uk: 'UK',
  eu: 'EU',
  cm: 'cm',
  in: 'in',
  br: 'BR',
  jp: 'JP',
}

/** A longer name, for the places where the short one is too short. */
export const SYSTEM_NAMES: Record<System, string> = {
  us: 'United States',
  uk: 'United Kingdom',
  eu: 'European',
  cm: 'Centimetres of foot length',
  in: 'Inches of foot length',
  br: 'Brazilian',
  jp: 'Japanese (Mondopoint)',
}

/**
 * One size on a scale, and the length of foot it fits.
 *
 * The scales are exact. A European 41 fits a foot from 260 mm to 266.67 mm,
 * whatever row it happens to sit on.
 */
export interface ScaleEntry {
  /** What the size is called. */
  label: string
  /** The shortest foot it fits, in millimetres. */
  minMm: number
  /** The longest foot it fits, in millimetres. */
  maxMm: number
}

/**
 * One row of a chart.
 *
 * The rows are the sizes of the chart's own scale. Each row carries what
 * every other system calls that size at the start of the row, and what it
 * calls it at the end, because the scales are not the same size: a
 * European size covers a longer stretch of foot than an American one.
 */
export interface SizeRow {
  /** The shortest foot this row fits, in millimetres. */
  minMm: number
  /** The longest foot this row fits, in millimetres. The next row starts here. */
  maxMm: number
  /** What the size is called in each system, at the start of the row. */
  labels: Partial<Record<System, string>>
  /** What the size is called in each system, at the end of the row. */
  endLabels: Partial<Record<System, string>>
}

/**
 * A ladder of sizes for one brand or one standard.
 *
 * A brand chart in phase three is the same shape as a standard chart, which
 * is why the converter does not need to know which is which.
 */
export interface SizeChart {
  /** The identifier used in the URL and in the saved profiles. */
  id: string
  /** The name shown to the user. */
  label: string
  /** The brand the chart belongs to, or "Standard". */
  brand: string
  /** Who the chart is for. */
  category: Category
  /** Whether the chart is the standard or a brand's own. */
  kind: 'standard' | 'brand'
  /** Where the numbers came from. */
  source: string
  /** The day the numbers were last checked, as YYYY-MM-DD. */
  verifiedAt: string
  /** The rows, ordered from the shortest foot to the longest. */
  rows: SizeRow[]
  /**
   * The exact sizes of each stepping system, with the length of foot each
   * one fits.
   */
  scales: Partial<Record<System, ScaleEntry[]>>
  /**
   * True when the chart was made up from the standard because the brand's own
   * table could not be read. The interface says so when it is shown.
   */
  estimated?: boolean
}

/** What happens when a size is looked up. */
export interface Lookup {
  /** The row the size belongs to. */
  row: SizeRow
  /** False when the size is not on this chart and the nearest one was used. */
  exact: boolean
  /** The row that would have been used if there was an exact one. */
  nearest?: SizeRow
}

/** A size the user gave, and where it came from. */
export interface SizeInput {
  chartId: string
  system: System
  label: string
}

/** The answer: every system, the foot length the size fits, and any advice. */
export interface Conversion {
  /** The chart the answer came from. */
  chart: SizeChart
  /** What the user asked for. */
  input: { system: System; label: string }
  /** The row that answers the question. */
  row: SizeRow
  /** Whether the size was on the chart. */
  exact: boolean
  /** What the size is called in every system. */
  labels: Partial<Record<System, string>>
  /**
   * What the size is called in every system at the far end of its range.
   *
   * The European scale is coarser than the American one, so one European
   * size can be two American sizes, and this is what the other one is.
   */
  endLabels: Partial<Record<System, string>>
  /** The shortest foot the size fits. */
  minMm: number
  /** The longest foot the size fits. */
  maxMm: number
  /** Plain English notes, such as why the size was not exact. */
  notes: string[]
}
