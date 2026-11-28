/**
 * Building a chart out of the rules.
 *
 * A chart has one scale of its own, the scale it is published in, and the
 * other scales beside it. The rows of the chart are the sizes of its own
 * scale. Every other system is read off those rows, so the chart says the
 * same thing as the rules it was built from.
 *
 * Each system also keeps a scale of its own, with the exact length of foot
 * each size fits. That is what lets the app say that a European 41 fits
 * from 26.0 cm to 26.7 cm, which is an American 8.5 at one end and an
 * American 9 at the other.
 */
import { round } from './units'
import type { ScaleEntry, SizeChart, SizeRow, System } from './types'
import {
  type ChartSpec,
  type Ladder,
  type LadderSlot,
  STANDARD_SPECS,
  brLabel,
  cmLabel,
  inchLabel,
  jpLadder,
  ladderLabel,
} from './standards'
import { ALL_BRAND_CHARTS } from './brands/index'

/** The size a ladder gives for a length of foot, and the ladder that gave it. */
function sizeAt(ladder: Ladder, mm: number): { ladder: Ladder; size: number } | null {
  const size = ladder.sizeAt(mm)
  return size === null ? null : { ladder, size }
}

/** The size a slot gives for a length of foot. */
function slotSizeAt(slot: LadderSlot, mm: number): { ladder: Ladder; size: number } | null {
  const found = sizeAt(slot.primary, mm)
  if (found) return found
  return slot.fallback ? sizeAt(slot.fallback, mm) : null
}

/**
 * The exact sizes of one system, with the length of foot each one fits.
 *
 * A slot with a fallback carries both ladders: the second one takes over
 * where the first one runs out, and the two do not overlap.
 */
function buildScale(slot: LadderSlot, span: { minMm: number; maxMm: number }): ScaleEntry[] {
  const entries: ScaleEntry[] = []

  for (const ladder of [slot.primary, slot.fallback]) {
    if (!ladder) continue
    for (let size = ladder.min; size <= ladder.max + 1e-9; size += ladder.step) {
      const minMm = ladder.boundary(round(size, 6))
      const maxMm = ladder.boundary(round(size + ladder.step, 6))
      if (minMm === null || maxMm === null) continue
      if (maxMm <= minMm) continue
      if (maxMm <= span.minMm || minMm >= span.maxMm) continue
      // The chart only covers part of the scale, so a size is trimmed to
      // what the chart actually knows.
      const from = Math.max(minMm, span.minMm)
      const to = Math.min(maxMm, span.maxMm)
      if (to <= from) continue
      // The fallback only fills in what the first ladder does not cover.
      if (entries.length > 0 && from < entries[entries.length - 1].maxMm) continue
      entries.push({ label: ladderLabel(ladder, size), minMm: from, maxMm: to })
    }
  }

  return entries
}

/** What every system calls a length of foot. */
function labelsAt(spec: ChartSpec, mm: number): Partial<Record<System, string>> {
  const labels: Partial<Record<System, string>> = {}

  for (const slot of spec.ladders) {
    const found = slotSizeAt(slot, mm)
    if (found) labels[slot.primary.system] = ladderLabel(found.ladder, found.size)
  }

  for (const system of spec.derived) {
    switch (system) {
      case 'cm':
        labels.cm = cmLabel(mm)
        break
      case 'in':
        labels.in = inchLabel(mm)
        break
      case 'br':
        labels.br = brLabel(mm) ?? undefined
        break
        case 'jp':
          // Japan is the length of the foot in centimetres, to a half.
          labels.jp = (Math.floor((mm + 1e-6) / 5) / 2).toFixed(1)
          break
      default:
        break
    }
  }

  return labels
}

/**
 * Build the chart.
 */
export function buildChart(spec: ChartSpec): SizeChart {
  const rows: SizeRow[] = []
  const primary = spec.primary

  for (let size = primary.min; size <= primary.max + 1e-9; size += primary.step) {
    const start = primary.boundary(round(size, 6))
    // The last size on the scale has no size after it, so the row runs to
    // the end of the chart.
    const end = primary.boundary(round(size + primary.step, 6)) ?? spec.span.maxMm
    if (start === null) continue
    if (end <= start) continue
    if (end <= spec.span.minMm || start >= spec.span.maxMm) continue

    // The first row starts where the chart starts, which may be a little
    // after the size does, because another scale starts there.
    const minMm = start < spec.span.minMm ? spec.span.minMm : start
    const maxMm = end > spec.span.maxMm ? spec.span.maxMm : end
    if (maxMm - minMm < 1e-6) continue

    rows.push({
      minMm,
      maxMm,
      labels: labelsAt(spec, minMm),
      endLabels: labelsAt(spec, maxMm - 1e-6),
    })
  }

  const scales: Partial<Record<System, ScaleEntry[]>> = {}
  for (const slot of spec.ladders) {
    scales[slot.primary.system] = buildScale(slot, spec.span)
  }
  scales.jp = buildScale({ primary: jpLadder }, spec.span)

  return {
    id: spec.id,
    label: spec.label,
    brand: spec.brand,
    category: spec.category,
    kind: spec.kind,
    source: spec.source,
    verifiedAt: spec.verifiedAt,
    rows,
    scales,
    ...(spec.estimated ? { estimated: true } : {}),
  }
}

/** The standard charts, built. */
export const STANDARD_CHARTS: SizeChart[] = STANDARD_SPECS.map(buildChart)

/**
 * Every chart the app knows about.
 *
 * The standard ones, and the brands' own, and the market table the brands
 * without their own chart use.
 */
export const CHARTS: SizeChart[] = [...STANDARD_CHARTS, ...ALL_BRAND_CHARTS]

/** Find a chart by its identifier. */
export function chartById(id: string): SizeChart | undefined {
  return CHARTS.find((chart) => chart.id === id)
}

/** The charts for one person, in the order they are offered. */
export function chartsForCategory(category: string): SizeChart[] {
  return CHARTS.filter((chart) => chart.category === category)
}
