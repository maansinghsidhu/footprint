import { useMemo, useState } from 'react'
import { BRANDS, chartForBrand, convertFootLength, round, type SizeChart } from '@/engine'
import { useConvert } from '@/state/ConvertContext'
import { useEntitlements } from '@/state/EntitlementContext'
import { usePreferences } from '@/state/PreferencesContext'
import { formatLength } from '@/lib/preferences'
import { Badge, Card } from '@/components/ui'

export function MatrixPage({
  onNavigate,
}: {
  onNavigate?: (route: 'subscription') => void
}) {
  const { chart, conversion } = useConvert()
  const { entitlements, setTier } = useEntitlements()
  const { preferences } = usePreferences()
  const unit = preferences.lengthUnit

  const [footMm, setFootMm] = useState(() => conversion?.row.minMm ?? 270)
  const [footText, setFootText] = useState<string>(() => {
    const mm = conversion?.row.minMm ?? 270
    return String(round(unit === 'in' ? mm / 25.4 : mm / 10, unit === 'in' ? 2 : 1))
  })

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
          Comparing your foot length across all 38 brand-specific size charts is included in
          Footprint Pro.
        </p>
        <button
          type="button"
          className="btn btn-primary mt-3"
          data-testid="upgrade-matrix"
          onClick={() => (onNavigate ? onNavigate('subscription') : setTier('pro'))}
        >
          View Pro Plans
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
          {unit === 'in'
            ? 'The length of the foot, in inches'
            : 'The length of the foot, in centimetres'}
        </label>
        <input
          id="matrix-foot"
          className="field"
          data-testid="matrix-foot"
          inputMode="decimal"
          value={footText}
          onChange={(event) => {
            const text = event.target.value
            setFootText(text)
            const value = Number(text.replace(',', '.'))
            if (Number.isFinite(value) && value > 0) {
              setFootMm(value * (unit === 'in' ? 25.4 : 10))
            }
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
                    {formatLength(row.chart.rows[0]?.minMm ?? 0, unit).primary} and up
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-ink-500">
          The brands&apos; own charts, each read from the brand&apos;s own size page. The chart
          being used right now is {chart.label}.
        </p>
      </Card>
    </div>
  )
}
