import { useMemo, useState } from 'react'
import { BRANDS, chartForBrand, convertFootLength, type SizeChart } from '@/engine'
import { useConvert } from '@/state/ConvertContext'
import { useEntitlements } from '@/state/EntitlementContext'
import { Badge, Card } from '@/components/ui'
import { round } from '@/engine'

/**
 * The same size in every brand.
 *
 * This is the reason the app exists. A foot of a given length is a
 * different size in different brands, and when the brands disagree the app
 * says so rather than picking one.
 */
export function MatrixPage() {
  const { chart, conversion } = useConvert()
  const { entitlements, setTier } = useEntitlements()
  const [footMm, setFootMm] = useState(() => conversion?.row.minMm ?? 270)

  /** The brands with a chart of their own, and what they say. */
  const rows = useMemo(() => {
    const seen = new Set<string>()
    const answer: {
      brand: string
      category: string
      chart: SizeChart
      us: string
      eu: string
      uk: string
    }[] = []

    for (const brand of BRANDS) {
      if (brand.chartPrefix === 'market') continue
      const key = `${brand.chartPrefix}-${brand.category}`
      if (seen.has(key)) continue
      seen.add(key)

      const brandChart = chartForBrand(brand.chartPrefix, brand.category)
      if (!brandChart) continue

      const result = convertFootLength(brandChart, footMm)
      answer.push({
        brand: brand.name,
        category: brand.category,
        chart: brandChart,
        us: result.labels.us ?? '-',
        eu: result.labels.eu ?? '-',
        uk: result.labels.uk ?? '-',
      })
    }

    return answer
  }, [footMm])

  /** The brands that say something different from the others. */
  const disagreements = useMemo(() => {
    const bySize = new Map<string, string[]>()
    for (const row of rows) {
      const list = bySize.get(row.us) ?? []
      list.push(row.brand)
      bySize.set(row.us, list)
    }
    return [...bySize.entries()].filter(([, brands]) => brands.length > 1)
  }, [rows])

  const sizes = new Set(rows.map((row) => row.us))

  if (!entitlements.crossBrand) {
    return (
      <Card title="Your size in every brand">
        <p className="text-sm text-ink-300">
          Comparing your foot length across all 38 brand-specific size charts is paused in Free
          preview.
        </p>
        <button
          type="button"
          className="btn btn-primary mt-3"
          data-testid="switch-pro-preview"
          onClick={() => setTier('pro')}
        >
          Switch to Pro preview
        </button>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <Card
        title="Your size in every brand"
        action={<Badge tone={sizes.size > 1 ? 'warn' : 'good'}>{sizes.size} sizes</Badge>}
      >
        <label className="label" htmlFor="matrix-foot">
          The length of the foot, in centimetres
        </label>
        <input
          id="matrix-foot"
          className="field"
          data-testid="matrix-foot"
          inputMode="decimal"
          value={round(footMm / 10, 1)}
          onChange={(event) => {
            const value = Number(event.target.value.replace(',', '.'))
            if (Number.isFinite(value) && value > 0) setFootMm(value * 10)
          }}
        />

        {sizes.size > 1 && (
          <p className="mt-3 text-sm text-ink-300" data-testid="matrix-warning">
            The brands do not agree on this size. {sizes.size} different sizes come out of one foot,
            and the brands below say which.
          </p>
        )}
        {sizes.size === 1 && (
          <p className="mt-3 text-sm text-ink-300">
            Every brand with a chart in the app says the same size for this foot.
          </p>
        )}

        {disagreements.length > 0 && (
          <ul className="mt-2 space-y-1 text-sm text-ink-400">
            {disagreements.map(([size, brands]) => (
              <li key={size}>
                <span className="font-semibold text-ink-100">{size}</span> — {brands.join(', ')}
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="What each brand says">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-ink-800 text-left text-xs uppercase tracking-wide text-ink-500">
                <th className="py-2 pr-4">Brand</th>
                <th className="py-2 pr-4">US</th>
                <th className="py-2 pr-4">UK</th>
                <th className="py-2 pr-4">EU</th>
                <th className="py-2">Foot</th>
              </tr>
            </thead>
            <tbody data-testid="matrix-rows">
              {rows.map((row) => (
                <tr key={`${row.brand}-${row.category}`} className="border-b border-ink-850">
                  <td className="py-2 pr-4 font-semibold text-ink-100">{row.brand}</td>
                  <td className="tnum py-2 pr-4">{row.us}</td>
                  <td className="tnum py-2 pr-4">{row.uk}</td>
                  <td className="tnum py-2 pr-4">{row.eu}</td>
                  <td className="tnum py-2 text-ink-400">
                    {round((row.chart.rows[0]?.minMm ?? 0) / 10, 1)} cm and up
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-ink-500">
          The brands' own charts, each read from the brand's own size page. The chart being used
          right now is {chart.label}.
        </p>
      </Card>
    </div>
  )
}
