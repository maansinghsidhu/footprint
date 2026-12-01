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
        title="The charts"
        action={
          <Badge tone="accent">
            {BRANDS.length} brands, {withTheirOwn} with their own chart
          </Badge>
        }
      >
        <p className="text-sm text-ink-300">
          A size is not one size. The brands cut their lasts differently, and the same number on
          two brands can be a centimetre of foot apart.
        </p>
        <p className="mt-2 text-sm text-ink-300">
          {withTheirOwn} of the {BRANDS.length} brands have their own chart in the app, read from
          the brand's own size page, with the address it came from and the day it was read. The rest
          use the market table, which is the conversion table the shops use and which most brands
          follow closely. The app says which one it is using, every time.
        </p>
        <div className="mt-3">
          <button
            type="button"
            onClick={() => onNavigate('matrix')}
            className="btn btn-ghost text-xs"
            data-testid="open-matrix"
          >
            Compare all brands side by side
          </button>
        </div>
      </Card>

      <Card title="The brands">
        <div className="flex flex-wrap gap-1.5" data-testid="packs">
          {PACKS.map((one) => (
            <button
              key={one.id}
              type="button"
              onClick={() => setPack(one.id)}
              aria-pressed={pack === one.id}
              data-testid={`pack-${one.id}`}
              className={`rounded-lg border px-3 py-1.5 text-sm font-semibold transition-colors ${
                pack === one.id
                  ? 'border-sole-500 bg-sole-500/15 text-sole-400'
                  : 'border-ink-700 bg-ink-850 text-ink-400 hover:text-ink-200'
              }`}
            >
              {one.name}
            </button>
          ))}
        </div>

        <input
          className="field mt-3"
          placeholder="Find a brand"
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
                    {brand.category === 'unisex'
                      ? 'Unisex'
                      : brand.category === 'kids'
                        ? 'Children'
                        : brand.category === 'men'
                          ? 'Men'
                          : 'Women'}
                    {' · '}
                    {own ? 'The brand\'s own chart' : 'The market table'}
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
                      {unlocked ? 'Use' : 'Pro'}
                    </button>
                  )}
                </span>
              </li>
            )
          })}
          {brands.length === 0 && (
            <li className="py-3 text-sm text-ink-500">No brand in this pack by that name.</li>
          )}
        </ul>
        {!entitlements.brandPacks && (
          <div className="mt-3 rounded-xl border border-ink-700 bg-ink-850 p-3">
            <p className="text-xs leading-relaxed text-ink-300">
              On the Free plan, standard scales and the Everyday pack stay unlocked; specialty brand
              packs are included in Footprint Pro.
            </p>
            <button
              type="button"
              className="btn btn-primary mt-2"
              data-testid="upgrade-from-charts"
              onClick={() => onNavigate('subscription')}
            >
              View Pro Plans
            </button>
          </div>
        )}
      </Card>

      <Card title="Where the numbers come from">
        <ul className="space-y-2 text-sm text-ink-300">
          {CHARTS.filter((one) => one.kind === 'brand')
            .slice(0, 8)
            .map((one) => (
              <li key={one.id} className="flex flex-col gap-0.5">
                <span className="font-semibold text-ink-100">{one.label}</span>
                <a
                  className="truncate text-xs text-sole-400 underline"
                  href={one.source}
                  target="_blank"
                  rel="noreferrer"
                >
                  {one.source}
                </a>
                <span className="text-xs text-ink-500">Read on {one.verifiedAt}</span>
              </li>
            ))}
        </ul>
        <p className="mt-3 text-xs text-ink-500">
          The brand charts were transcribed from the brands' own size pages by the Stride project,
          which is MIT licensed. The market table is published by Zappos.
        </p>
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

  const [brand, setBrand] = useState('')
  const [rows, setRows] = useState('')
  const [source, setSource] = useState('')
  const [photo, setPhoto] = useState<string | undefined>()
  const [category, setChartCategory] = useState<Category>('men')
  const [message, setMessage] = useState<string | null>(null)

  if (!entitlements.customCharts) {
    return (
      <Card title="Add a chart of your own">
        <p className="text-sm text-ink-300">
          Adding custom brand charts requires Footprint Pro.
        </p>
        <button
          type="button"
          className="btn btn-primary mt-3"
          data-testid="upgrade-custom-charts"
          onClick={() => onNavigate('subscription')}
        >
          View Pro Plans
        </button>
      </Card>
    )
  }

  const add = () => {
    const parsed = parseUserRows(rows)
    if (!brand.trim()) {
      setMessage('The chart needs a name for the brand.')
      return
    }
    if (parsed.rows.length === 0) {
      setMessage('None of those rows could be read. Try "US 9 / EU 42.5 / UK 8".')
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
        ? `Added, with ${parsed.bad.length} row${parsed.bad.length > 1 ? 's' : ''} that could not be read.`
        : 'Added.',
    )
  }

  return (
    <Card title="Add a chart of your own">
      <p className="text-sm text-ink-300">
        Every brand publishes its size chart on its own website. If you know a brand's chart, you
        can put it in here, and it will be used for that brand from then on.
      </p>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="chart-brand">
            The brand
          </label>
          <input
            id="chart-brand"
            className="field"
            data-testid="chart-brand"
            placeholder="Timberland"
            value={brand}
            onChange={(event) => setBrand(event.target.value)}
          />
        </div>
        <div>
          <label className="label" htmlFor="chart-category">
            Who it is for
          </label>
          <select
            id="chart-category"
            className="field"
            value={category}
            onChange={(event) => setChartCategory(event.target.value as Category)}
          >
            <option value="men">Men</option>
            <option value="women">Women</option>
            <option value="kids">Children</option>
            <option value="unisex">Unisex</option>
          </select>
        </div>
      </div>

      <div className="mt-3">
        <label className="label" htmlFor="chart-rows">
          The sizes, one per line
        </label>
        <textarea
          id="chart-rows"
          className="field min-h-28 font-mono text-xs"
          data-testid="chart-rows"
          placeholder={'US 9 / EU 42.5 / UK 8\nUS 9.5 / EU 43 / UK 8.5'}
          value={rows}
          onChange={(event) => setRows(event.target.value)}
        />
        <p className="mt-1 text-xs text-ink-500">
          Write the systems the way the brand writes them. A length of foot can be added as
          &ldquo;27 cm&rdquo;.
        </p>
      </div>

      <div className="mt-3">
        <label className="label" htmlFor="chart-source">
          Where it came from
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
        <span className="label">A photograph of the label, if you have one</span>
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
          {photo ? 'Change the photograph' : 'Add a photograph'}
        </button>
        {photo && <span className="ml-2 text-xs text-ink-500">Photograph added.</span>}
      </div>

      <button type="button" className="btn btn-primary mt-4" data-testid="chart-add" onClick={add}>
        Add the chart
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
                  {one.source || 'No address given'}
                </span>
              </span>
              <span className="flex shrink-0 gap-2">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => {
                    selectChart(one.category, `user-${one.id}`)
                    onNavigate('convert')
                  }}
                >
                  Use
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => removeUserChart(one.id)}
                >
                  Forget
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
