import { useEffect } from 'react'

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
  useEffect(() => {
    if (!doc) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [doc, onClose])

  if (!doc) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      data-testid="legal-modal"
    >
      <div className="card max-h-[85dvh] w-full max-w-lg overflow-y-auto p-5">
        <div className="flex items-start justify-between gap-3 border-b border-ink-800 pb-3">
          <h2 id="legal-modal-title" className="font-serif text-lg font-bold text-ink-100">
            {doc === 'privacy'
              ? 'Privacy Policy'
              : doc === 'terms'
                ? 'Terms of Service'
                : 'Open-Source Licenses'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-ghost px-3 py-1.5 text-xs"
            data-testid="legal-modal-close"
          >
            Close
          </button>
        </div>

        <div className="mt-4 space-y-3 text-sm leading-relaxed text-ink-300">
          {doc === 'privacy' && (
            <>
              <p>
                Footprint (<code className="font-mono text-xs">app.footprint.size</code>) is built
                offline-first. All size conversions, brand chart lookups, and camera foot
                measurements run directly on your device.
              </p>
              <p className="font-semibold text-ink-100">
                Foot photographs never leave your phone.
              </p>
              <p>
                Images captured on the Measure tab are processed locally in memory and are never
                uploaded or stored on any server.
              </p>
              {isFoss ? (
                <p>
                  This FOSS edition contains zero Firebase, zero Google Play Services, zero ads, and
                  zero analytics. All saved people, custom charts, and preferences remain strictly on
                  this device.
                </p>
              ) : (
                <p>
                  If you optionally sign in, only your email address, display name, saved household
                  profiles (with any optional shoe-label photos you attach), and custom charts are
                  synced to your private user record in Footprint&apos;s isolated database. You can
                  delete your account and all cloud data anytime from Settings.
                </p>
              )}
              <p className="text-xs text-ink-500">
                Support &amp; privacy inquiries: {supportEmail}
              </p>
            </>
          )}

          {doc === 'terms' && (
            <>
              <p>
                Footprint provides shoe size conversions based on published standards (ISO 9235,
                ISO 2816, and Brannock scales) and transcribed brand size charts as a sizing guide.
              </p>
              <p>
                Shoe fit also depends on width, volume, arch shape, and manufacturer last updates.
                Always verify final fit against the retailer&apos;s current guide when purchasing
                footwear.
              </p>
              <p>
                Pro subscriptions and lifetime unlocks are managed through Google Play and can be
                cancelled or restored via Google Play Subscriptions.
              </p>
              <p className="text-xs text-ink-500">Contact: {supportEmail}</p>
            </>
          )}

          {doc === 'licenses' && (
            <>
              <p>Footprint includes open-source software and open sizing datasets:</p>
              <ul className="list-disc space-y-1.5 pl-5 text-xs text-ink-300">
                <li>
                  <strong>Brand size chart transcriptions</strong> — derived from the MIT-licensed
                  Stride project dataset and published market conversion tables.
                </li>
                <li>
                  <strong>React &amp; React DOM</strong> — MIT License.
                </li>
                <li>
                  <strong>Capacitor Android Runtime</strong> — MIT License.
                </li>
                <li>
                  <strong>Tailwind CSS</strong> — MIT License.
                </li>
                <li>
                  <strong>jsPDF &amp; jsPDF-AutoTable</strong> — MIT License (used offline for the
                  printable calibration sheet).
                </li>
              </ul>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
