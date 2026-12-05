import { useState } from 'react'
import { useAuth } from '@/auth/AuthContext'
import { useEntitlements } from '@/state/EntitlementContext'
import { useI18n } from '@/i18n'
import type { Route } from '@/lib/router'
import { ProPlanIllustration } from '@/components/BrandMark'
import { Badge, Card } from '@/components/ui'
import type { LegalDoc } from '@/components/LegalModal'

type PlanId = 'monthly' | 'yearly' | 'lifetime'

export function SubscriptionPage({
  onNavigate,
  onOpenLegal,
}: {
  onNavigate: (route: Route) => void
  onOpenLegal: (doc: LegalDoc) => void
}) {
  const { flavor } = useAuth()
  const { tier, setTier } = useEntitlements()
  const { t } = useI18n()
  const [selectedPlan, setSelectedPlan] = useState<PlanId>('yearly')
  const [statusMessage, setStatusMessage] = useState<string | null>(null)

  const plans: {
    id: PlanId
    name: string
    price: string
    period: string
    badge?: string
    note: string
  }[] = [
    {
      id: 'monthly',
      name: t('subPlanMonthlyName'),
      price: '$2.99',
      period: t('subPlanMonthlyPeriod'),
      note: t('subPlanMonthlyNote'),
    },
    {
      id: 'yearly',
      name: t('subPlanYearlyName'),
      price: '$19.99',
      period: t('subPlanYearlyPeriod'),
      badge: t('subPlanYearlyBadge'),
      note: t('subPlanYearlyNote'),
    },
    {
      id: 'lifetime',
      name: t('subPlanLifetimeName'),
      price: '$39.99',
      period: t('subPlanLifetimePeriod'),
      badge: t('subPlanLifetimeBadge'),
      note: t('subPlanLifetimeNote'),
    },
  ]

  const comparison: { feature: string; free: string; pro: string }[] = [
    { feature: t('subRow7Systems'), free: t('subValIncluded'), pro: t('subValIncluded') },
    { feature: t('subRowCamera'), free: t('subValIncluded'), pro: t('subValIncluded') },
    { feature: t('subRowEverydayPack'), free: t('subValIncluded'), pro: t('subValIncluded') },
    { feature: t('subRowAllBrands'), free: t('subValEverydayOnly'), pro: t('subValAll6Packs') },
    { feature: t('subRowMatrix'), free: t('subValLocked'), pro: t('subValUnlimited') },
    { feature: t('subRowCustomCharts'), free: t('subValLocked'), pro: t('subValUnlimited') },
    { feature: t('subRowHouseholdSync'), free: t('subValLocked'), pro: t('subValUnlimited') },
  ]

  const handleActivate = () => {
    setTier('pro')
    const chosen = plans.find((p) => p.id === selectedPlan)
    setStatusMessage(
      flavor === 'foss'
        ? t('subStatusFossUnlocked')
        : t('subStatusPlanActive', { plan: chosen?.name ?? t('settingsPlanProName') }),
    )
  }

  const handleRestore = () => {
    setTier('pro')
    setStatusMessage(t('subStatusRestored'))
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          className="btn btn-ghost px-3 py-1.5 text-xs"
          onClick={() => onNavigate('account')}
        >
          {t('subBackToSettings')}
        </button>
        <Badge tone={tier === 'pro' ? 'good' : 'neutral'} data-testid="current-plan-badge">
          {tier === 'pro' ? t('settingsPlanProName') : t('settingsPlanFreeName')}
        </Badge>
      </div>

      <ProPlanIllustration />

      <Card
        title={t('subYourPlanTitle')}
        action={
          <Badge tone={tier === 'pro' ? 'good' : 'warn'}>
            {tier === 'pro' ? t('subBadgeProActive') : t('freePlanBadge')}
          </Badge>
        }
      >
        <p className="text-sm text-ink-300">
          {tier === 'pro' ? t('subPlanProSummary') : t('subPlanFreeSummary')}
        </p>
      </Card>

      <Card title={t('subChoosePlanTitle')}>
        <div className="grid gap-3 sm:grid-cols-3">
          {plans.map((plan) => {
            const active = selectedPlan === plan.id
            return (
              <button
                key={plan.id}
                type="button"
                data-testid={`plan-${plan.id}`}
                aria-pressed={active}
                onClick={() => setSelectedPlan(plan.id)}
                className={`flex flex-col justify-between rounded-xl border p-3.5 text-start transition-colors ${
                  active
                    ? 'border-sole-500 bg-sole-500/12'
                    : 'border-ink-800 bg-ink-850 hover:border-ink-700'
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
            {tier === 'pro' ? t('subProUnlockedBtn') : t('subUnlockProBtn')}
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            data-testid="restore-purchases"
            onClick={handleRestore}
          >
            {t('subRestorePurchasesBtn')}
          </button>
          {flavor === 'play' && (
            <a
              href="https://play.google.com/store/account/subscriptions"
              target="_blank"
              rel="noreferrer"
              className="btn btn-ghost"
              data-testid="manage-subscription"
            >
              {t('subManageSubscriptionBtn')}
            </a>
          )}
        </div>

        {statusMessage && (
          <p
            className="mt-3 rounded-lg border border-meadow-600/35 bg-meadow-600/10 p-2.5 text-sm text-meadow-400"
            data-testid="subscription-status"
            role="status"
          >
            {statusMessage}
          </p>
        )}
      </Card>

      <Card title={t('subComparisonTitle')}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-ink-800 text-start text-xs uppercase tracking-wide text-ink-500">
                <th className="py-2 pe-4">{t('subColFeature')}</th>
                <th className="py-2 pe-4">{t('subColFree')}</th>
                <th className="py-2">{t('subColPro')}</th>
              </tr>
            </thead>
            <tbody>
              {comparison.map((row) => (
                <tr key={row.feature} className="border-b border-ink-850 last:border-0">
                  <td className="py-2.5 pe-4 font-medium text-ink-200">{row.feature}</td>
                  <td className="py-2.5 pe-4 text-ink-400">{row.free}</td>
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
            {t('settingsTermsLink')}
          </button>
          <span className="self-center" aria-hidden="true">
            &middot;
          </span>
          <button
            type="button"
            onClick={() => onOpenLegal('privacy')}
            className="inline-flex min-h-[44px] items-center font-semibold text-sole-400 hover:underline"
          >
            {t('settingsPrivacyPolicyLink')}
          </button>
        </div>
      </Card>
    </div>
  )
}
