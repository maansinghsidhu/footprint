/**
 * The market table.
 *
 * This is the conversion table the shops use: the American, British and
 * European sizes and the length of foot they fit. Zappos publishes it, and
 * it is the base every brand's chart is close to.
 *
 * It is also the answer for the brands whose own charts are not in the app
 * yet: the number is right for most of them, and the app says which it is
 * using and why.
 */
import { round } from '@/engine/units'
import type { Category, SizeChart, SizeRow } from '@/engine/types'
import { scalesFromRows } from '@/engine/brands/read'
import market from './market.json'

/** One table of the market table. */
interface MarketTable {
  eur: string[]
  in: string[]
  usac: string[]
  uk: string[]
  cm: string[]
}

/** The table as it was fetched. */
interface MarketFile {
  source: {
    title: string
    url: string
    retrievedAt: string
    note: string
  }
  tables: Record<string, MarketTable>
}

const file = market as unknown as MarketFile

/** The number at the start of a value: "40-41" is 40. */
function leadingNumber(value: string): number | null {
  const clean = value.trim()
  const match = clean.match(/^(\d+(?:\.\d+)?)/)
  return match ? Number(match[1]) : null
}

/** A size, written the way a chart writes it. */
function label(value: number): string {
  return Number.isInteger(value) ? String(value) : String(round(value, 2))
}

/**
 * Build one chart from a table of the market table.
 */
function buildChart(
  id: string,
  title: string,
  category: Category,
  table: MarketTable,
): SizeChart {
  const lengths = table.cm
    .map((value) => Number(value))
    .filter((value) => Number.isFinite(value))
    .map((value) => value * 10)

  const rows: SizeRow[] = lengths.map((lengthMm, index) => {
    const before = lengths[index - 1]
    const after = lengths[index + 1]
    const minMm = before !== undefined ? (before + lengthMm) / 2 : lengthMm - 3
    const maxMm = after !== undefined ? (lengthMm + after) / 2 : lengthMm + 3

    const us = leadingNumber(table.usac[index] ?? '')
    const uk = leadingNumber(table.uk[index] ?? '')
    const eu = leadingNumber(table.eur[index] ?? '')

    const labels: SizeRow['labels'] = {
      cm: round(lengthMm / 10, 1).toFixed(1),
      in: round(lengthMm / 25.4, 2).toFixed(2),
      jp: round(lengthMm / 10, 1).toFixed(1),
    }
    if (us !== null) labels.us = label(us)
    if (uk !== null) labels.uk = label(uk)
    if (eu !== null) labels.eu = label(eu)

    return { minMm, maxMm, labels, endLabels: labels }
  })

  return {
    id,
    label: title,
    brand: 'The market table',
    category,
    kind: 'brand',
    source: file.source.url,
    verifiedAt: file.source.retrievedAt,
    rows,
    scales: scalesFromRows(rows),
  }
}

/** The market charts: men, women and children. */
export const MARKET_CHARTS: SizeChart[] = [
  buildChart('market-unisex', 'The market table - unisex', 'unisex', file.tables.menstable),
  buildChart('market-men', 'The market table - men', 'men', file.tables.menstable),
  buildChart('market-women', 'The market table - women', 'women', file.tables.womenstable),
  buildChart(
    'market-kids',
    'The market table - children',
    'kids',
    file.tables.bigkidstable ?? file.tables.littlekidstable,
  ),
]

/** Where the market table came from. */
export const MARKET_SOURCE = file.source

/**
 * The length of foot the market table gives for an American size.
 *
 * The brand charts that do not publish a length of foot use this, and the
 * app says so on the chart.
 */
export function marketLengths(): Map<string, number> {
  const lengths = new Map<string, number>()
  for (const table of [file.tables.menstable, file.tables.womenstable]) {
    if (!table) continue
    table.cm.forEach((value, index) => {
      const us = leadingNumber(table.usac[index] ?? '')
      const cm = Number(value)
      if (us === null || !Number.isFinite(cm)) return
      if (!lengths.has(String(us))) lengths.set(String(us), cm * 10)
    })
  }
  return lengths
}
