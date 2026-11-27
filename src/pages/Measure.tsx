import type { Route } from '@/lib/router'
import { useConvert } from '@/state/ConvertContext'
import { Card } from '@/components/ui'

/**
 * The measuring screen.
 *
 * The camera arrives with phase two. Until then this screen says how the
 * measurement will work and takes a length of foot the old way, which is
 * to say with a tape measure.
 */
export function MeasurePage({ onNavigate }: { onNavigate: (route: Route) => void }) {
  const { setFootMm, setMode, chart } = useConvert()

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card title="Measure the foot">
        <p className="text-sm text-ink-300">
          Stand on a sheet of paper with the heel against the edge, mark where the longest toe
          ends, and measure the distance. A tape measure does the same job and is the most accurate
          way there is.
        </p>
        <ul className="mt-3 space-y-2 text-sm text-ink-300">
          <li className="flex gap-2">
            <span aria-hidden="true" className="text-sole-500">
              &middot;
            </span>
            <span>Do it in the socks you would wear with the shoes.</span>
          </li>
          <li className="flex gap-2">
            <span aria-hidden="true" className="text-sole-500">
              &middot;
            </span>
            <span>Stand with the weight on the foot. The length grows when you do.</span>
          </li>
          <li className="flex gap-2">
            <span aria-hidden="true" className="text-sole-500">
              &middot;
            </span>
            <span>Measure both feet and use the longer one.</span>
          </li>
        </ul>

        <div className="mt-4">
          <label className="label" htmlFor="measure">
            The length of the foot, in centimetres
          </label>
          <input
            id="measure"
            className="field"
            data-testid="measured-foot"
            inputMode="decimal"
            placeholder="27.0"
            onBlur={(event) => {
              const value = Number(event.target.value.replace(',', '.'))
              if (!Number.isFinite(value) || value <= 0) return
              setFootMm(value * 10)
              setMode('foot')
              onNavigate('convert')
            }}
          />
        </div>
      </Card>

      <Card title="Coming in the next phase">
        <p className="text-sm text-ink-300">
          The camera measures a foot on paper with a bank card for scale. The card gives the scale,
          the paper gives the flat surface, and the heel and the toe are marked on the picture and
          checked by hand.
        </p>
        <p className="mt-2 text-sm text-ink-300">
          All of it runs on the phone. The picture never leaves it, there is nothing to pay for,
          and it works with no signal.
        </p>
        <p className="mt-4 text-xs text-ink-500">
          The chart it will use: {chart.label}
        </p>
      </Card>
    </div>
  )
}
