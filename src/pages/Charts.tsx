import { CHARTS } from '@/engine'
import { Card, Badge } from '@/components/ui'

/**
 * The charts screen.
 *
 * The standard charts are here now. The brands' own charts arrive in phase
 * three, and they are what turns "US 9" into an answer that can be ordered.
 */
export function ChartsPage() {
  const standard = CHARTS.filter((chart) => chart.kind === 'standard')

  return (
    <div className="space-y-4">
      <Card title="The charts in the app">
        <p className="text-sm text-ink-300">
          Every size in the app comes from one of these. The standard charts are the published
          scales: the European one from ISO 9235, the Japanese one from Mondopoint, and the
          American and British ones from the Brannock device.
        </p>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2">
        {standard.map((chart) => (
          <Card key={chart.id}>
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-sm font-bold text-ink-100">{chart.label}</h3>
              <Badge tone="accent">{chart.kind}</Badge>
            </div>
            <p className="mt-2 text-xs text-ink-400">
              {chart.rows.length} sizes, from{' '}
              {(chart.rows[0]?.minMm ?? 0) / 10 < 100
                ? `${((chart.rows[0]?.minMm ?? 0) / 10).toFixed(1)} cm`
                : `${((chart.rows[0]?.minMm ?? 0) / 10).toFixed(0)} cm`}{' '}
              to {(((chart.rows[chart.rows.length - 1]?.maxMm ?? 0)) / 10).toFixed(0)} cm of foot.
            </p>
            <p className="mt-2 text-xs text-ink-500">
              Checked on {chart.verifiedAt}. {chart.source}
            </p>
          </Card>
        ))}
      </div>

      <Card title="The brands' own charts">
        <p className="text-sm text-ink-300">
          A US 9 is not one size. Nike, Adidas and New Balance cut their lasts differently, and
          the same label on two brands can be a centimetre of foot apart. The brand charts arrive
          in the next phase, with the source and the day it was read.
        </p>
        <p className="mt-2 text-sm text-ink-300">
          Where a brand's chart could not be read, the chart is made from the standard and says so,
          rather than pretending to be the brand's own.
        </p>
      </Card>
    </div>
  )
}
