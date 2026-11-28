/**
 * The charts a person adds themselves.
 *
 * A brand's chart is on its own website, and the app cannot read it without
 * a browser. So the person who knows the chart can put it in: the sizes,
 * the link it came from, and a photograph of the label or the chart if they
 * have one.
 *
 * The charts are kept on the phone first, and in the cloud when there is an
 * account to keep them in.
 *
 * The cloud half is in `userCharts-cloud.ts`, so that this file stays a
 * plain set of functions and can be tested without a browser.
 */
import { type Category, type SizeChart, type SizeRow } from '@/engine'
import { scalesFromRows } from '@/engine/brands/read'

/** One chart a person added. */
export interface UserChart {
  /** A number of its own, so the list can be put in order. */
  id: string
  /** The brand's name. */
  brand: string
  /** Who the chart is for. */
  category: Category
  /** The address the chart came from. */
  source: string
  /** The rows, as they were typed. */
  rows: string
  /** When it was added. */
  at: number
  /** A photograph of the label or the chart, as a data address. */
  photo?: string
}

const KEY = 'footprint.charts.v1'

/** Read the charts from the phone. */
export function readUserCharts(): UserChart[] {
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (entry): entry is UserChart =>
        typeof entry === 'object' && entry !== null && typeof (entry as UserChart).brand === 'string',
    )
  } catch {
    return []
  }
}

/** Keep the charts on the phone. */
export function writeUserCharts(charts: UserChart[]): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(charts))
  } catch {
    // A phone with no room left is still a phone that works.
  }
}

/**
 * Combine the charts on this device with the ones in the cloud.
 *
 * The copy that was added most recently wins.
 */
export function mergeUserCharts(local: UserChart[], cloud: UserChart[]): UserChart[] {
  const byId = new Map<string, UserChart>()
  for (const chart of local) byId.set(chart.id, chart)
  for (const chart of cloud) {
    const existing = byId.get(chart.id)
    if (!existing || chart.at >= existing.at) byId.set(chart.id, chart)
  }
  return [...byId.values()].sort((a, b) => b.at - a.at)
}

/**
 * A row of a chart, as a person writes it.
 *
 * "US 9 / EU 42.5 / UK 8" and "9, 42.5, 8" both mean the same thing, and
 * a length of foot can be written as "27 cm" or "270 mm".
 */
export interface ParsedRow {
  us?: string
  uk?: string
  eu?: string
  jp?: string
  cm?: number
}

/** Read the rows a person typed. */
export function parseUserRows(text: string): { rows: ParsedRow[]; bad: string[] } {
  const rows: ParsedRow[] = []
  const bad: string[] = []

  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed) continue

    const parts = trimmed
      .split(/\s*[/|]\s*|\s*,\s*/)
      .map((part) => part.trim())
      .filter(Boolean)

    const row: ParsedRow = {}
    let understood = false

    for (const part of parts) {
      const match = part.match(/^([a-z]{2,4})\.?\s*[:=]?\s*(.+)$/i)
      const key = (match?.[1] ?? '').toLowerCase()
      const value = (match?.[2] ?? part).trim()

      switch (key) {
        case 'us':
        case 'usa':
        case 'usm':
          row.us = value
          understood = true
          break
        case 'uk':
        case 'gb':
          row.uk = value
          understood = true
          break
        case 'eu':
        case 'de':
          row.eu = value
          understood = true
          break
        case 'jp':
        case 'cm':
        case 'jpn':
          row.jp = value
          understood = true
          break
        default:
          break
      }

      // A length of foot, written as "27 cm" or "270 mm".
      const length = part.match(/^(\d+(?:\.\d+)?)\s*(cm|mm)$/i)
      if (length) {
        const value2 = Number(length[1])
        row.cm = length[2].toLowerCase() === 'mm' ? value2 / 10 : value2
        understood = true
      }
    }

    if (!understood) {
      bad.push(trimmed)
      continue
    }
    rows.push(row)
  }

  return { rows, bad }
}

/**
 * The chart a person's rows make.
 *
 * A row without a length of foot takes the length the market table gives
 * for that American size, and the chart says so.
 */
export function buildUserChart(chart: UserChart, market: SizeChart): SizeChart {
  const { rows } = parseUserRows(chart.rows)

  const marketScale = market.scales.us ?? []
  const lengthOf = (us: string | undefined): number | null => {
    if (!us) return null
    for (const entry of marketScale) {
      if (entry.label === us) return (entry.minMm + entry.maxMm) / 2
    }
    return null
  }

  const lengths = rows.map((row) =>
    row.cm !== undefined ? row.cm * 10 : lengthOf(row.us),
  )

  const built: SizeRow[] = rows.map((row, index) => {
    const labels: SizeRow['labels'] = {}
    if (row.us !== undefined) labels.us = row.us
    if (row.uk !== undefined) labels.uk = row.uk
    if (row.eu !== undefined) labels.eu = row.eu
    if (row.jp !== undefined) labels.jp = row.jp
    const length = lengths[index]
    if (length !== null && length !== undefined) {
      labels.cm = (length / 10).toFixed(1)
      labels.in = (length / 25.4).toFixed(2)
    }
    return { minMm: length ?? 0, maxMm: length ?? 0, labels, endLabels: labels }
  })

  const withLength = built.filter((row) => row.minMm > 0)

  return {
    id: `user-${chart.id}`,
    label: `${chart.brand} - added by you`,
    brand: chart.brand,
    category: chart.category,
    kind: 'brand',
    source: chart.source,
    verifiedAt: new Date(chart.at).toISOString().slice(0, 10),
    rows: withLength,
    scales: scalesFromRows(withLength),
  }
}
