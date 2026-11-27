import { describe, expect, it } from 'vitest'
import {
  euLadder,
  STANDARD_CHARTS,
  STANDARD_SOURCE,
  ukAdultLadder,
  ukKidsLadder,
  usKidsBrannockLadder,
  usKidsRetailSmallLadder,
  usKidsRetailYLadder,
  usMenLadder,
  usWomenLadder,
} from '@/engine'
import { KIDS_RETAIL_OLDER_SPEC, KIDS_RETAIL_SPEC, KIDS_SPEC, MEN_SPEC } from '@/engine/standards'

/**
 * The known answers.
 *
 * Every line here is a line from the tables in the "Shoe size" article of
 * Wikipedia, which follow ISO 9235, ISO 2816 and the Brannock scales. The
 * article writes the length of foot in millimetres to one decimal place,
 * and those numbers are a little under the real boundary, so the table
 * here gives the length in inches, which is exact.
 */
const ISO_TABLE: {
  inches: number
  uk?: number
  usMen?: number
  usWomen?: number
}[] = [
  { inches: 8 + 1 / 3, uk: 2, usMen: 3, usWomen: 4 },
  { inches: 8.5, uk: 2.5, usMen: 3.5, usWomen: 4.5 },
  { inches: 10, uk: 7, usMen: 8, usWomen: 9 },
  { inches: 10 + 1 / 3, uk: 8, usMen: 9, usWomen: 10 },
  { inches: 10 + 2 / 3, uk: 9, usMen: 10, usWomen: 11 },
  { inches: 10 + 5 / 6, uk: 9.5, usMen: 10.5, usWomen: 11.5 },
  { inches: 11 + 1 / 3, uk: 11, usMen: 12, usWomen: 13 },
  { inches: 12, uk: 13, usMen: 14, usWomen: 15 },
]

/** The European size for a length of foot, from the same tables. */
const ISO_EU: { mm: number; eu: number }[] = [
  { mm: 210, eu: 33.5 },
  { mm: 640 / 3, eu: 34 },
  { mm: 220, eu: 35 },
  { mm: 240, eu: 38 },
  { mm: 260, eu: 41 },
  { mm: 270, eu: 42.5 },
  { mm: 280, eu: 44 },
  { mm: 300, eu: 47 },
]

describe('the rules behind the standard charts', () => {
  it('reads the British and American scales the way the standard tables do', () => {
    for (const row of ISO_TABLE) {
      const mm = row.inches * 25.4
      if (row.uk !== undefined) {
        expect(ukAdultLadder.sizeAt(mm), `UK at ${row.inches} in`).toBeCloseTo(row.uk, 6)
      }
      if (row.usMen !== undefined) {
        expect(usMenLadder.sizeAt(mm), `US men at ${row.inches} in`).toBeCloseTo(row.usMen, 6)
      }
      if (row.usWomen !== undefined) {
        expect(usWomenLadder.sizeAt(mm), `US women at ${row.inches} in`).toBeCloseTo(row.usWomen, 6)
      }
    }
  })

  it('reads the European scale the way the standard tables do', () => {
    for (const row of ISO_EU) {
      expect(euLadder.sizeAt(row.mm), `EU at ${row.mm} mm`).toBeCloseTo(row.eu, 6)
    }
  })

  it('puts each size at the length of foot the standard gives it', () => {
    // EU 42.5 starts at 270 mm, which is the rule: one and a half times the
    // centimetres, plus two.
    expect(euLadder.boundary(42.5)).toBeCloseTo(270, 6)
    // EU 34 starts at 213.33 mm.
    expect(euLadder.boundary(34)).toBeCloseTo(213.3333, 3)
    // UK 8 starts at 262.47 mm, and US men 8 at 254 mm.
    expect(ukAdultLadder.boundary(8)).toBeCloseTo(262.4667, 3)
    expect(usMenLadder.boundary(8)).toBeCloseTo(254, 6)
    expect(usWomenLadder.boundary(9)).toBeCloseTo(254, 6)
  })

  it('reads the children scales the way the Brannock table does', () => {
    // Children's UK 0 starts at 84.67 mm and 13 at 194.73 mm.
    expect(ukKidsLadder.boundary(0)).toBeCloseTo(84.6667, 3)
    expect(ukKidsLadder.boundary(13)).toBeCloseTo(194.7333, 3)
    // The Brannock children's scale starts at 82.55 mm.
    expect(usKidsBrannockLadder.boundary(0)).toBeCloseTo(82.55, 6)
    expect(usKidsBrannockLadder.boundary(12)).toBeCloseTo(184.15, 2)
    // The shops write 1Y at 88.9 mm and 13Y at 190.5 mm, then start again
    // at 1 for 199 mm.
    expect(usKidsRetailYLadder.boundary(1)).toBeCloseTo(88.9, 6)
    expect(usKidsRetailYLadder.boundary(13)).toBeCloseTo(190.5, 6)
    expect(usKidsRetailSmallLadder.boundary(1)).toBeCloseTo(194.7333, 3)  })

  it('has a source and a date on every standard chart', () => {
    for (const chart of STANDARD_CHARTS) {
      expect(chart.source).toContain('ISO 9235')
      expect(chart.verifiedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    }
    expect(STANDARD_SOURCE).toContain('Brannock')
  })
})

describe('the charts', () => {
  it('covers every person', () => {
    const categories = new Set(STANDARD_CHARTS.map((chart) => chart.category))
    expect(categories).toEqual(new Set(['men', 'women', 'kids', 'unisex']))
  })

  it('has no gaps and no overlaps between the rows', () => {
    for (const chart of STANDARD_CHARTS) {
      for (let i = 1; i < chart.rows.length; i += 1) {
        expect(
          chart.rows[i].minMm,
          `${chart.id} row ${i} starts where the last one ended`,
        ).toBeCloseTo(chart.rows[i - 1].maxMm, 6)
      }
    }
  })

  it('gives every row a size in every system', () => {
    for (const chart of STANDARD_CHARTS) {
      for (const row of chart.rows) {
        expect(row.labels.us, `${chart.id} has a US size`).toBeDefined()
        expect(row.labels.uk, `${chart.id} has a UK size`).toBeDefined()
        expect(row.labels.eu, `${chart.id} has a EU size`).toBeDefined()
        expect(row.labels.cm, `${chart.id} has a centimetre size`).toBeDefined()
        expect(row.labels.in, `${chart.id} has an inch size`).toBeDefined()
        expect(row.labels.jp, `${chart.id} has a Japanese size`).toBeDefined()
        expect(row.labels.br, `${chart.id} has a Brazilian size`).toBeDefined()
      }
    }
  })

  it('puts the Brazilian size two below the European one', () => {
    for (const chart of STANDARD_CHARTS) {
      for (const row of chart.rows) {
        const eu = Number(row.labels.eu)
        const br = Number(row.labels.br)
        expect(br).toBeCloseTo(eu - 2, 6)
      }
    }
  })

  it('starts the adult charts at the size the standard starts at', () => {
    const men = STANDARD_CHARTS.find((chart) => chart.id === MEN_SPEC.id)!
    expect(men.rows[0].labels.us).toBe('1')
    expect(men.rows[0].labels.uk).toBe('0')
  })

  it('starts the children charts at the size the standard starts at', () => {
    const kids = STANDARD_CHARTS.find((chart) => chart.id === KIDS_SPEC.id)!
    expect(kids.rows[0].labels.us).toBe('0')
    expect(kids.rows[0].labels.uk).toBe('0')
    expect(kids.rows[0].minMm).toBeCloseTo(84.6667, 3)
  })

  it('writes the children sizes the way the shops do', () => {
    const retail = STANDARD_CHARTS.find((chart) => chart.id === KIDS_RETAIL_SPEC.id)!
    const labels = retail.rows.map((row) => row.labels.us).filter(Boolean)
    expect(labels[0]).toBe('1Y')
    expect(labels).toContain('13Y')

    // After 13Y the shops start again at 1, which is a chart of its own.
    const older = STANDARD_CHARTS.find((chart) => chart.id === KIDS_RETAIL_OLDER_SPEC.id)!
    const olderLabels = older.rows.map((row) => row.labels.us).filter(Boolean)
    expect(olderLabels[0]).toBe('1')
    expect(olderLabels).toContain('6')
  })
})
