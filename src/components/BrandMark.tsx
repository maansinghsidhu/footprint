/**
 * Bespoke Brannock-ledger vector illustrations matching Footprint's design identity.
 */
export function AuthHeroIllustration({ isFoss = false }: { isFoss?: boolean }) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-ink-800 bg-ink-850/70 p-4">
      <svg
        viewBox="0 0 360 132"
        className="h-auto w-full"
        role="img"
        aria-label={
          isFoss
            ? 'Footprint Brannock caliper emblem for local-only storage'
            : 'Footprint Brannock caliper emblem with optional cloud backup'
        }
      >
        {/* Graduated brass ruler track */}
        <rect x="16" y="20" width="328" height="92" rx="14" fill="var(--color-ink-900)" stroke="var(--color-ink-700)" strokeWidth="1.5" />
        <line x1="36" y1="96" x2="324" y2="96" stroke="var(--color-sole-500)" strokeWidth="2" />
        {[44, 68, 92, 116, 140, 164, 188, 212, 236, 260, 284, 308].map((x, idx) => (
          <line
            key={x}
            x1={x}
            y1={idx % 2 === 0 ? 84 : 89}
            x2={x}
            y2="96"
            stroke="var(--color-sole-500)"
            strokeWidth={idx % 2 === 0 ? 2 : 1.25}
          />
        ))}

        {/* Stylised foot sole silhouette */}
        <g transform="translate(52, 26) rotate(90 30 30)">
          <ellipse cx="26" cy="24" rx="14" ry="24" fill="var(--color-sole-500)" opacity="0.9" />
          <ellipse cx="22" cy="54" rx="10" ry="12" fill="var(--color-sole-500)" opacity="0.9" />
          <circle cx="36" cy="4" r="4.2" fill="var(--color-sole-500)" />
          <circle cx="44" cy="9" r="3.4" fill="var(--color-sole-500)" />
          <circle cx="49" cy="16" r="2.8" fill="var(--color-sole-500)" />
        </g>

        {/* Brass sliding heel-to-ball caliper */}
        <rect x="148" y="34" width="6" height="62" rx="3" fill="var(--color-sole-400)" />
        <rect x="141" y="32" width="20" height="8" rx="3" fill="var(--color-sole-500)" />

        {/* Scale readout */}
        <text
          x="192"
          y="55"
          fontSize="11"
          fontWeight="700"
          letterSpacing="1.5"
          fill="var(--color-sole-400)"
        >
          {isFoss ? 'ON-DEVICE LEDGER' : 'BRANNOCK CLOUD SYNC'}
        </text>
        <text x="192" y="75" fontSize="13" fontWeight="600" fill="var(--color-ink-100)">
          {isFoss ? 'Zero trackers · Pure offline' : '27.0 cm · US 9.5 · EU 42.5'}
        </text>
      </svg>
    </div>
  )
}

export function ProPlanIllustration() {
  return (
    <div className="overflow-hidden rounded-xl border border-sole-500/35 bg-sole-500/10 p-4">
      <div className="flex items-center gap-4">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-sole-500 text-[var(--color-sole-on-accent)] shadow-sm">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M7 3c2.5 0 4 2 4 5 0 2.5-.5 4-1 5.5-.4 1.2-.6 2-.6 3 0 2 1 2.5 2 2.5h3c1 0 1.6-.6 1.6-2V6h2v11c0 2.4-1.6 4-3.8 4H9c-2.8 0-4-1.8-4-4 0-1.6.4-2.7 1-4C6.8 11.4 7 10 7 8.5 7 5.5 5.5 3 3 3v2h4Z" />
          </svg>
        </span>
        <div className="min-w-0">
          <p className="font-serif text-base font-bold text-ink-100">
            Every brand last, measured to the millimetre
          </p>
          <p className="mt-0.5 text-xs text-ink-300">
            Unlock all 6 brand packs (126 brands), cross-brand matrix comparisons, custom brand
            charts, and unlimited household profiles.
          </p>
        </div>
      </div>
    </div>
  )
}
