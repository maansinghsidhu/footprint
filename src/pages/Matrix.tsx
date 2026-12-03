import { useMemo, useState } from 'react'
import { BRANDS, chartForBrand, convertFootLength, round, type SizeChart } from '@/engine'
import { useConvert } from '@/state/ConvertContext'
import { useEntitlements } from '@/state/EntitlementContext'
import { usePreferences } from '@/state/PreferencesContext'
import { useI18n } from '@/i18n'
import { chartLabel, formatLengthLocalized } from '@/i18n/engineDisplay'
import { Badge, Card } from '@/components/ui'

export function MatrixPage({
  onNavigate,
}: {
  onNavigate?: (route: 'subscription') => void
}) {
  const { chart, conversion } = useConvert()
  const { entitlements, setTier } = useEntitlements()
  const { preferences } = usePreferences()
  const { t } = useI18n()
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
      <Card title={t('matrixTitle')}>
        <p className="text-sm text-ink-300">{t('matrixProGate')}</p>
        <button
          type="button"
          className="btn btn-primary mt-3"
          data-testid="upgrade-matrix"
          onClick={() => (onNavigate ? onNavigate('subscription') : setTier('pro'))}
        >
          {t('chartsViewProPlans')}
        </button>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <Card
        title={t('matrixTitle')}
        action={
          <Badge tone={sizes.size > 1 ? 'warn' : 'good'}>
            {t('matrixSizesBadge', { count: sizes.size })}
          </Badge>
        }
      >
        <label className="label" htmlFor="matrix-foot">
          {unit === 'in' ? t('convertFootLengthIn') : t('convertFootLengthCm')}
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
            {t('matrixDisagreeWarning', { count: sizes.size })}
          </p>
        )}
        {sizes.size === 1 && <p className="mt-3 text-sm text-ink-300">{t('matrixAllAgree')}</p>}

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

      <Card title={t('matrixWhatBrandsSay')}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-ink-800 text-start text-xs uppercase tracking-wide text-ink-500">
                <th className="py-2 pe-4">{t('matrixColBrand')}</th>
                <th className="py-2 pe-4">{t('matrixColUs')}</th>
                <th className="py-2 pe-4">{t('matrixColUk')}</th>
                <th className="py-2 pe-4">{t('matrixColEu')}</th>
                <th className="py-2">{t('matrixColFoot')}</th>
              </tr>
            </thead>
            <tbody data-testid="matrix-rows">
              {rows.map((row) => (
                <tr key={`${row.brand}-${row.category}`} className="border-b border-ink-850">
                  <td className="py-2 pe-4 font-semibold text-ink-100">{row.brand}</td>
                  <td className="tnum py-2 pe-4">{row.us}</td>
                  <td className="tnum py-2 pe-4">{row.uk}</td>
                  <td className="tnum py-2 pe-4">{row.eu}</td>
                  <td className="tnum py-2 text-ink-400">
                    {t('matrixAndUp', {
                      length: formatLengthLocalized(row.chart.rows[0]?.minMm ?? 0, unit, t).primary,
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-ink-500">
          {t('matrixFooter', { chart: chartLabel(chart, t) })}
        </p>
      </Card>
    </div>
  )
}
