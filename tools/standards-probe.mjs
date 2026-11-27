/**
 * Pull the standard shoe size tables out of Wikipedia and write them as data.
 *
 * The standards base of this app is not typed in by hand. It is taken from the
 * tables in the "Shoe size" article, which in turn follow ISO 9235 (Continental
 * and Mondopoint), the ANSI/Brannock rules for the US scales, and the published
 * children's tables. The table is parsed with the row spans worked out, because
 * a plain split of the cells puts the columns in the wrong order and quietly
 * produces a chart that is off by half a size.
 *
 * Run it with:
 *
 *   node tools/standards-probe.mjs
 *
 * It writes src/engine/charts/standard.generated.json, which is checked in.
 * The engine reads that file, and a test regenerates the tables from the rules
 * to prove the file and the rules agree.
 */
import { writeFileSync, mkdirSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const OUT = resolve(HERE, '..', 'src', 'engine', 'charts', 'standard.generated.json')

const SOURCE = 'https://en.wikipedia.org/wiki/Shoe_size'

/** Turn a cell of HTML into plain text. */
function plain(html) {
  return html
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#215;/g, '*')
    .replace(/&#8211;|&#8212;/g, '-')
    .replace(/&frac12;/g, '1/2')
    .replace(/&frac13;/g, '1/3')
    .replace(/&frac14;/g, '1/4')
    .replace(/&frac23;/g, '2/3')
    .replace(/&frac56;/g, '5/6')
    .replace(/&frac83;/g, '8/3')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Parse a table into a grid of rows, with the row spans and column spans
 * worked out so every row has the same number of cells.
 */
function parseTable(html) {
  const rowHtml = [...html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map((m) => m[1])
  const grid = []

  for (const row of rowHtml) {
    const cells = [...row.matchAll(/<(t[hd])([^>]*)>([\s\S]*?)<\/\1>/g)].map((m) => ({
      colspan: Number((m[2].match(/colspan="?(\d+)/) || [])[1] || 1),
      rowspan: Number((m[2].match(/rowspan="?(\d+)/) || [])[1] || 1),
      text: plain(m[3]),
    }))

    const line = []
    let column = 0
    for (const cell of cells) {
      while (line[column] !== undefined) column += 1
      for (let i = 0; i < cell.colspan; i += 1) {
        line[column + i] = i === 0 ? cell.text : ''
      }
      column += cell.colspan
    }
    grid.push(line)
  }

  return grid
}

/**
 * A size written the way the article writes them: "8+1/3", "9+2/3", "10+5/6".
 * Returns null when the cell is not a number.
 */
function parseStich(text) {
  const clean = text.replace(/\s+/g, '')
  const match = clean.match(/^(\d+)(?:\+(\d+)\/(\d+))?$/)
  if (!match) return null
  const whole = Number(match[1])
  if (match[2] === undefined) return whole
  return whole + Number(match[2]) / Number(match[3])
}

/** A foot length in millimetres, from a cell like "270.0" or "270". */
function parseMm(text) {
  const match = text.trim().match(/^(\d+(?:\.\d+)?)$/)
  return match ? Number(match[1]) : null
}

/** The tables of the article, in order. */
function tables(html) {
  return [...html.matchAll(/<table[\s\S]*?<\/table>/g)].map((m) => m[0])
}

/**
 * Find the table whose header names all of the given columns. The article
 * changes its tables around, so the tables are found by what they say rather
 * than by their position.
 */
function findTable(all, wanted) {
  for (const html of all) {
    const grid = parseTable(html)
    const header = grid.slice(0, 3).map((r) => r.join(' ').toLowerCase()).join(' ')
    if (wanted.every((w) => header.includes(w.toLowerCase()))) return grid
  }
  return null
}

/**
 * The adult table: foot length in millimetres, and the EUR, UK, US Men's and
 * US Women's size that goes with it.
 */
function readAdults(all) {
  const grid = findTable(all, ['Foot length', 'EUR', 'UK', 'US Men', 'US Women'])
  if (!grid) throw new Error('the adult table was not found')

  const rows = []
  for (const row of grid) {
    const mm = parseMm(row[0] ?? '')
    if (mm === null) continue
    const uk = parseStich(row[4] ?? '')
    const usMen = parseMm(row[5] ?? '')
    const usWomen = parseMm(row[6] ?? '')
    if (uk === null || usMen === null || usWomen === null) continue
    rows.push({ mm, uk, usMen, usWomen })
  }
  if (rows.length < 20) throw new Error(`the adult table only gave ${rows.length} rows`)
  return rows
}

/**
 * The children's table: the foot length and the sizes. The children's tables
 * come in several shapes in the article, so each one is read and the rows are
 * merged.
 */
function readKids(all) {
  const found = []
  for (const html of all) {
    const grid = parseTable(html)
    const header = grid.slice(0, 3).map((r) => r.join(' ').toLowerCase()).join(' ')
    if (!header.includes('foot length')) continue
    if (!/us/.test(header)) continue
    for (const row of grid) {
      const mm = parseMm(row[0] ?? '')
      if (mm === null) continue
      if (mm < 80 || mm > 260) continue
      const labels = {}
      for (let column = 1; column < row.length; column += 1) {
        const cell = (row[column] ?? '').trim()
        if (!cell) continue
        if (/^(euro|eur|uk|us|mondo|foot length)/i.test(cell)) continue
        labels[`c${column}`] = cell
      }
      found.push({ mm, labels })
    }
  }
  if (found.length < 10) throw new Error(`the children's tables only gave ${found.length} rows`)
  return found
}

const html = await (await fetch(SOURCE)).text()
const all = tables(html)

const adults = readAdults(all)
const kids = readKids(all)

const payload = {
  source: SOURCE,
  fetchedAt: new Date().toISOString().slice(0, 10),
  adults,
  kids,
}

mkdirSync(dirname(OUT), { recursive: true })
writeFileSync(OUT, `${JSON.stringify(payload, null, 2)}\n`)

console.log(`wrote ${OUT}`)
console.log(`  adults: ${adults.length} rows`)
console.log(`  kids:   ${kids.length} rows`)
console.log('  first adult rows:')
for (const row of adults.slice(0, 6)) console.log('   ', JSON.stringify(row))
console.log('  sample adult rows:')
for (const row of adults.filter((r) => r.mm >= 250 && r.mm <= 275)) {
  console.log('   ', JSON.stringify(row))
}
console.log('  first kid rows:')
for (const row of kids.slice(0, 8)) console.log('   ', JSON.stringify(row))
