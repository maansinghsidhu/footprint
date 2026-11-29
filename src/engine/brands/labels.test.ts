import { describe, expect, it } from 'vitest'
import { ALL_BRAND_CHARTS, chartForBrand } from './index'
import { convertFootLength } from '../convert'

/**
 * A size is never NaN.
 *
 * A chart holds the size as text, and the text is turned into a number
 * before it is used. If that goes wrong the app shows "NaN" in the table of
 * sizes, which is worse than showing nothing.
 */
describe('every brand chart', () => {
  it('gives a real label for every system and every length', () => {
    const bad: string[] = []

    for (const chart of ALL_BRAND_CHARTS) {
      for (const mm of [200, 230, 250, 270, 290]) {
        const result = convertFootLength(chart, mm)
        for (const [system, label] of Object.entries(result.labels)) {
          if (typeof label !== 'string') continue
          if (/NaN|Infinity|undefined/i.test(label)) {
            bad.push(`${chart.id} ${system} at ${mm}mm gave "${label}"`)
          }
        }
      }
    }

    expect(bad).toEqual([])
  })

  it('has no NaN in the scales it publishes', () => {
    const bad: string[] = []

    for (const chart of ALL_BRAND_CHARTS) {
      for (const [system, entries] of Object.entries(chart.scales)) {
        for (const entry of entries ?? []) {
          if (/NaN|Infinity/i.test(entry.label)) {
            bad.push(`${chart.id} ${system} has the label "${entry.label}"`)
          }
          if (!Number.isFinite(entry.minMm) || !Number.isFinite(entry.maxMm)) {
            bad.push(`${chart.id} ${system} has the range ${entry.minMm} to ${entry.maxMm}`)
          }
        }
      }
    }

    expect(bad).toEqual([])
  })

  it('reads the sizes the brands publish', () => {
    // adidas publishes European sizes as text, some of them whole and some of
    // them with a third. Both have to come through as a size.
    const adidas = chartForBrand('adidas', 'men')
    expect(adidas).toBeDefined()
    const eu = adidas?.scales.eu ?? []
    expect(eu.length).toBeGreaterThan(0)
    expect(eu.every((entry) => !/NaN/i.test(entry.label))).toBe(true)
    // The first size adidas publishes for a man is a European 36.
    expect(eu[0]?.label).toBe('36')
  })
})
