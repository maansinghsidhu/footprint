import { Card } from '@/components/ui'
import { useI18n } from '@/i18n'

export function HelpPage() {
  const { t } = useI18n()

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card title={t('helpMeaningTitle')}>
        <p className="text-sm text-ink-300">{t('helpMeaningP1')}</p>
        <p className="mt-2 text-sm text-ink-300">{t('helpMeaningP2')}</p>
        <p className="mt-2 text-sm text-ink-300">{t('helpMeaningP3')}</p>
      </Card>

      <Card title={t('helpNumbersTitle')}>
        <p className="text-sm text-ink-300">{t('standardSourceFull')}.</p>
        <p className="mt-2 text-sm text-ink-300">{t('helpNumbersP2')}</p>
        <p className="mt-2 text-sm text-ink-300">{t('helpNumbersP3')}</p>
      </Card>

      <Card title={t('helpMeasureTitle')}>
        <p className="text-sm text-ink-300">{t('helpMeasureP1')}</p>
        <p className="mt-2 text-sm text-ink-300">{t('helpMeasureP2')}</p>
      </Card>

      <Card title={t('helpNotDoTitle')}>
        <p className="text-sm text-ink-300">{t('helpNotDoP1')}</p>
        <p className="mt-2 text-sm text-ink-300">{t('helpNotDoP2')}</p>
      </Card>
    </div>
  )
}
