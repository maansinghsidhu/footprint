import { useMemo, useState } from 'react'
import {
  BRANDS,
  CHARTS,
  PACKS,
  chartForBrand,
  type Category,
  type PackId,
} from '@/engine'
import { parseUserRows } from '@/lib/userCharts'
import { shrinkPhoto } from '@/lib/photo'
import { EVERYDAY_PACK } from '@/lib/entitlements'
import { useConvert } from '@/state/ConvertContext'
import { useEntitlements } from '@/state/EntitlementContext'
import { useI18n } from '@/i18n'
import { categoryLabel, chartLabel, packName } from '@/i18n/engineDisplay'
import { Badge, Card } from '@/components/ui'

/**
 * The charts screen.
 *
 * Every brand the app knows about, which chart is used for it, and where
 * that chart came from. The brands whose own chart is in the app are the
 * ones where the answer can differ from the others.
 */
export function ChartsPage({
  onNavigate,
}: {
  onNavigate: (route: 'convert' | 'matrix' | 'subscription') => void
}) {
  const { setChartId, setCategory } = useConvert()
  const { entitlements } = useEntitlements()
  const { t } = useI18n()
  const [pack, setPack] = useState<PackId>('athletic')
  const [search, setSearch] = useState('')

  const brands = useMemo(() => {
    const term = search.trim().toLowerCase()
    // A search looks in every pack, because a person knows the brand they
    // want and not which pack it is in.
    if (term !== '') {
      return BRANDS.filter((brand) => brand.name.toLowerCase().includes(term))
    }
    return BRANDS.filter((brand) => brand.pack === pack)
  }, [pack, search])

  const withTheirOwn = BRANDS.filter((brand) => brand.chartPrefix !== 'market').length

  return (
    <div className="space-y-4">
      <Card
        title={t('chartsTitle')}
        action={
          <Badge tone="accent">
            {t('chartsSummaryBadge', { total: BRANDS.length, own: withTheirOwn })}
          </Badge>
        }
      >
        <p className="text-sm text-ink-300">{t('chartsIntro1')}</p>
        <p className="mt-2 text-sm text-ink-300">
          {t('chartsIntro2', { total: BRANDS.length, own: withTheirOwn })}
        </p>
        <div className="mt-3">
          <button
            type="button"
            onClick={() => onNavigate('matrix')}
            className="btn btn-ghost text-xs"
            data-testid="open-matrix"
          >
            {t('chartsCompareBtn')}
          </button>
        </div>
      </Card>

      <Card title={t('chartsBrandsTitle')}>
        <div className="flex flex-wrap gap-1.5" data-testid="packs">
          {PACKS.map((one) => (
            <button
              key={one.id}
              type="button"
              onClick={() => setPack(one.id)}
              aria-pressed={pack === one.id}
              data-testid={`pack-${one.id}`}
              className={`min-h-[44px] rounded-lg border px-3 py-1.5 text-sm font-semibold transition-colors ${
                pack === one.id
                  ? 'border-sole-500 bg-sole-500/15 text-sole-400'
                  : 'border-ink-700 bg-ink-850 text-ink-400 hover:text-ink-200'
              }`}
            >
              {packName(one.id, t)}
            </button>
          ))}
        </div>

        <input
          className="field mt-3"
          aria-label={t('chartsSearchPlaceholder')}
          placeholder={t('chartsSearchPlaceholder')}
          data-testid="brand-search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <ul className="mt-3 divide-y divide-ink-800" data-testid="brand-list">
          {brands.map((brand) => {
            const brandChart = chartForBrand(brand.chartPrefix, brand.category)
            const own = brand.chartPrefix !== 'market'
            const unlocked = entitlements.brandPacks || brand.pack === EVERYDAY_PACK
            return (
              <li key={brand.id} className="flex items-center justify-between gap-3 py-2">
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-ink-100">
                    {brand.name}
                  </span>
                  <span className="block truncate text-xs text-ink-500">
                    {categoryLabel(brand.category, t)}
                    {' · '}
                    {own ? t('chartsBrandOwn') : t('chartsMarketTable')}
                  </span>
                </span>
                <span className="flex shrink-0 items-center gap-2">
                  {brandChart && (
                    <button
                      type="button"
                      className="btn btn-ghost"
                      disabled={!unlocked}
                      data-testid={`use-${brand.id}`}
                      onClick={() => {
                        // The category first, because changing it picks the
                        // chart for that category, and then the brand's own
                        // chart over the top.
                        setCategory(brand.category)
                        setChartId(brandChart.id)
                        onNavigate('convert')
                      }}
                    >
                      {unlocked ? t('chartsUseBtn') : t('chartsProBtn')}
                    </button>
                  )}
                </span>
              </li>
            )
          })}
          {brands.length === 0 && (
            <li className="py-3 text-sm text-ink-500">{t('chartsNoBrandMatch')}</li>
          )}
        </ul>
        {!entitlements.brandPacks && (
          <div className="mt-3 rounded-xl border border-ink-700 bg-ink-850 p-3">
            <p className="text-xs leading-relaxed text-ink-300">{t('chartsFreeGateText')}</p>
            <button
              type="button"
              className="btn btn-primary mt-2"
              data-testid="upgrade-from-charts"
              onClick={() => onNavigate('subscription')}
            >
              {t('chartsViewProPlans')}
            </button>
          </div>
        )}
      </Card>

      <Card title={t('chartsSourcesTitle')}>
        <ul className="space-y-2 text-sm text-ink-300">
          {CHARTS.filter((one) => one.kind === 'brand')
            .slice(0, 8)
            .map((one) => (
              <li key={one.id} className="flex flex-col gap-0.5">
                <span className="font-semibold text-ink-100">{chartLabel(one, t)}</span>
                <a
                  className="truncate text-xs text-sole-400 underline"
                  href={one.source}
                  target="_blank"
                  rel="noreferrer"
                >
                  {one.source}
                </a>
                <span className="text-xs text-ink-500">
                  {t('chartsReadOn', { date: one.verifiedAt })}
                </span>
              </li>
            ))}
        </ul>
        <p className="mt-3 text-xs text-ink-500">{t('chartsSourcesAttribution')}</p>
      </Card>

      <UserCharts onNavigate={onNavigate} />
    </div>
  )
}

/**
 * The charts a person adds themselves.
 *
 * The brands publish their charts on their own websites, and the app cannot
 * read them without a browser. So the person who knows the chart can put it
 * in, with the address it came from and a photograph of the label.
 */
function UserCharts({
  onNavigate,
}: {
  onNavigate: (route: 'convert' | 'matrix' | 'subscription') => void
}) {
  const { userCharts, addUserChart, removeUserChart, selectChart } = useConvert()
  const { entitlements } = useEntitlements()
  const { t } = useI18n()

  const [brand, setBrand] = useState('')
  const [rows, setRows] = useState('')
  const [source, setSource] = useState('')
  const [photo, setPhoto] = useState<string | undefined>()
  const [category, setChartCategory] = useState<Category>('men')
  const [message, setMessage] = useState<string | null>(null)

  if (!entitlements.customCharts) {
    return (
      <Card title={t('userChartsTitle')}>
        <p className="text-sm text-ink-300">{t('userChartsProGate')}</p>
        <button
          type="button"
          className="btn btn-primary mt-3"
          data-testid="upgrade-custom-charts"
          onClick={() => onNavigate('subscription')}
        >
          {t('chartsViewProPlans')}
        </button>
      </Card>
    )
  }

  const add = () => {
    const parsed = parseUserRows(rows)
    if (!brand.trim()) {
      setMessage(t('userChartsErrBrand'))
      return
    }
    if (parsed.rows.length === 0) {
      setMessage(t('userChartsErrRows'))
      return
    }

    addUserChart({
      id: `${Date.now()}-${Math.round(Math.random() * 1000)}`,
      brand: brand.trim(),
      category,
      source: source.trim(),
      rows: rows.trim(),
      at: Date.now(),
      photo,
    })

    setBrand('')
    setRows('')
    setSource('')
    setPhoto(undefined)
    setMessage(
      parsed.bad.length > 0
        ? t('userChartsAddedPartial', {
            count: parsed.bad.length,
            rowWord:
              parsed.bad.length > 1 ? t('userChartsRowPlural') : t('userChartsRowSingular'),
          })
        : t('userChartsAdded'),
    )
  }

  return (
    <Card title={t('userChartsTitle')}>
      <p className="text-sm text-ink-300">{t('userChartsIntro')}</p>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="chart-brand">
            {t('userChartsBrandLabel')}
          </label>
          <input
            id="chart-brand"
            className="field"
            data-testid="chart-brand"
            placeholder={t('userChartsBrandPlaceholder')}
            value={brand}
            onChange={(event) => setBrand(event.target.value)}
          />
        </div>
        <div>
          <label className="label" htmlFor="chart-category">
            {t('userChartsWhoFor')}
          </label>
          <select
            id="chart-category"
            className="field"
            value={category}
            onChange={(event) => setChartCategory(event.target.value as Category)}
          >
            <option value="men">{t('categoryMen')}</option>
            <option value="women">{t('categoryWomen')}</option>
            <option value="kids">{t('categoryKids')}</option>
            <option value="unisex">{t('categoryUnisex')}</option>
          </select>
        </div>
      </div>

      <div className="mt-3">
        <label className="label" htmlFor="chart-rows">
          {t('userChartsSizesLabel')}
        </label>
        <textarea
          id="chart-rows"
          className="field min-h-28 font-mono text-xs"
          data-testid="chart-rows"
          placeholder={'US 9 / EU 42.5 / UK 8\nUS 9.5 / EU 43 / UK 8.5'}
          value={rows}
          onChange={(event) => setRows(event.target.value)}
        />
        <p className="mt-1 text-xs text-ink-500">{t('userChartsSizesHint')}</p>
      </div>

      <div className="mt-3">
        <label className="label" htmlFor="chart-source">
          {t('userChartsSourceLabel')}
        </label>
        <input
          id="chart-source"
          className="field"
          data-testid="chart-source"
          placeholder="https://www.timberland.com/size-guide"
          value={source}
          onChange={(event) => setSource(event.target.value)}
        />
      </div>

      <div className="mt-3">
        <span className="label">{t('userChartsPhotoLabel')}</span>
        <input
          type="file"
          accept="image/*"
          className="hidden"
          data-testid="chart-photo"
          onChange={(event) => {
            const file = event.target.files?.[0]
            if (!file) return
            // The photograph goes into the cloud with the chart, so it is
            // made small enough to fit in a document.
            shrinkPhoto(file)
              .then(setPhoto)
              .catch(() => undefined)
            event.target.value = ''
          }}
        />
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() =>
            document.querySelector<HTMLInputElement>('[data-testid="chart-photo"]')?.click()
          }
        >
          {photo ? t('userChartsPhotoChange') : t('userChartsPhotoAdd')}
        </button>
        {photo && <span className="ms-2 text-xs text-ink-500">{t('userChartsPhotoAdded')}</span>}
      </div>

      <button type="button" className="btn btn-primary mt-4" data-testid="chart-add" onClick={add}>
        {t('userChartsAddBtn')}
      </button>
      {message && (
        <p className="mt-3 text-sm text-ink-300" data-testid="chart-message">
          {message}
        </p>
      )}

      {userCharts.length > 0 && (
        <ul className="mt-4 divide-y divide-ink-800" data-testid="user-charts">
          {userCharts.map((one) => (
            <li key={one.id} className="flex items-center justify-between gap-3 py-2">
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold text-ink-100">
                  {one.brand}
                </span>
                <span className="block truncate text-xs text-ink-500">
                  {one.source || t('userChartsNoSource')}
                </span>
              </span>
              <span className="flex shrink-0 gap-2">
                <button
                  type="button"
                  className="btn btn-ghost"
                  data-testid={`user-chart-use-${one.id}`}
                  onClick={() => {
                    selectChart(one.category, `user-${one.id}`)
                    onNavigate('convert')
                  }}
                >
                  {t('chartsUseBtn')}
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  data-testid={`user-chart-forget-${one.id}`}
                  onClick={() => removeUserChart(one.id)}
                >
                  {t('userChartsForgetBtn')}
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
