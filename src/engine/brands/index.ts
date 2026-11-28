/**
 * The brands' own charts.
 *
 * Every file is one brand's chart, read from the brand's own size page.
 * The chart is built from the file when the app starts, so the rules are
 * the same rules the standard charts are built from.
 */
import type { Category, SizeChart } from '@/engine/types'
import { MARKET_CHARTS, marketLengths } from '@/engine/market'
import { buildBrandChart, setMarketLengths } from './read'
import type { BrandChartFile, BrandSegment } from './types'

import adidasAdult from './adidas-adult.json'
import adidasKids from './adidas-kids.json'
import asicsKids from './asics-kids.json'
import asicsMen from './asics-men.json'
import asicsWomen from './asics-women.json'
import converseAdult from './converse-chuck-adult.json'
import newBalanceAdult from './new-balance-adult.json'
import newBalanceKids from './new-balance-kids.json'
import nikeAdult from './nike-adult.json'
import nikeKids from './nike-kids.json'
import pumaAdult from './puma-adult.json'
import pumaKids from './puma-kids.json'
import reebokUnisex from './reebok-unisex.json'
import skechersMen from './skechers-men.json'
import vansKids from './vans-kids.json'
import vansToddlers from './vans-toddlers.json'
import vansUnisex from './vans-unisex.json'

/** The files, in the order they are shown. */
const FILES: BrandChartFile[] = [
  nikeAdult as unknown as BrandChartFile,
  nikeKids as unknown as BrandChartFile,
  adidasAdult as unknown as BrandChartFile,
  adidasKids as unknown as BrandChartFile,
  newBalanceAdult as unknown as BrandChartFile,
  newBalanceKids as unknown as BrandChartFile,
  pumaAdult as unknown as BrandChartFile,
  pumaKids as unknown as BrandChartFile,
  reebokUnisex as unknown as BrandChartFile,
  asicsMen as unknown as BrandChartFile,
  asicsWomen as unknown as BrandChartFile,
  asicsKids as unknown as BrandChartFile,
  converseAdult as unknown as BrandChartFile,
  skechersMen as unknown as BrandChartFile,
  vansUnisex as unknown as BrandChartFile,
  vansKids as unknown as BrandChartFile,
  vansToddlers as unknown as BrandChartFile,
]

/** The short name the app uses for a brand. */
function brandId(file: BrandChartFile): string {
  return file.brandId.replace(/_/g, '-').toLowerCase()
}

/** The tables of a file. */
function segmentsOf(file: BrandChartFile): BrandSegment[] {
  if (file.segments?.length) return file.segments
  if (file.columns && file.rows) {
    return [{ id: file.audience, columns: file.columns, rows: file.rows }]
  }
  return []
}

/** The categories a table is read for. */
function categoriesFor(file: BrandChartFile, segment: BrandSegment): Category[] {
  const columns = segment.columns.map((column) => column.toLowerCase())
  const id = segment.id.toLowerCase()
  const audience = file.audience.toLowerCase()

  // The children's tables are their own thing, and a file can hold several
  // of them: the babies, the little ones and the big ones.
  if (
    id.includes('baby') ||
    id.includes('toddler') ||
    id.includes('kid') ||
    id.includes('little') ||
    id.includes('big') ||
    audience.includes('kid') ||
    audience.includes('toddler') ||
    audience.includes('babies')
  ) {
    return ['kids']
  }

  // A chart that carries both a men's and a women's column is read twice.
  if (columns.includes('usmen') && columns.includes('uswomen')) {
    return ['men', 'women']
  }
  if (id.includes('women') || audience.includes('women')) return ['women']
  if (id.includes('men') || audience.includes('men')) return ['men']
  return ['unisex']
}

/** The name of a chart, which has to be the same for everybody. */
function chartId(brand: string, segment: BrandSegment, category: Category): string {
  const id = segment.id.toLowerCase()
  if (id.includes('baby') || id.includes('toddler') || id.includes('kid') || id.includes('little') || id.includes('big')) {
    return `${brand}-${id}`
  }
  return `${brand}-${category}`
}

// The brands that do not publish a length of foot use the market table's.
setMarketLengths(marketLengths())

/**
 * The charts, built.
 *
 * A file that carries both a men's and a women's column is read twice, once
 * for each, so that the men's chart holds the men's sizes and the women's
 * chart holds the women's.
 */
export const BRAND_CHARTS: SizeChart[] = (() => {
  const charts: SizeChart[] = []

  for (const file of FILES) {
    const id = brandId(file)

    for (const segment of segmentsOf(file)) {
      const columns = segment.columns.map((column) => column.toLowerCase())

      for (const category of categoriesFor(file, segment)) {
        let usColumn: string | undefined
        if (category === 'men') usColumn = columns.includes('usmen') ? 'usMen' : undefined
        else if (category === 'women') usColumn = columns.includes('usWomen') ? 'usWomen' : undefined

        const chart = buildBrandChart(
          file,
          segment,
          chartId(id, segment, category),
          usColumn,
          category,
        )
        if (chart.rows.length > 0) charts.push(chart)
      }
    }
  }

  return charts
})()

/** The market charts, which are the base for the brands without their own. */
export { MARKET_CHARTS }

/** Every chart the brands and the market have. */
export const ALL_BRAND_CHARTS: SizeChart[] = [...BRAND_CHARTS, ...MARKET_CHARTS]

export { BRAND_DATA_SOURCE } from './types'
export type { BrandChartFile, BrandSegment } from './types'

/**
 * The chart a brand's sizes come from.
 *
 * A brand can have more than one chart: the men's, the women's and the
 * children's. For the children, the one for the older of them is the one
 * that is usually wanted.
 *
 * When a brand has no chart of its own for these people, the market table
 * is used, and the app says so.
 */
export function chartForBrand(
  prefix: string,
  category: 'men' | 'women' | 'kids' | 'unisex',
): SizeChart | undefined {
  const own = ALL_BRAND_CHARTS.filter((chart) => chart.id.startsWith(`${prefix}-`))

  const exact = own.filter((chart) => chart.category === category)
  if (exact.length > 0) {
    if (category === 'kids') {
      const older = exact.find((chart) => chart.id.includes('big'))
      if (older) return older
    }
    return exact.sort((a, b) => b.rows.length - a.rows.length)[0]
  }

  // A shoe for anybody follows the men's chart.
  if (category === 'unisex') {
    const men = own.filter((chart) => chart.category === 'men')
    if (men.length > 0) return men.sort((a, b) => b.rows.length - a.rows.length)[0]
  }

  return MARKET_CHARTS.find((chart) => chart.id === `market-${category}`)
}
