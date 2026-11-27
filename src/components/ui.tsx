import type { ReactNode } from 'react'

export type Tone = 'neutral' | 'accent' | 'good' | 'warn'

export function Badge({
  tone = 'neutral',
  className = '',
  children,
}: {
  tone?: Tone
  className?: string
  children: ReactNode
}) {
  const tones: Record<Tone, string> = {
    neutral: 'bg-ink-800 text-ink-300 border-ink-700',
    accent: 'bg-sole-500/15 text-sole-400 border-sole-500/40',
    good: 'bg-meadow-600/15 text-meadow-400 border-meadow-600/40',
    warn: 'bg-alert-600/15 text-alert-400 border-alert-600/40',
  }
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  )
}

export function Card({
  title,
  children,
  action,
}: {
  title?: string
  children: ReactNode
  action?: ReactNode
}) {
  return (
    <section className="card p-4">
      {(title || action) && (
        <header className="mb-3 flex items-center justify-between gap-2">
          {title && <h2 className="text-sm font-bold text-ink-100">{title}</h2>}
          {action}
        </header>
      )}
      {children}
    </section>
  )
}

/**
 * A set of buttons where one is picked.
 *
 * It is a group of buttons rather than a list box, because the options are
 * short and the picked one has to be obvious at a glance.
 */
export function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
  testId,
}: {
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
  label?: string
  testId?: string
}) {
  return (
    <div>
      {label && <span className="label">{label}</span>}
      <div
        className="inline-flex w-full rounded-lg border border-ink-700 bg-ink-850 p-0.5"
        role="group"
        aria-label={label}
        data-testid={testId}
      >
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={value === option.value}
            data-testid={`${testId ?? 'segment'}-${option.value}`}
            className={`flex-1 rounded-md px-2 py-1.5 text-sm font-semibold transition-colors ${
              value === option.value
                ? 'bg-ink-700 text-ink-100'
                : 'text-ink-400 hover:text-ink-200'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  )
}

/** A label and a value, side by side, for a list of figures. */
export function Figure({
  label,
  value,
  hint,
  testId,
}: {
  label: string
  value: string
  hint?: string
  testId?: string
}) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-ink-800 py-2 last:border-0">
      <span className="text-sm text-ink-400">{label}</span>
      <span className="text-right">
        <span className="tnum text-lg font-bold text-ink-100" data-testid={testId}>
          {value}
        </span>
        {hint && <span className="ml-2 text-xs text-ink-500">{hint}</span>}
      </span>
    </div>
  )
}
