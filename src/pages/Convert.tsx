import { useState } from 'react'
import { SYSTEM_LABELS, round, type Category, type System } from '@/engine'
import { useConvert } from '@/state/ConvertContext'
import { usePreferences } from '@/state/PreferencesContext'
import { useI18n } from '@/i18n'
import {
  chartBrandLabel,
  chartLabel,
  formatLengthRangeLocalized,
  translateNote,
} from '@/i18n/engineDisplay'
import { Badge, Card, Figure, Segmented } from '@/components/ui'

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
  const { preferences } = usePreferences()
  const { t } = useI18n()
  const unit = preferences.lengthUnit

  const categories: { value: Category; label: string }[] = [
    { value: 'men', label: t('categoryMen') },
    { value: 'women', label: t('categoryWomen') },
    { value: 'kids', label: t('categoryKids') },
    { value: 'unisex', label: t('categoryUnisex') },
  ]

  // Local draft string keeps trailing decimals while typing (e.g. "27." or "10.").
  const [footDraft, setFootDraft] = useState<{
    unit: 'cm' | 'in'
    mm: number | null
    text: string
  } | null>(null)

  const formattedInput =
    footMm === null
      ? ''
      : String(round(unit === 'in' ? footMm / 25.4 : footMm / 10, unit === 'in' ? 2 : 1))
  const footInputValue =
    footDraft && footDraft.unit === unit && footDraft.mm === footMm ? footDraft.text : formattedInput

  const available = charts.filter((one) => one.category === category)
  const lengthSpan = conversion
    ? formatLengthRangeLocalized(conversion.minMm, conversion.maxMm, unit, t)
    : null

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
      <div className="space-y-3">
        <Card title={t('convertWhoTitle')}>
          <Segmented
            label={t('convertSizesFor')}
            testId="category"
            value={category}
            options={categories}
            onChange={setCategory}
          />
          {available.length > 1 && (
            <div className="mt-3">
              <label className="label" htmlFor="chart">
                {t('convertTheChart')}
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
                    {chartLabel(one, t)}
                  </option>
                ))}
              </select>
            </div>
          )}
        </Card>

        <Card title={t('convertWhatKnowTitle')}>
          <Segmented
            label={t('convertIKnow')}
            testId="mode"
            value={mode}
            options={[
              { value: 'size', label: t('convertModeSize') },
              { value: 'foot', label: t('convertModeFoot') },
            ]}
            onChange={setMode}
          />

          {mode === 'size' ? (
            <div className="mt-3 space-y-3">
              <div>
                <span className="label">{t('convertSizeIsIn')}</span>
                <div className="flex flex-wrap gap-1.5">
                  {SIZE_SYSTEMS.map((one) => (
                    <button
                      key={one}
                      type="button"
                      onClick={() => setSystem(one)}
                      aria-pressed={system === one}
                      data-testid={`system-${one}`}
                      className={`min-h-[44px] rounded-lg border px-3 py-1.5 text-sm font-semibold transition-colors ${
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
                  {t('convertTheSize')}
                </label>
                <input
                  id="size"
                  className="field"
                  data-testid="size"
                  inputMode="decimal"
                  autoComplete="off"
                  placeholder={t('convertSizePlaceholder')}
                  value={sizeLabel}
                  onChange={(event) => setSizeLabel(event.target.value)}
                />
              </div>
            </div>
          ) : (
            <div className="mt-3">
              <label className="label" htmlFor="foot">
                {unit === 'in' ? t('convertFootLengthIn') : t('convertFootLengthCm')}
              </label>
              <input
                id="foot"
                className="field"
                data-testid="foot"
                inputMode="decimal"
                autoComplete="off"
                placeholder={unit === 'in' ? '10.6' : '27.0'}
                value={footInputValue}
                onChange={(event) => {
                  const text = event.target.value
                  const value = Number(text.replace(',', '.'))
                  const nextMm =
                    text.trim() === '' || !Number.isFinite(value)
                      ? null
                      : value * (unit === 'in' ? 25.4 : 10)
                  setFootDraft({ unit, mm: nextMm, text })
                  setFootMm(nextMm)
                }}
              />
              <p className="mt-2 text-xs text-ink-500">
                {unit === 'in' ? t('convertSockHintIn') : t('convertSockHintCm')}
              </p>
            </div>
          )}
        </Card>
      </div>

      <div className="space-y-3">
        {conversion ? (
          <>
            <Card
              title={t('convertYourSizeTitle')}
              action={
                <Badge tone={conversion.exact ? 'good' : 'warn'}>
                  {conversion.exact
                    ? chartBrandLabel(chart.brand, t)
                    : t('convertNearestBadge')}
                </Badge>
              }
            >
              <div className="grid gap-x-6 gap-y-0 sm:grid-cols-2" data-testid="result">
                <Figure label={t('systemUs')} value={conversion.labels.us ?? '-'} testId="out-us" />
                <Figure label={t('systemUk')} value={conversion.labels.uk ?? '-'} testId="out-uk" />
                <Figure label={t('systemEu')} value={conversion.labels.eu ?? '-'} testId="out-eu" />
                <Figure label={t('systemBr')} value={conversion.labels.br ?? '-'} testId="out-br" />
                <Figure label={t('systemJp')} value={conversion.labels.jp ?? '-'} testId="out-jp" />
                <Figure
                  label={t('convertLengthOfFoot')}
                  value={lengthSpan?.primary ?? '-'}
                  hint={lengthSpan?.secondary}
                  testId="out-foot"
                />
              </div>
            </Card>

            {conversion.notes.length > 0 && (
              <Card title={t('convertWorthKnowingTitle')}>
                <ul className="space-y-2 text-sm text-ink-300" data-testid="notes">
                  {conversion.notes.map((note) => {
                    const translated = translateNote(note, t)
                    return (
                      <li key={note} className="flex gap-2">
                        <span aria-hidden="true" className="text-sole-500">
                          &middot;
                        </span>
                        <span>{translated}</span>
                      </li>
                    )
                  })}
                </ul>
              </Card>
            )}

            <Card title={t('convertWhereFromTitle')}>
              <p className="text-sm text-ink-300">
                {chart.kind === 'standard'
                  ? t('convertSourceStandard')
                  : chart.brand === 'The market table'
                    ? t('convertSourceMarket')
                    : t('convertSourceBrand', { brand: chart.brand })}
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
              <p className="mt-2 text-xs text-ink-500">
                {t('convertCheckedOn', { date: chart.verifiedAt })}
              </p>
            </Card>
          </>
        ) : (
          <Card>
            <p className="text-sm text-ink-400">{t('convertEmptyPrompt')}</p>
          </Card>
        )}
      </div>
    </div>
  )
}
