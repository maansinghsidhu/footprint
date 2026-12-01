import { describe, expect, it } from 'vitest'
import {
  ALL_BRAND_CHARTS,
  BRAND_CHARTS,
  BRANDS,
  MARKET_CHARTS,
  STANDARD_CHARTS,
  brandsWithTheirOwnChart,
  chartForBrand,
  convertFootLength,
  convertSize,
  parseSize,
  sizeToRow,
} from '@/engine'

/**
 * The brand charts.
 *
 * These are the charts the brands publish, read from the brands' own size
 * pages. The claims here are that the numbers are in the files as they were
 * read, that the rows are in order, and that at least two brands really do
 * disagree about the same size.
 */
describe("the brands' charts", () => {
  it('has charts for the brands it says it has', () => {
    expect(BRAND_CHARTS.length).toBeGreaterThan(15)

    for (const brand of brandsWithTheirOwnChart()) {
      const chart = chartForBrand(brand.chartPrefix, brand.category)
      expect(chart, `${brand.name} ${brand.category} is in the app`).toBeDefined()
      expect(chart!.source, `${brand.name} has a source`).toMatch(/^https?:\/\//)
    }
  })

  it('knows a hundred brands', () => {
    expect(BRANDS.length).toBeGreaterThanOrEqual(100)
    const names = new Set(BRANDS.map((brand) => brand.id))
    expect(names.size).toBe(BRANDS.length)
  })

  it('gives every brand a chart that exists', () => {
    for (const brand of BRANDS) {
      const chart = chartForBrand(brand.chartPrefix, brand.category)
      expect(chart, `${brand.name} uses ${brand.chartPrefix}`).toBeDefined()
    }
  })

  it('keeps the rows in order and gives every row a length of foot', () => {
    for (const chart of BRAND_CHARTS) {
      expect(chart.rows.length, chart.id).toBeGreaterThan(0)

      for (let i = 0; i < chart.rows.length; i += 1) {
        const row = chart.rows[i]
        expect(row.maxMm, `${chart.id} row ${i}`).toBeGreaterThan(row.minMm)
        expect(row.labels.cm, `${chart.id} row ${i} has a length`).toBeDefined()
        expect(row.labels.us, `${chart.id} row ${i} has a size`).toBeDefined()
        if (i > 0) {
          expect(row.minMm, `${chart.id} row ${i} follows the last`).toBeGreaterThan(
            chart.rows[i - 1].minMm,
          )
        }
      }
    }
  })

  it('says where every chart came from and when it was read', () => {
    for (const chart of BRAND_CHARTS) {
      expect(chart.source, chart.id).toMatch(/^https?:\/\//)
      expect(chart.verifiedAt, chart.id).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    }
  })

  it('agrees with the standard where the standard says the same thing', () => {
    // Nike's chart gives a foot of 262 mm for a US 9, and the Brannock
    // scale gives 262.47 mm. They are the same foot.
    const nike = BRAND_CHARTS.find((chart) => chart.id === 'nike-men')!
    const men = STANDARD_CHARTS.find((chart) => chart.id === 'standard-men')!

    const nikeNine = sizeToRow(nike, 'us', '9')
    const standardNine = sizeToRow(men, 'us', '9')

    expect(nikeNine.exact).toBe(true)
    expect(standardNine.exact).toBe(true)
    expect(
      Math.abs(Number(nikeNine.row.labels.cm) - Number(standardNine.row.labels.cm)),
    ).toBeLessThan(0.5)
  })

  it('finds a disagreement between two brands, because that is the point', () => {
    // The whole reason the app exists: the same size is not the same size.
    const nike = BRAND_CHARTS.find((chart) => chart.id === 'nike-men')!
    const vans = BRAND_CHARTS.find((chart) => chart.id === 'vans-men')!

    const nikeNine = sizeToRow(nike, 'us', '9')
    const vansNine = sizeToRow(vans, 'us', '9')

    expect(nikeNine.exact).toBe(true)
    expect(vansNine.exact).toBe(true)

    const apart = Math.abs(Number(nikeNine.row.labels.cm) - Number(vansNine.row.labels.cm))
    expect(apart, 'the two brands are the same size').toBeGreaterThan(0.5)
  })

  it('converts a size in a brand chart to every system', () => {
    const nike = BRAND_CHARTS.find((chart) => chart.id === 'nike-men')!
    const answer = convertSize(nike, 'us', '9')

    expect(answer.exact).toBe(true)
    expect(answer.labels.uk).toBeDefined()
    expect(answer.labels.eu).toBeDefined()
    expect(answer.labels.jp).toBeDefined()
  })

  it('answers for a length of foot in a brand chart', () => {
    const nike = BRAND_CHARTS.find((chart) => chart.id === 'nike-men')!
    const answer = convertFootLength(nike, 262)
    expect(answer.exact).toBe(true)
    expect(answer.labels.us).toBe('9')
  })

  it('has the market table for the brands without a chart of their own', () => {
    expect(MARKET_CHARTS.length).toBeGreaterThan(0)
    const market = MARKET_CHARTS.find((chart) => chart.id === 'market-men')!
    const answer = convertSize(market, 'us', '9')
    expect(answer.exact).toBe(true)
    expect(answer.labels.eu).toBeDefined()
    expect(parseSize(answer.labels.eu ?? '')).not.toBeNull()
  })

  it('covers every brand in the list with a chart', () => {
    expect(ALL_BRAND_CHARTS.length).toBeGreaterThan(BRAND_CHARTS.length)
  })

  it('populates US women charts from usWomen columns instead of usMen or usYouth', () => {
    // Vans publishes usMen, usWomen, and usYouth in one table; the women's
    // chart must take the usWomen column (e.g. 22.0 cm = US 5.5, not youth 4).
    const vansWomen = chartForBrand('vans', 'women')
    expect(vansWomen).toBeDefined()
    expect(vansWomen!.id).toBe('vans-women')
    expect(vansWomen!.rows.length).toBeGreaterThan(10)
    expect(vansWomen!.rows[0].labels.us).toBe('5')
    expect(vansWomen!.rows[1].labels.us).toBe('5.5')

    // Adult crosswalks that carry both usMen and usWomen must give women
    // their own US scale (1.5 sizes above men's at the same foot length).
    const nikeMen = chartForBrand('nike', 'men')!
    const nikeWomen = chartForBrand('nike', 'women')!
    expect(nikeWomen.id).toBe('nike-women')
    expect(convertFootLength(nikeMen, 262).labels.us).toBe('9')
    expect(convertFootLength(nikeWomen, 262).labels.us).toBe('10.5')

    const adidasMen = chartForBrand('adidas', 'men')!
    const adidasWomen = chartForBrand('adidas', 'women')!
    expect(adidasWomen.id).toBe('adidas-women')
    expect(adidasMen.rows[0].labels.us).toBe('4')
    expect(adidasWomen.rows[0].labels.us).toBe('5')

    for (const prefix of ['nike', 'adidas', 'new-balance', 'reebok', 'converse', 'vans']) {
      const women = chartForBrand(prefix, 'women')
      expect(women, `${prefix} women chart`).toBeDefined()
      expect(women!.category).toBe('women')
      expect(women!.rows.length).toBeGreaterThan(0)
      expect(women!.scales.us?.length ?? 0).toBeGreaterThan(0)
    }
  })
})
