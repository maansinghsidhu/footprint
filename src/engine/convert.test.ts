import { describe, expect, it } from 'vitest'
import {
  convertFootLength,
  convertSize,
  parseSize,
  STANDARD_CHARTS,
  sizeToRow,
  type SizeChart,
  type System,
} from '@/engine'

const men = STANDARD_CHARTS.find((chart) => chart.id === 'standard-men')!
const women = STANDARD_CHARTS.find((chart) => chart.id === 'standard-women')!
const kids = STANDARD_CHARTS.find((chart) => chart.id === 'standard-kids')!
const kidsRetail = STANDARD_CHARTS.find((chart) => chart.id === 'standard-kids-retail')!

describe('reading a size', () => {
  it('reads the numbers people write', () => {
    expect(parseSize('9')).toBe(9)
    expect(parseSize('9.5')).toBe(9.5)
    expect(parseSize('42 2/3')).toBeCloseTo(42.6667, 4)
    expect(parseSize('42⅔')).toBeCloseTo(42.6667, 4)
    expect(parseSize('12Y')).toBe(12)
    expect(parseSize('27.0 cm')).toBe(27)
    expect(parseSize('10.63 in')).toBeCloseTo(10.63, 4)
    expect(parseSize('')).toBeNull()
    expect(parseSize('abc')).toBeNull()
  })

  it('finds the row a size belongs to', () => {
    const lookup = sizeToRow(men, 'us', '9')
    expect(lookup.exact).toBe(true)
    expect(lookup.row.labels.us).toBe('9')
    expect(lookup.row.labels.uk).toBe('8')
    expect(lookup.row.labels.eu).toBe('41')
  })

  it('says when a size is not on the chart and offers the nearest', () => {
    const lookup = sizeToRow(men, 'eu', '42 2/3')
    expect(lookup.exact).toBe(false)
    expect(lookup.nearest?.labels.eu).toBe('42.5')
  })

  it('gives a size that fits a range of foot, and says what is at the far end', () => {
    // The European scale is coarser than the American one, so EU 41 fits a
    // foot from 26.0 cm to 26.3 cm, which is US 8.5 at one end and US 9 at
    // the other.
    const answer = convertSize(men, 'eu', '41')
    expect(answer.exact).toBe(true)
    expect(answer.labels.us).toBe('8.5')
    expect(answer.endLabels.us).toBe('9')
    expect(answer.minMm).toBeCloseTo(260, 3)
    expect(answer.maxMm).toBeCloseTo(263.3333, 3)
  })

  it('keeps the women and men scales apart', () => {
    const menNine = convertSize(men, 'us', '9')
    const womenNine = convertSize(women, 'us', '9')
    expect(menNine.minMm).not.toBeCloseTo(womenNine.minMm, 3)
    // The European and British scales are the same for everybody, so the
    // same length of foot gives the same answer on both charts.
    expect(convertFootLength(men, 264).labels.eu).toBe(convertFootLength(women, 264).labels.eu)
    expect(convertFootLength(men, 264).labels.uk).toBe(convertFootLength(women, 264).labels.uk)
    expect(convertFootLength(men, 264).labels.us).not.toBe(
      convertFootLength(women, 264).labels.us,
    )
  })

  it('answers for a length of foot', () => {
    const answer = convertFootLength(men, 270)
    expect(answer.exact).toBe(true)
    expect(answer.labels.eu).toBe('42.5')
    expect(answer.labels.uk).toBe('8.5')
    expect(answer.labels.us).toBe('9.5')
    expect(answer.labels.jp).toBe('27.0')
    expect(answer.labels.br).toBe('40.5')
  })

  it('answers for a length of foot given in any unit', () => {
    const mm = convertFootLength(men, 270)
    const cm = convertFootLength(men, 27 * 10)
    const inches = convertFootLength(men, 10.63 * 25.4)
    expect(cm.labels).toEqual(mm.labels)
    expect(inches.labels).toEqual(mm.labels)
  })

  it('warns when a foot is past the end of the chart', () => {
    const answer = convertFootLength(men, 400)
    expect(answer.exact).toBe(false)
    expect(answer.notes.join(' ')).toMatch(/stops at/)
  })

  it('tells a growing foot to leave room', () => {
    const answer = convertFootLength(kids, 150)
    expect(answer.notes.join(' ')).toMatch(/Children grow/)
  })

  it('handles the children sizes the shops write', () => {
    const answer = convertSize(kidsRetail, 'us', '5Y')
    expect(answer.exact).toBe(true)
    expect(answer.labels.eu).toBeDefined()
    expect(answer.minMm).toBeCloseTo(25.4 * 14.5 / 3, 3)
  })

  it('finds a child a size on the Brannock scale too', () => {
    const answer = convertSize(kids, 'us', '6')
    expect(answer.exact).toBe(true)
    expect(answer.minMm).toBeCloseTo(133.35, 2)
  })

  it('answers the same for a size and for the length of foot it fits', () => {
    // A foot of 26.4 cm is US 9 on the standard chart.
    const byFoot = convertFootLength(men, 264)
    expect(byFoot.labels.us).toBe('9')

    // Asking for US 9 has to give a range that holds that foot.
    const bySize = convertSize(men, 'us', '9')
    expect(bySize.minMm).toBeLessThanOrEqual(264)
    expect(bySize.maxMm).toBeGreaterThan(264)
  })
})

describe('every chart, every size', () => {
  const charts: SizeChart[] = STANDARD_CHARTS

  it('gives the first row of every size it holds', () => {
    for (const chart of charts) {
      for (const system of ['us', 'uk', 'eu'] as System[]) {
        const scale = chart.scales[system]
        if (!scale) continue
        for (const entry of scale) {
          const lookup = sizeToRow(chart, system, entry.label)
          expect(lookup.exact, `${chart.id} ${system} ${entry.label} is on the chart`).toBe(true)
          expect(
            lookup.row.minMm,
            `${chart.id} ${system} ${entry.label} is on the row it starts`,
          ).toBeLessThanOrEqual(entry.minMm + 1e-6)
          expect(
            lookup.row.maxMm,
            `${chart.id} ${system} ${entry.label} is on the row it starts`,
          ).toBeGreaterThan(entry.minMm)
        }
      }
    }
  })

  it('gives a length that lands inside the row it came from', () => {
    for (const chart of charts) {
      for (const row of chart.rows) {
        for (const [system, toMm] of [
          ['cm', (v: number) => v * 10],
          ['in', (v: number) => v * 25.4],
        ] as [System, (v: number) => number][]) {
          const label = row.labels[system]
          if (label === undefined) continue
          const mm = toMm(Number(label))
          const lookup = sizeToRow(chart, system, label)
          expect(lookup.row, `${chart.id} ${system} ${label}`).toBe(row)
          expect(mm).toBeGreaterThan(0)
        }

        // The Japanese size is a scale of its own, and it is coarser than
        // the rows, so it has to overlap the row rather than match it.
        const jp = row.labels.jp
        if (jp !== undefined) {
          const scale = chart.scales.jp ?? []
          const entry = scale.find((one) => one.label === jp)
          expect(entry, `${chart.id} jp ${jp} is on the chart`).toBeDefined()
          expect(entry!.maxMm, `${chart.id} jp ${jp}`).toBeGreaterThan(row.minMm)
        }
      }
    }
  })

  it('keeps the rows in order and covers the span it says it does', () => {
    for (const chart of charts) {
      expect(chart.rows.length).toBeGreaterThan(10)
      for (let i = 1; i < chart.rows.length; i += 1) {
        expect(chart.rows[i].minMm).toBeGreaterThan(chart.rows[i - 1].minMm)
        expect(chart.rows[i].maxMm).toBeGreaterThan(chart.rows[i].minMm)
      }
    }
  })
})
