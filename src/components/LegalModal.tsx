import { useEffect } from 'react'
import { useI18n } from '@/i18n'

export type LegalDoc = 'privacy' | 'terms' | 'licenses'

export function LegalModal({
  doc,
  isFoss,
  supportEmail,
  onClose,
}: {
  doc: LegalDoc | null
  isFoss: boolean
  supportEmail: string
  onClose: () => void
}) {
  const { t } = useI18n()

  useEffect(() => {
    if (!doc) return
    window.scrollTo({ top: 0 })
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [doc, onClose])

  if (!doc) return null

  return (
    <div
      className="mx-auto max-w-2xl"
      role="dialog"
      aria-labelledby="legal-modal-title"
      data-testid="legal-modal"
    >
      <div className="card p-5">
        <div className="flex items-start justify-between gap-3 border-b border-ink-800 pb-3">
          <h2 id="legal-modal-title" className="font-serif text-lg font-bold text-ink-100">
            {doc === 'privacy'
              ? t('settingsPrivacyPolicyLink')
              : doc === 'terms'
                ? t('settingsTermsLink')
                : t('legalLicensesTitle')}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-ghost px-3 py-1.5 text-xs"
            data-testid="legal-modal-close"
          >
            {t('legalCloseBtn')}
          </button>
        </div>

        <div className="mt-4 space-y-3 text-sm leading-relaxed text-ink-300">
          {doc === 'privacy' && (
            <>
              <p>{t('legalPrivacyP1', { packageId: 'app.footprint.size' })}</p>
              <p className="font-semibold text-ink-100">{t('legalPrivacyP2')}</p>
              <p>{t('legalPrivacyP3')}</p>
              <p>{isFoss ? t('legalPrivacyFoss') : t('legalPrivacyPlay')}</p>
              <p className="text-xs text-ink-500">
                {t('legalPrivacySupport', { email: supportEmail })}
              </p>
            </>
          )}

          {doc === 'terms' && (
            <>
              <p>{t('legalTermsP1')}</p>
              <p>{t('legalTermsP2')}</p>
              <p>{t('legalTermsP3')}</p>
              <p className="text-xs text-ink-500">
                {t('legalTermsContact', { email: supportEmail })}
              </p>
            </>
          )}

          {doc === 'licenses' && (
            <>
              <p>{t('legalLicensesIntro')}</p>
              <ul className="list-disc space-y-1.5 ps-5 text-xs text-ink-300">
                <li>{t('legalLicenseStride')}</li>
                <li>{t('legalLicenseReact')}</li>
                <li>{t('legalLicenseCapacitor')}</li>
                <li>{t('legalLicenseTailwind')}</li>
                <li>{t('legalLicenseJsPdf')}</li>
              </ul>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
