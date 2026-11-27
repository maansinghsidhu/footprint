/**
 * Converting between the systems.
 *
 * Everything goes through the length of the foot. A size is looked up on the
 * chart, the chart gives the length of foot that size fits, and that length
 * is looked up again in whatever system the answer is wanted in. No step
 * ever converts a US size straight into a European one, because that is how
 * a converter ends up half a size out.
 *
 * There is one wrinkle the standards themselves have: the scales are not the
 * same size. A European 41 fits a foot from 26.0 cm to 26.7 cm, and that
 * range covers an American 8.5 at the short end and an American 9 at the
 * long end. So the answer to "what is EU 41 in US" is a range, and the app
 * says so rather than picking one.
 */
import { round } from './units'
import type { Conversion, Lookup, ScaleEntry, SizeChart, SizeRow, System } from './types'
import { SYSTEMS } from './types'
import { cmLabel, inchLabel } from './standards'

/**
 * The number in a size, however it is written.
 *
 * People write sizes as 9, as 9.5, as 42 2/3, as 42⅔ and as 12Y, and all
 * of them have to mean the same thing.
 */
export function parseSize(text: string): number | null {
  const clean = text
    .trim()
    .toLowerCase()
    .replace(/½/g, ' 1/2')
    .replace(/⅓/g, ' 1/3')
    .replace(/⅔/g, ' 2/3')
    .replace(/¼/g, ' 1/4')
    .replace(/¾/g, ' 3/4')
    .replace(/\bcm\b|\bmm\b|\binch(es)?\b|\bin\b|\bsz\b|\bsize\b/g, ' ')
    .trim()

  if (!clean) return null

  // A size written as a whole number and a fraction: 42 2/3.
  const mixed = clean.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)$/)
  if (mixed) return Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3])

  // A size written as a fraction: 2/3.
  const fraction = clean.match(/^(\d+)\s*\/\s*(\d+)$/)
  if (fraction) return Number(fraction[1]) / Number(fraction[2])

  // A size written as a decimal: 9.5.
  const decimal = clean.match(/^(\d+(?:\.\d+)?)$/)
  if (decimal) return Number(decimal[1])

  // A size with a letter on the end, such as 12Y.
  const withLetter = clean.match(/^(\d+(?:\.\d+)?)\s*[a-z]+$/)
  if (withLetter) return Number(withLetter[1])

  return null
}

/** The same as parseSize, but for a label that came from a chart. */
function labelNumber(label: string | undefined): number | null {
  if (label === undefined) return null
  return parseSize(label)
}

/**
 * The key a label is matched on.
 *
 * In the shops' children's scale 1Y and 1 are different sizes, so a label
 * with a letter on it is matched on the whole label. Everything else is
 * matched on the number, so 42 and 42 2/3 and 42.67 are all the same.
 */
export function labelKey(label: string): string {
  const clean = label.trim().toLowerCase().replace(/\s+/g, '')
  if (/^\d+(?:\.\d+)?[a-z]+$/.test(clean)) return clean
  const value = parseSize(clean)
  return value === null ? clean : String(round(value, 6))
}

/** The row that a length of foot falls in. */
export function rowForFootLength(chart: SizeChart, mm: number): SizeRow {
  const rows = chart.rows
  if (rows.length === 0) {
    return { minMm: mm, maxMm: mm, labels: {}, endLabels: {} }
  }
  for (const row of rows) {
    if (mm < row.maxMm) return row
  }
  // Past the end of the chart: the last row, which is the biggest it knows.
  return rows[rows.length - 1]
}

/** Whether a length of foot is inside the part of the chart that is covered. */
export function coversFootLength(chart: SizeChart, mm: number): boolean {
  const first = chart.rows[0]
  const last = chart.rows[chart.rows.length - 1]
  if (!first || !last) return false
  return mm >= first.minMm && mm <= last.maxMm
}

/**
 * The size a system gives a length of foot.
 *
 * This is exact: the scales are read, not guessed at.
 */
export function labelAt(chart: SizeChart, system: System, mm: number): string | undefined {
  if (system === 'cm') return cmLabel(mm)
  if (system === 'in') return inchLabel(mm)
  if (system === 'br') {
    const eu = labelAt(chart, 'eu', mm)
    if (eu === undefined) return undefined
    const value = labelNumber(eu)
    if (value === null) return undefined
    return String(round(value - 2, 6))
  }
  const scale = chart.scales[system]
  if (!scale) return undefined
  for (const entry of scale) {
    // A hair of slack, so that a length which is exactly on a boundary is
    // given the size that starts there.
    if (mm >= entry.minMm - 1e-6 && mm < entry.maxMm - 1e-6) return entry.label
  }
  return undefined
}

/** What every system calls a length of foot. */
export function labelsAtLength(
  chart: SizeChart,
  mm: number,
): Partial<Record<System, string>> {
  const labels: Partial<Record<System, string>> = {}
  for (const system of SYSTEMS) {
    const label = labelAt(chart, system, mm)
    if (label !== undefined) labels[system] = label
  }
  return labels
}

/**
 * The exact size on a scale that a label means.
 *
 * Brazil is the European size less two, so it is looked up in Europe.
 */
export function scaleEntryFor(
  chart: SizeChart,
  system: System,
  label: string,
): ScaleEntry | null {
  const value = parseSize(label)
  if (value === null) return null

  if (system === 'br') {
    const eu = round(value + 2, 6)
    const scale = chart.scales.eu
    if (!scale) return null
    for (const entry of scale) {
      const number = labelNumber(entry.label)
      if (number !== null && Math.abs(number - eu) < 1e-6) return entry
    }
    return null
  }

  const scale = chart.scales[system]
  if (!scale) return null

  const key = labelKey(label)
  for (const entry of scale) {
    if (labelKey(entry.label) === key) return entry
  }
  // Nothing with that exact label, so fall back to the number alone.
  for (const entry of scale) {
    const number = labelNumber(entry.label)
    if (number !== null && Math.abs(number - value) < 1e-6) return entry
  }
  return null
}

/**
 * The sizes on a scale that have the same number as this one but a
 * different name.
 *
 * The shops' children's scale has both a 5Y and a 5, and they are not the
 * same size, so the app has to be able to say so.
 */
export function alternativesFor(
  chart: SizeChart,
  system: System,
  label: string,
): string[] {
  const value = parseSize(label)
  if (value === null) return []
  if (system === 'cm' || system === 'in') return []
  const scale = chart.scales[system === 'br' ? 'eu' : system]
  if (!scale) return []

  const found = new Set<string>()
  for (const entry of scale) {
    const number = labelNumber(entry.label)
    if (number === null) continue
    if (Math.abs(number - (system === 'br' ? value + 2 : value)) > 1e-6) continue
    found.add(entry.label)
  }
  return [...found]
}

/**
 * The length of foot a size stands for, whether or not the chart has it.
 *
 * This is what makes the nearest size findable: a size that is not on the
 * chart still means a length of foot, and the size closest to that length
 * is the one to offer.
 */
export function targetLength(chart: SizeChart, system: System, value: number): number {
  switch (system) {
    case 'cm':
    case 'jp':
      return value * 10
    case 'in':
      return value * 25.4
    case 'br':
      return (value + 2 - 2) * (20 / 3)
    case 'eu':
      return (value - 2) * (20 / 3)
    case 'uk':
    case 'us': {
      // Find the nearest size on the scale and take where it starts.
      const scale = chart.scales[system]
      if (!scale) return 0
      let best = scale[0]
      let bestDistance = Infinity
      for (const entry of scale) {
        const number = labelNumber(entry.label)
        if (number === null) continue
        const distance = Math.abs(number - value)
        if (distance < bestDistance) {
          bestDistance = distance
          best = entry
        }
      }
      return best.minMm
    }
    default:
      return 0
  }
}

/**
 * Find the row for a size.
 *
 * When the size is not on the chart, the nearest one is used and the
 * answer says so.
 */
export function sizeToRow(chart: SizeChart, system: System, label: string): Lookup {
  const value = parseSize(label)
  if (value === null) {
    return { row: chart.rows[0], exact: false }
  }

  const entry = scaleEntryFor(chart, system, label)
  if (entry) {
    return { row: rowForFootLength(chart, entry.minMm), exact: true }
  }

  // Not on the chart. Find the closest row by the length of foot it fits.
  const wanted = targetLength(chart, system, value)
  let best = chart.rows[0]
  let bestDistance = Infinity
  for (const row of chart.rows) {
    const distance = Math.abs(row.minMm - wanted)
    if (distance < bestDistance) {
      bestDistance = distance
      best = row
    }
  }
  return { row: best, exact: false, nearest: best }
}

/**
 * The advice.
 *
 * It is short on purpose: the numbers are on the card, and the advice is
 * the part that needs a sentence.
 */
function notesFor(
  chart: SizeChart,
  system: System,
  label: string,
  lookup: Lookup,
  footMm: number | null,
  startLabels: Partial<Record<System, string>>,
  endLabels: Partial<Record<System, string>>,
): string[] {
  const notes: string[] = []

  if (!lookup.exact) {
    const nearest = lookup.nearest?.labels[system]
    notes.push(
      nearest
        ? `This chart has no ${system.toUpperCase()} ${label}. The nearest is ${nearest}.`
        : `This chart has no ${system.toUpperCase()} ${label}.`,
    )
    if (system === 'eu') {
      notes.push(
        'The standard chart uses whole and half European sizes. Brands that use thirds, such as 42 2/3, are in the brand charts.',
      )
    }
  }

  // The shops' children's scale has both a 5Y and a 5, and they are not the
  // same size, so a bare number is worth pointing out.
  const alternatives = alternativesFor(chart, system, label).filter(
    (other) => other !== startLabels[system],
  )
  if (alternatives.length > 0) {
    notes.push(`This chart also has ${alternatives.join(' and ')}, which is a different size.`)
  }

  // A size in a coarse scale covers a longer stretch of foot than the finer
  // ones do, so it is one size at one end and another at the other.
  const other = system === 'us' ? 'uk' : 'us'
  if (startLabels[other] !== undefined && startLabels[other] !== endLabels[other]) {
    notes.push(
      `This size covers a longer range of foot than the ${other.toUpperCase()} scale does, so it is ${startLabels[other]} at one end and ${endLabels[other]} at the other.`,
    )
  }

  if (footMm !== null) {
    const row = lookup.row
    const atTop = footMm > row.minMm + (row.maxMm - row.minMm) * 0.6
    if (atTop) {
      notes.push(
        'Your foot is at the top of this size, so the next size up gives more room. That is the usual advice for a longer foot or a growing one.',
      )
    }
    if (chart.category === 'kids') {
      notes.push('Children grow. A size with a little room in it lasts longer than one that fits exactly today.')
    }
  }

  return notes
}

/**
 * Convert a size into every other system.
 *
 * The chart decides what the sizes mean, so the same size can give
 * different answers on two charts, which is the point of the whole app.
 */
export function convertSize(chart: SizeChart, system: System, label: string): Conversion {
  const lookup = sizeToRow(chart, system, label)
  const value = parseSize(label)

  // A length of foot is answered by the row it falls in.
  if (system === 'cm' || system === 'in') {
    const mm = value === null ? 0 : value * (system === 'cm' ? 10 : 25.4)
    const row = lookup.row
    const inside = value !== null && coversFootLength(chart, mm)
    return {
      chart,
      input: { system, label: label.trim() },
      row,
      exact: inside,
      labels: row.labels,
      endLabels: row.endLabels,
      minMm: row.minMm,
      maxMm: row.maxMm,
      notes: inside
        ? []
        : [`This chart does not cover a foot of ${label} ${system === 'cm' ? 'centimetres' : 'inches'}.`],
    }
  }

  const entry = scaleEntryFor(chart, system, label)
  const minMm = entry ? entry.minMm : lookup.row.minMm
  const maxMm = entry ? entry.maxMm : lookup.row.maxMm

  const startLabels = labelsAtLength(chart, minMm)
  const endLabels = labelsAtLength(chart, maxMm - 1e-6)
  // The size that was asked for is the size, even where the scales differ.
  if (entry) startLabels[system] = entry.label

  return {
    chart,
    input: { system, label: label.trim() },
    row: lookup.row,
    exact: lookup.exact,
    labels: startLabels,
    endLabels,
    minMm,
    maxMm,
    notes: notesFor(
      chart,
      system,
      label,
      lookup,
      value === null ? null : targetLength(chart, system, value),
      startLabels,
      endLabels,
    ),
  }
}

/** The answer for a length of foot. */
export function convertFootLength(chart: SizeChart, mm: number): Conversion {
  const row = rowForFootLength(chart, mm)
  const inside = coversFootLength(chart, mm)
  const notes: string[] = []

  if (!inside) {
    const first = chart.rows[0]
    const last = chart.rows[chart.rows.length - 1]
    if (first && mm < first.minMm) {
      notes.push(`This chart starts at ${round(first.minMm / 10, 1)} cm, which is smaller than this foot.`)
    }
    if (last && mm > last.maxMm) {
      notes.push(`This chart stops at ${round(last.maxMm / 10, 1)} cm, which is smaller than this foot.`)
    }
  }

  const atTop = inside && mm > row.minMm + (row.maxMm - row.minMm) * 0.6
  if (atTop) {
    notes.push(
      'Your foot is at the top of this size, so the next size up gives more room. That is the usual advice for a longer foot or a growing one.',
    )
  }
  if (chart.category === 'kids') {
    notes.push('Children grow. A size with a little room in it lasts longer than one that fits exactly today.')
  }

  return {
    chart,
    input: { system: 'cm', label: `${round(mm / 10, 1)} cm` },
    row,
    exact: inside,
    labels: labelsAtLength(chart, mm),
    endLabels: row.endLabels,
    minMm: row.minMm,
    maxMm: row.maxMm,
    notes,
  }
}

/**
 * The length of foot a size fits on a chart.
 *
 * The brand charts in phase three are compared with this, which is how the
 * app finds out that one brand's 9 is a different length of foot from
 * another brand's 9.
 */
export function footRangeOf(
  chart: SizeChart,
  system: System,
  label: string,
): { minMm: number; maxMm: number } | null {
  const entry = scaleEntryFor(chart, system, label)
  if (!entry) return null
  return { minMm: entry.minMm, maxMm: entry.maxMm }
}

/** The size of every system for a length of foot, as a plain object. */
export function labelsForFootLength(
  chart: SizeChart,
  mm: number,
): Partial<Record<System, string>> {
  return labelsAtLength(chart, mm)
}

/** The sizes a chart holds, in order, for one system. */
export function sizesIn(chart: SizeChart, system: System): string[] {
  const scale = chart.scales[system]
  if (scale) return scale.map((entry) => entry.label)
  const seen = new Set<string>()
  for (const row of chart.rows) {
    const label = row.labels[system]
    if (label !== undefined) seen.add(label)
  }
  return [...seen]
}
