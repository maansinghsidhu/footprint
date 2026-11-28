/**
 * Fetch the brands' size charts and the market table.
 *
 * There is no browser in this app and there is not going to be one, so the
 * charts come from two places that can be read with a plain request:
 *
 * - The brands' own charts, transcribed from the brands' own size pages by
 *   the Stride project, which is MIT licensed. Every file it writes carries
 *   the brand's own address and the day the chart was read.
 * - The market table, from Zappos's published size charts, which is the
 *   conversion table the shops use and the base every brand's chart is
 *   close to.
 *
 * The files are checked in. The app never fetches a chart at run time, so
 * it works with no signal and a chart cannot change under the user's feet.
 *
 *   node tools/fetch-brand-charts.mjs
 */
import { mkdirSync, writeFileSync, readdirSync, existsSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const OUT = resolve(HERE, '..', 'src', 'engine', 'charts', 'brands')
const MARKET_OUT = resolve(HERE, '..', 'src', 'engine', 'charts', 'market.json')

/** The MIT licensed project the brand charts come from. */
const STRIDE_RAW =
  'https://raw.githubusercontent.com/274335390/stride-metric/main/apps/stride_metric/assets/data'

/** The market table. */
const ZAPPOS = 'https://www.zappos.com/size-charts/'

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Fetch a page, trying again if the connection is dropped.
 *
 * Some of these sites close the connection half the time, and a chart that
 * is half fetched is worse than no chart.
 */
async function fetchText(url, attempts = 4) {
  let lastError = null
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: { 'User-Agent': UA, 'Accept-Language': 'en-US,en;q=0.9' },
      })
      if (!response.ok) throw new Error(`${url} -> ${response.status}`)
      return await response.text()
    } catch (error) {
      lastError = error
      if (attempt < attempts) {
        console.log(`retrying ${url} (${attempt})`)
        await sleep(1500 * attempt)
      }
    }
  }
  throw lastError
}

async function fetchJson(url) {
  const text = await fetchText(url)
  try {
    return JSON.parse(text)
  } catch {
    throw new Error(`${url} did not give back JSON`)
  }
}

/** The brand files in the source project. */
async function brandFiles() {
  const tree = await fetchJson(
    'https://api.github.com/repos/274335390/stride-metric/git/trees/HEAD?recursive=1',
  )
  if (!tree.tree) throw new Error('the source tree could not be read')
  return tree.tree
    .map((entry) => entry.path)
    .filter((path) => /assets\/data\/brand\/[^/]+\.json$/.test(path))
    .map((path) => path.split('/').pop())
    .sort()
}

/** The brands' own charts. */
async function fetchBrands() {
  const files = await brandFiles()
  mkdirSync(OUT, { recursive: true })

  const written = []
  const failed = []

  // Two passes, because these files are fetched one at a time and the
  // connection is dropped now and then.
  for (const file of files) {
    let done = false
    for (let attempt = 1; attempt <= 3 && !done; attempt += 1) {
      try {
        const chart = await fetchJson(`${STRIDE_RAW}/brand/${file}`)
        // A chart is either one table of rows, or several, one for each
        // part of the range: the men, the women, the children.
        const tables = chart.rows ? 1 : (chart.segments?.length ?? 0)
        if (tables === 0) {
          console.log(`skipped  ${file}: no rows`)
          done = true
          break
        }
        writeFileSync(resolve(OUT, file), `${JSON.stringify(chart, null, 2)}\n`)
        written.push({ file, brand: chart.brand, rows: tables })
        console.log(`wrote    ${file} (${chart.brand}, ${tables} table${tables > 1 ? 's' : ''})`)
        done = true
      } catch (error) {
        if (attempt === 3) {
          console.log(`skipped  ${file}: ${error.message}`)
          failed.push(file)
        } else {
          await sleep(1200 * attempt)
        }
      }
    }
  }

  return { written, failed }
}

/**
 * The market table.
 *
 * Zappos publishes the conversion table the shops use: the European, British
 * and American sizes and the length of foot they fit, for men, women and
 * children. It is in the page as JSON, so no browser is needed.
 */
async function fetchMarket() {
  const html = await fetchText(ZAPPOS)

  const tables = {}
  for (const name of [
    'menstable',
    'womenstable',
    'bigkidstable',
    'littlekidstable',
    'toddlertable',
    'infanttable',
  ]) {
    const match = html.match(new RegExp(`"${name}"\\s*:\\s*(\\{[^{}]*\\})`))
    if (!match) {
      console.log(`skipped  ${name}: not in the page`)
      continue
    }
    try {
      tables[name] = JSON.parse(match[1])
    } catch {
      console.log(`skipped  ${name}: could not be read`)
    }
  }

  if (Object.keys(tables).length === 0) throw new Error('no tables were found in the page')

  const payload = {
    source: {
      title: 'Zappos size charts',
      url: ZAPPOS,
      retrievedAt: new Date().toISOString().slice(0, 10),
      note: 'The conversion table the shops use, published by Zappos.',
    },
    tables,
  }

  writeFileSync(MARKET_OUT, `${JSON.stringify(payload, null, 2)}\n`)
  console.log(`wrote    market.json (${Object.keys(tables).length} tables)`)
  return payload
}

const brands = await fetchBrands()
const market = await fetchMarket()

const written = readdirSync(OUT).filter((file) => file.endsWith('.json'))
console.log('')
console.log(`${written.length} brand charts and ${Object.keys(market.tables).length} market tables`)
console.log(`in ${OUT}`)
if (existsSync(MARKET_OUT)) console.log(`in ${MARKET_OUT}`)
if (brands.failed.length > 0) {
  console.log('')
  console.log('These could not be fetched, and can be run again:')
  for (const file of brands.failed) console.log(`  ${file}`)
}
