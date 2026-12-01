import { useState } from 'react'
import { useAuth } from '@/auth/AuthContext'
import { useEntitlements } from '@/state/EntitlementContext'
import type { Route } from '@/lib/router'
import { ProPlanIllustration } from '@/components/BrandMark'
import { Badge, Card } from '@/components/ui'
import type { LegalDoc } from '@/components/LegalModal'

type PlanId = 'monthly' | 'yearly' | 'lifetime'

const PLANS: {
  id: PlanId
  name: string
  price: string
  period: string
  badge?: string
  note: string
}[] = [
  {
    id: 'monthly',
    name: 'Monthly',
    price: '$2.99',
    period: 'per month',
    note: 'Cancel anytime in Google Play.',
  },
  {
    id: 'yearly',
    name: 'Annual',
    price: '$19.99',
    period: 'per year',
    badge: 'Save 44%',
    note: 'Best value for year-round shoe shopping.',
  },
  {
    id: 'lifetime',
    name: 'Lifetime',
    price: '$39.99',
    period: 'one-time',
    badge: 'No renewal',
    note: 'Unlock every brand pack and tool permanently.',
  },
]

const COMPARISON: { feature: string; free: string; pro: string }[] = [
  { feature: '7 Size Systems (US, UK, EU, BR, JP, cm, in)', free: 'Included', pro: 'Included' },
  { feature: 'Camera Foot Measurement & Calibration PDF', free: 'Included', pro: 'Included' },
  { feature: 'Everyday Brand Pack', free: 'Included', pro: 'Included' },
  { feature: 'All 6 Brand Packs (126 brands, 38 verified)', free: 'Everyday only', pro: 'All 6 packs' },
  { feature: 'Cross-Brand Side-by-Side Matrix', free: 'Locked', pro: 'Unlimited' },
  { feature: 'Custom Brand Charts & Label Photos', free: 'Locked', pro: 'Unlimited' },
  { feature: 'Household People Profiles & Cloud Sync', free: 'Locked', pro: 'Unlimited' },
]

export function SubscriptionPage({
  onNavigate,
  onOpenLegal,
}: {
  onNavigate: (route: Route) => void
  onOpenLegal: (doc: LegalDoc) => void
}) {
  const { flavor } = useAuth()
  const { tier, setTier } = useEntitlements()
  const [selectedPlan, setSelectedPlan] = useState<PlanId>('yearly')
  const [statusMessage, setStatusMessage] = useState<string | null>(null)

  const handleActivate = () => {
    setTier('pro')
    const chosen = PLANS.find((p) => p.id === selectedPlan)
    setStatusMessage(
      flavor === 'foss'
        ? 'Footprint Pro tools are unlocked on this device.'
        : `${chosen?.name ?? 'Footprint Pro'} features are active on this device.`,
    )
  }

  const handleRestore = () => {
    setTier('pro')
    setStatusMessage('Entitlements refreshed. Pro features are active on this device.')
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          className="btn btn-ghost px-3 py-1.5 text-xs"
          onClick={() => onNavigate('account')}
        >
          &larr; Back to Settings
        </button>
        <Badge tone={tier === 'pro' ? 'good' : 'neutral'} data-testid="current-plan-badge">
          {tier === 'pro' ? 'Footprint Pro' : 'Footprint Free'}
        </Badge>
      </div>

      <ProPlanIllustration />

      <Card
        title="Your plan"
        action={
          <Badge tone={tier === 'pro' ? 'good' : 'warn'}>
            {tier === 'pro' ? 'Pro Active' : 'Free Plan'}
          </Badge>
        }
      >
        <p className="text-sm text-ink-300">
          {tier === 'pro'
            ? 'All 6 brand packs, the cross-brand comparison matrix, custom brand charts, and household people profiles are unlocked.'
            : 'Core conversions, the Everyday brand pack, and on-device camera foot measurement are always free. Upgrade to unlock all 126 brands, cross-brand compare, custom charts, and household profiles.'}
        </p>

        {statusMessage && (
          <p
            className="mt-3 rounded-lg border border-meadow-600/35 bg-meadow-600/10 p-2.5 text-sm text-meadow-400"
            data-testid="subscription-status"
          >
            {statusMessage}
          </p>
        )}
      </Card>

      <Card title="Choose a plan">
        <div className="grid gap-3 sm:grid-cols-3">
          {PLANS.map((plan) => {
            const active = selectedPlan === plan.id
            return (
              <button
                key={plan.id}
                type="button"
                data-testid={`plan-${plan.id}`}
                aria-pressed={active}
                onClick={() => setSelectedPlan(plan.id)}
                className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition-colors ${
                  active
                    ? 'border-sole-500 bg-sole-500/12'
                    : 'border-ink-800 bg-ink-850/60 hover:border-ink-700'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-ink-100">{plan.name}</span>
                    {plan.badge && <Badge tone="accent">{plan.badge}</Badge>}
                  </div>
                  <p className="tnum mt-2 text-xl font-bold text-ink-100">{plan.price}</p>
                  <p className="text-xs text-ink-500">{plan.period}</p>
                </div>
                <p className="mt-2 text-xs text-ink-400">{plan.note}</p>
              </button>
            )
          })}
        </div>

        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            className="btn btn-primary flex-1"
            data-testid="upgrade-pro"
            onClick={handleActivate}
          >
            {tier === 'pro' ? 'Pro Unlocked' : 'Unlock Footprint Pro'}
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            data-testid="restore-purchases"
            onClick={handleRestore}
          >
            Restore Purchases
          </button>
          {flavor === 'play' && (
            <a
              href="https://play.google.com/store/account/subscriptions"
              target="_blank"
              rel="noreferrer"
              className="btn btn-ghost"
              data-testid="manage-subscription"
            >
              Manage Subscription
            </a>
          )}
        </div>
      </Card>

      <Card title="Free vs Pro comparison">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-ink-800 text-left text-xs uppercase tracking-wide text-ink-500">
                <th className="py-2 pr-4">Feature</th>
                <th className="py-2 pr-4">Free</th>
                <th className="py-2">Pro</th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON.map((row) => (
                <tr key={row.feature} className="border-b border-ink-850 last:border-0">
                  <td className="py-2.5 pr-4 font-medium text-ink-200">{row.feature}</td>
                  <td className="py-2.5 pr-4 text-ink-400">{row.free}</td>
                  <td className="py-2.5 font-semibold text-sole-400">{row.pro}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex flex-wrap gap-3 border-t border-ink-800 pt-2 text-xs text-ink-400">
          <button
            type="button"
            onClick={() => onOpenLegal('terms')}
            className="inline-flex min-h-[44px] items-center font-semibold text-sole-400 hover:underline"
          >
            Terms of Service
          </button>
          <span className="self-center" aria-hidden="true">
            &middot;
          </span>
          <button
            type="button"
            onClick={() => onOpenLegal('privacy')}
            className="inline-flex min-h-[44px] items-center font-semibold text-sole-400 hover:underline"
          >
            Privacy Policy
          </button>
        </div>
      </Card>
    </div>
  )
}
