import { SYSTEM_LABELS, type Category, type System } from '@/engine'
import { useConvert } from '@/state/ConvertContext'
import { Badge, Card, Figure, Segmented } from '@/components/ui'
import { round } from '@/engine'

const CATEGORIES: { value: Category; label: string }[] = [
  { value: 'men', label: 'Men' },
  { value: 'women', label: 'Women' },
  { value: 'kids', label: 'Children' },
  { value: 'unisex', label: 'Unisex' },
]

/** The systems a size can be given in. The lengths are handled separately. */
const SIZE_SYSTEMS: System[] = ['us', 'uk', 'eu', 'br', 'jp']

export function ConvertPage() {
  const {
    category,
    setCategory,
    chart,
    charts,
    setChartId,
    mode,
    setMode,
    system,
    setSystem,
    sizeLabel,
    setSizeLabel,
    footMm,
    setFootMm,
    conversion,
  } = useConvert()

  const available = charts.filter((one) => one.category === category)

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
      <div className="space-y-3">
        <Card title="Who is it for">
          <Segmented
            label="Sizes for"
            testId="category"
            value={category}
            options={CATEGORIES}
            onChange={setCategory}
          />
          {available.length > 1 && (
            <div className="mt-3">
              <label className="label" htmlFor="chart">
                The chart
              </label>
              <select
                id="chart"
                className="field"
                data-testid="chart"
                value={chart.id}
                onChange={(event) => setChartId(event.target.value)}
              >
                {available.map((one) => (
                  <option key={one.id} value={one.id}>
                    {one.label}
                  </option>
                ))}
              </select>
            </div>
          )}
        </Card>

        <Card title="What do you know">
          <Segmented
            label="I know"
            testId="mode"
            value={mode}
            options={[
              { value: 'size', label: 'My size' },
              { value: 'foot', label: 'My foot length' },
            ]}
            onChange={setMode}
          />

          {mode === 'size' ? (
            <div className="mt-3 space-y-3">
              <div>
                <span className="label">The size is in</span>
                <div className="flex flex-wrap gap-1.5">
                  {SIZE_SYSTEMS.map((one) => (
                    <button
                      key={one}
                      type="button"
                      onClick={() => setSystem(one)}
                      aria-pressed={system === one}
                      data-testid={`system-${one}`}
                      className={`rounded-lg border px-3 py-1.5 text-sm font-semibold transition-colors ${
                        system === one
                          ? 'border-sole-500 bg-sole-500/15 text-sole-400'
                          : 'border-ink-700 bg-ink-850 text-ink-400 hover:text-ink-200'
                      }`}
                    >
                      {SYSTEM_LABELS[one]}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="label" htmlFor="size">
                  The size
                </label>
                <input
                  id="size"
                  className="field"
                  data-testid="size"
                  inputMode="decimal"
                  autoComplete="off"
                  placeholder="9, 9.5, 42 2/3, 12Y"
                  value={sizeLabel}
                  onChange={(event) => setSizeLabel(event.target.value)}
                />
              </div>
            </div>
          ) : (
            <div className="mt-3">
              <label className="label" htmlFor="foot">
                The length of the foot, in centimetres
              </label>
              <input
                id="foot"
                className="field"
                data-testid="foot"
                inputMode="decimal"
                autoComplete="off"
                placeholder="27.0"
                value={footMm === null ? '' : String(round(footMm / 10, 1))}
                onChange={(event) => {
                  const value = Number(event.target.value.replace(',', '.'))
                  setFootMm(event.target.value.trim() === '' || !Number.isFinite(value) ? null : value * 10)
                }}
              />
              <p className="mt-2 text-xs text-ink-500">
                Measure the foot from the heel to the longest toe, with the weight on the foot, and
                add half a centimetre for the sock.
              </p>
            </div>
          )}
        </Card>
      </div>

      <div className="space-y-3">
        {conversion ? (
          <>
            <Card
              title="Your size"
              action={
                <Badge tone={conversion.exact ? 'good' : 'warn'}>
                  {conversion.exact ? chart.brand : 'nearest on this chart'}
                </Badge>
              }
            >
              <div className="grid gap-x-6 gap-y-0 sm:grid-cols-2" data-testid="result">
                <Figure
                  label="United States"
                  value={conversion.labels.us ?? '-'}
                  testId="out-us"
                />
                <Figure label="United Kingdom" value={conversion.labels.uk ?? '-'} testId="out-uk" />
                <Figure label="European" value={conversion.labels.eu ?? '-'} testId="out-eu" />
                <Figure label="Brazil" value={conversion.labels.br ?? '-'} testId="out-br" />
                <Figure label="Japan" value={conversion.labels.jp ?? '-'} testId="out-jp" />
                <Figure
                  label="Length of foot"
                  value={`${round(conversion.minMm / 10, 1)} to ${round(conversion.maxMm / 10, 1)} cm`}
                  hint={`${round(conversion.minMm / 25.4, 2)} to ${round(conversion.maxMm / 25.4, 2)} in`}
                  testId="out-foot"
                />
              </div>
            </Card>

            {conversion.notes.length > 0 && (
              <Card title="Worth knowing">
                <ul className="space-y-2 text-sm text-ink-300" data-testid="notes">
                  {conversion.notes.map((note) => (
                    <li key={note} className="flex gap-2">
                      <span aria-hidden="true" className="text-sole-500">
                        &middot;
                      </span>
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            )}

            <Card title="Where this comes from">
              <p className="text-sm text-ink-300">
                {chart.kind === 'standard'
                  ? 'The standard scales: ISO 9235 for Europe, ISO 2816 for Japan, and the Brannock scales for the United States and the United Kingdom.'
                  : chart.brand === 'The market table'
                    ? 'The market table: the conversion table the shops use, published by Zappos. Most brands follow it closely, and the ones with a chart of their own are the ones that differ.'
                    : `${chart.brand}'s own size chart, read from the brand's own size page.`}
              </p>
              {chart.source && chart.source.startsWith('http') && (
                <a
                  className="mt-2 block truncate text-xs text-sole-400 underline"
                  href={chart.source}
                  target="_blank"
                  rel="noreferrer"
                  data-testid="chart-source"
                >
                  {chart.source}
                </a>
              )}
              <p className="mt-2 text-xs text-ink-500">Checked on {chart.verifiedAt}.</p>
            </Card>
          </>
        ) : (
          <Card>
            <p className="text-sm text-ink-400">
              Give a size or a length of foot and the answer appears here.
            </p>
          </Card>
        )}
      </div>
    </div>
  )
}
