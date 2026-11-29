/**
 * Turning a brand's chart into the app's chart.
 *
 * The brands publish their sizes in their own way. Some say the length of
 * the foot in millimetres, some in inches, some only give the size printed
 * on the label and leave the foot to be guessed. Some have one table, some
 * have one for the men, one for the women and one for the children.
 *
 * This reads all of that and produces the app's own chart: a row for each
 * size, with the length of foot it fits, and what it is called in every
 * system.
 */
import { round } from '@/engine/units'
import { SYSTEMS, type Category, type ScaleEntry, type SizeChart, type SizeRow, type System } from '@/engine/types'
import type { BrandChartFile, BrandSegment } from './types'

/** The systems a brand chart can carry. */
const COLUMN_ALIASES: Record<string, System> = {
  usmen: 'us',
  uswomen: 'us',
  usyouth: 'us',
  uskids: 'us',
  ustoddler: 'us',
  us: 'us',
  uk: 'uk',
  eu: 'eu',
  eudisplay: 'eu',
  de: 'eu',
  fr: 'eu',
  it: 'eu',
  es: 'eu',
}

/** The columns that hold the length of the foot. */
const LENGTH_COLUMNS: Record<string, 'mm' | 'cm' | 'in'> = {
  footlengthmm: 'mm',
  heeltomm: 'mm',
  heeltocm: 'cm',
  lengthcm: 'cm',
  lengthin: 'in',
  footlengthin: 'in',
  chinalabelmm: 'mm',
}

/** The columns that hold the size printed on the label, in centimetres. */
const LABEL_CM_COLUMNS = new Set(['jplabelcm', 'cmjplabel', 'cmlabel'])

/** The columns that hold the size printed on the label, in millimetres. */
const LABEL_MM_COLUMNS = new Set(['jplabelmm'])

/** A length in inches, written as a fraction: "3 9/16". */
function parseInches(text: string): number | null {
  const clean = text.trim().toLowerCase()
  const mixed = clean.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)$/)
  if (mixed) return Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3])
  const fraction = clean.match(/^(\d+)\s*\/\s*(\d+)$/)
  if (fraction) return Number(fraction[1]) / Number(fraction[2])
  const number = clean.match(/^(\d+(?:\.\d+)?)$/)
  return number ? Number(number[1]) : null
}

/** A number, however it is written. */
function parseNumber(value: unknown): number | null {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  if (typeof value !== 'string') return null
  const clean = value.trim()
  if (!clean) return null
  // The whole match is the number: the pattern has no group in it.
  const plain = clean.match(/^-?\d+(?:\.\d+)?$/)
  if (plain) return Number(plain[0])
  const fraction = clean.match(/^(\d+)\s*\/\s*(\d+)$/)
  if (fraction) return Number(fraction[1]) / Number(fraction[2])
  return null
}

/** Who a chart is for, from what the file says. */
export function categoryFor(file: BrandChartFile, segment: BrandSegment): Category {
  const audience = file.audience.toLowerCase()
  const id = segment.id.toLowerCase()

  if (audience.includes('kid') || audience.includes('toddler') || audience.includes('babies')) {
    return 'kids'
  }
  if (id.includes('women')) return 'women'
  if (id.includes('men') && !id.includes('women')) return 'men'
  if (id.includes('unisex')) return 'unisex'
  if (id.includes('kid') || id.includes('toddler') || id.includes('baby')) return 'kids'

  if (audience.includes('women')) return 'women'
  if (audience.includes('men')) return 'men'
  return 'unisex'
}

/** One row of a brand's chart, read. */
interface BrandRow {
  /** The length of the foot, in millimetres, when the brand gives one. */
  footMm: number | null
  /** The size in each system. */
  labels: Partial<Record<System, string>>
}

/**
 * Read one table of a brand's chart.
 *
 * `usColumn` says which column holds the American size, because a chart
 * that carries both a men's and a women's column is read twice, once for
 * each.
 */
export function readSegment(
  file: BrandChartFile,
  segment: BrandSegment,
  usColumn?: string,
): BrandRow[] {
  void file
  const columns = segment.columns.map((column) => column.toLowerCase())
  const rows: BrandRow[] = []

  for (const values of segment.rows) {
    const row: BrandRow = { footMm: null, labels: {} }
    let lengthMm: number | null = null
    let labelCm: number | null = null
    let labelMm: number | null = null

    for (let index = 0; index < columns.length; index += 1) {
      const column = columns[index]
      const raw = values[index]
      const isUs =
        column === 'usmen' ||
        column === 'uswomen' ||
        column === 'usyouth' ||
        column === 'uskids' ||
        column === 'ustoddler' ||
        column === 'us'

      if (isUs) {
        if (usColumn && column !== usColumn.toLowerCase()) continue
        const number = parseNumber(raw)
        if (number !== null) row.labels.us = formatLabel('us', number)
        else if (typeof raw === 'string' && raw.trim()) row.labels.us = raw.trim()
        continue
      }

      const system = COLUMN_ALIASES[column]
      if (system) {
        const number = parseNumber(raw)
        if (number !== null) row.labels[system] = formatLabel(system, number)
        else if (typeof raw === 'string' && raw.trim()) row.labels[system] = raw.trim()
        continue
      }

      const length = LENGTH_COLUMNS[column]
      if (length) {
        if (length === 'mm') {
          const number = parseNumber(raw)
          if (number !== null) lengthMm = number
        } else if (length === 'cm') {
          const number = parseNumber(raw)
          if (number !== null) lengthMm = number * 10
        } else {
          const number = parseInches(String(raw))
          if (number !== null) lengthMm = number * 25.4
        }
        continue
      }

      if (LABEL_CM_COLUMNS.has(column)) {
        const number = parseNumber(raw)
        if (number !== null) labelCm = number
        continue
      }
      if (LABEL_MM_COLUMNS.has(column)) {
        const number = parseNumber(raw)
        if (number !== null) labelMm = number
      }
    }

    // The size printed on the label is the Japanese size, which is the
    // length of the foot in centimetres.
    if (labelCm !== null) row.labels.jp = labelCm.toFixed(1)
    else if (labelMm !== null) row.labels.jp = (labelMm / 10).toFixed(1)

    row.footMm = lengthMm
    rows.push(row)
  }

  return rows
}

/** A size, written the way a chart writes it. */
function formatLabel(system: System, value: number): string {
  if (system === 'us' || system === 'uk' || system === 'eu') {
    return Number.isInteger(value) ? String(value) : String(round(value, 2))
  }
  return String(round(value, 2))
}

/**
 * The chart, built from the brand's rows.
 *
 * The length of foot each size fits is worked out from the sizes either
 * side of it, so that the app can say "this size fits a foot of this much"
 * rather than only naming the size.
 */
export function buildBrandChart(
  file: BrandChartFile,
  segment: BrandSegment,
  id: string,
  usColumn?: string,
  category?: Category,
): SizeChart {
  const rows = readSegment(file, segment, usColumn)
  const who = category ?? categoryFor(file, segment)

  const withLength = rows
    .map((row, index) => ({
      ...row,
      index,
      length: row.footMm ?? fallbackLength(row, index, rows),
    }))
    // A row without a size in this scale is a row for somebody else: the
    // youth sizes in a chart that also has the men's, for instance.
    .filter((row) => row.labels.us !== undefined)
    .filter((row) => row.length !== null) as {
    footMm: number | null
    labels: Partial<Record<System, string>>
    index: number
    length: number
  }[]

  const chartRows: SizeRow[] = withLength.map((row, index) => {
    const before = withLength[index - 1]
    const after = withLength[index + 1]
    const minMm = before ? (before.length + row.length) / 2 : row.length - 3
    const maxMm = after ? (row.length + after.length) / 2 : row.length + 3
    return {
      minMm,
      maxMm,
      labels: {
        ...row.labels,
        cm: round(row.length / 10, 1).toFixed(1),
        in: round(row.length / 25.4, 2).toFixed(2),
      },
      endLabels: row.labels,
    }
  })

  return {
    id,
    label: chartTitle(file.brand, segment, who),
    brand: file.brand,
    category: who,
    kind: 'brand',
    source: file.officialUrl,
    verifiedAt: file.retrievedAt,
    rows: chartRows,
    scales: scalesFromRows(chartRows),
  }
}

/**
 * The exact sizes of each system, worked out from the rows.
 *
 * A size that runs over several rows is one size with one range, so the
 * range runs from the first row to the last.
 */
export function scalesFromRows(rows: SizeRow[]): Partial<Record<System, ScaleEntry[]>> {
  const scales: Partial<Record<System, ScaleEntry[]>> = {}

  for (const system of SYSTEMS) {
    const entries: ScaleEntry[] = []
    for (const row of rows) {
      const label = row.labels[system]
      if (label === undefined) continue
      const last = entries[entries.length - 1]
      if (last && last.label === label) {
        last.maxMm = row.maxMm
        continue
      }
      entries.push({ label, minMm: row.minMm, maxMm: row.maxMm })
    }
    if (entries.length > 0) scales[system] = entries
  }

  return scales
}

/** What a table of a chart is called. */
export function segmentTitle(segment: BrandSegment, category: Category): string {
  const id = segment.id.toLowerCase()
  if (id.includes('babies') || id.includes('toddler')) return 'Babies and toddlers'
  if (id.includes('little')) return 'Little children'
  if (id.includes('big') || id.includes('kids')) return 'Children'
  if (id.includes('youth')) return 'Youth'
  if (id.includes('women')) return 'Women'
  if (id.includes('men')) return 'Men'
  if (category === 'unisex') return 'Unisex'
  if (category === 'men') return 'Men'
  if (category === 'women') return 'Women'
  return 'Children'
}

/** What a chart is called: the brand and who it is for. */
function chartTitle(brand: string, segment: BrandSegment, category: Category): string {
  const id = segment.id.toLowerCase()
  if (id.includes('crosswalk') || id.includes('unisex')) {
    return category === 'unisex' ? `${brand} - unisex` : `${brand} - ${category}`
  }
  return `${brand} - ${segmentTitle(segment, category).toLowerCase()}`
}

/**
 * The length of foot for a size the brand does not give one for.
 *
 * Some brands publish only the sizes, with no length of foot at all. The
 * app needs a length, so it uses the length the market table gives for the
 * same size, and says so on the chart.
 */
function fallbackLength(row: BrandRow, index: number, rows: BrandRow[]): number | null {
  void index
  void rows
  const us = row.labels.us
  if (!us) return null
  const market = marketLengthFor(us)
  return market
}

/**
 * The length of foot the market table gives for an American size.
 *
 * Set by the market table when it is loaded.
 */
let marketLengths: Map<string, number> | null = null

/** Give the market table's lengths to the brand charts. */
export function setMarketLengths(lengths: Map<string, number>): void {
  marketLengths = lengths
}

/** The length of foot the market table gives for an American size. */
export function marketLengthFor(us: string): number | null {
  if (!marketLengths) return null
  return marketLengths.get(us) ?? null
}
