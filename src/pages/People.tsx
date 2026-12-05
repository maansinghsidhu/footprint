import { useMemo, useState } from 'react'
import { SYSTEMS, SYSTEM_LABELS, chartForBrand, type System } from '@/engine'
import { useProfiles } from '@/lib/useProfiles'
import { useAuth } from '@/auth/AuthContext'
import { useEntitlements } from '@/state/EntitlementContext'
import { usePreferences } from '@/state/PreferencesContext'
import { useI18n } from '@/i18n'
import { formatLengthLocalized } from '@/i18n/engineDisplay'
import {
  newProfile,
  decidingFoot,
  withSize,
  type Profile,
  type SavedFoot,
} from '@/lib/profiles'
import { shrinkPhoto } from '@/lib/photo'
import { Badge, Card } from '@/components/ui'

/**
 * The people.
 *
 * A profile for each person in the household, their two feet, and the sizes
 * they wear. The measurements are the ones the camera took, and the sizes
 * are what the labels in their shoes say.
 */
export function PeoplePage({
  onNavigate,
}: {
  onNavigate?: (route: 'subscription') => void
}) {
  const { profiles, syncState, save, remove } = useProfiles()
  const { user } = useAuth()
  const { entitlements, setTier } = useEntitlements()
  const { t } = useI18n()

  const [name, setName] = useState('')
  const [open, setOpen] = useState<string | null>(null)

  const add = () => {
    if (!entitlements.profiles) return
    const profile = newProfile(name)
    save(profile)
    setName('')
    setOpen(profile.id)
  }

  return (
    <div className="space-y-4">
      <Card
        title={t('peopleTitle')}
        action={
          <Badge tone={syncState === 'error' ? 'warn' : 'good'}>
            {syncState === 'error'
              ? t('peopleSyncError')
              : user
                ? syncState === 'syncing'
                  ? t('peopleSyncing')
                  : t('peopleSynced')
                : t('peopleOnPhone')}
          </Badge>
        }
      >
        <p className="text-sm text-ink-300">{t('peopleIntro')}</p>
        {!entitlements.profiles && (
          <div className="mt-3 rounded-xl border border-ink-700 bg-ink-850 p-3">
            <p className="text-xs leading-relaxed text-ink-300">{t('peopleProGate')}</p>
            <button
              type="button"
              className="btn btn-primary mt-2"
              data-testid="upgrade-people"
              onClick={() => (onNavigate ? onNavigate('subscription') : setTier('pro'))}
            >
              {t('chartsViewProPlans')}
            </button>
          </div>
        )}

        <div className="mt-3 flex gap-2">
          <input
            className="field"
            data-testid="person-name"
            aria-label={t('peopleNamePlaceholder')}
            placeholder={t('peopleNamePlaceholder')}
            disabled={!entitlements.profiles}
            value={name}
            onChange={(event) => setName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && name.trim() && entitlements.profiles) add()
            }}
          />
          <button
            type="button"
            className="btn btn-primary shrink-0"
            data-testid="person-add"
            disabled={!entitlements.profiles || !name.trim()}
            onClick={add}
          >
            {t('peopleAddBtn')}
          </button>
        </div>
      </Card>

      {profiles.length === 0 && (
        <Card>
          <p className="text-sm text-ink-400">{t('peopleEmpty')}</p>
        </Card>
      )}

      {profiles.map((profile) => (
        <PersonCard
          key={profile.id}
          profile={profile}
          open={open === profile.id}
          onToggle={() => setOpen(open === profile.id ? null : profile.id)}
          onSave={save}
          onRemove={remove}
        />
      ))}
    </div>
  )
}

/** One person. */
function PersonCard({
  profile,
  open,
  onToggle,
  onSave,
  onRemove,
}: {
  profile: Profile
  open: boolean
  onToggle: () => void
  onSave: (profile: Profile) => void
  onRemove: (id: string) => void
}) {
  const { preferences } = usePreferences()
  const { t } = useI18n()
  const deciding = decidingFoot(profile)

  return (
    <Card
      title={profile.name}
      action={
        <button
          type="button"
          className="btn btn-ghost"
          data-testid={`person-toggle-${profile.id}`}
          onClick={onToggle}
        >
          {open ? t('peopleCloseBtn') : t('peopleOpenBtn')}
        </button>
      }
    >
      <div className="grid gap-x-6 sm:grid-cols-2">
        <FootFigure label={t('peopleLeftFoot')} foot={profile.left} testId={`left-${profile.id}`} />
        <FootFigure
          label={t('peopleRightFoot')}
          foot={profile.right}
          testId={`right-${profile.id}`}
        />
      </div>

      {deciding && (
        <p className="mt-3 text-sm text-ink-300" data-testid={`deciding-${profile.id}`}>
          {t('peopleDecidingFoot', {
            length: formatLengthLocalized(deciding.lengthMm, preferences.lengthUnit, t).primary,
          })}
        </p>
      )}

      {profile.sizes.length > 0 && (
        <ul className="mt-3 space-y-2" data-testid={`sizes-${profile.id}`}>
          {profile.sizes.map((size) => (
            <li key={`${size.brand}-${size.system}`} className="flex items-center gap-3">
              {size.photo && (
                <img
                  src={size.photo}
                  alt={t('peopleLabelAlt', { brand: size.brand })}
                  className="h-10 w-10 rounded object-cover"
                />
              )}
              <span className="text-sm text-ink-300">
                <span className="font-semibold text-ink-100">{size.label}</span>{' '}
                {t('peopleSizeInBrand', {
                  system: SYSTEM_LABELS[size.system],
                  brand: size.brand,
                })}
              </span>
            </li>
          ))}
        </ul>
      )}

      {open && (
        <div className="mt-4 space-y-4 border-t border-ink-800 pt-4">
          <AddSize profile={profile} onSave={onSave} />
          <button
            type="button"
            className="btn btn-ghost"
            data-testid={`person-remove-${profile.id}`}
            onClick={() => onRemove(profile.id)}
          >
            {t('peopleForgetPerson')}
          </button>
        </div>
      )}
    </Card>
  )
}

/** One foot, measured. */
function FootFigure({
  label,
  foot,
  testId,
}: {
  label: string
  foot: SavedFoot | undefined
  testId: string
}) {
  const { preferences } = usePreferences()
  const { t, intlLocale } = useI18n()
  const formatted = foot ? formatLengthLocalized(foot.lengthMm, preferences.lengthUnit, t) : null
  const widthFormatted =
    foot && foot.widthMm ? formatLengthLocalized(foot.widthMm, preferences.lengthUnit, t) : null
  return (
    <div className="border-b border-ink-800 py-2" data-testid={testId}>
      <span className="text-sm text-ink-400">{label}</span>
      {foot && formatted ? (
        <span className="mt-1 block">
          <span className="tnum text-lg font-bold text-ink-100">{formatted.primary}</span>
          <span className="ms-2 text-xs text-ink-500">
            {widthFormatted
              ? t('peopleWidthWide', { width: widthFormatted.primary })
              : t('peopleWidthNotMeasured')}
            {t('peopleMeasuredDate', {
              date: new Date(foot.measuredAt).toLocaleDateString(intlLocale),
            })}
          </span>
        </span>
      ) : (
        <span className="mt-1 block text-sm text-ink-500">{t('peopleNotMeasuredYet')}</span>
      )}
    </div>
  )
}

/**
 * Adding a size somebody wears.
 *
 * The size is read off the label in the shoe, and a photograph of the label
 * is kept with it.
 */
function AddSize({
  profile,
  onSave,
}: {
  profile: Profile
  onSave: (profile: Profile) => void
}) {
  const { t } = useI18n()
  const [brand, setBrand] = useState('')
  const [system, setSystem] = useState<System>('us')
  const [label, setLabel] = useState('')
  const [photo, setPhoto] = useState<string | undefined>()
  const [busy, setBusy] = useState(false)

  const chart = useMemo(
    () =>
      brand.trim()
        ? chartForBrand(brand.trim().toLowerCase().replace(/\s+/g, '-'), 'men')
        : undefined,
    [brand],
  )

  const add = () => {
    if (!brand.trim() || !label.trim()) return
    onSave(
      withSize(profile, {
        brand: brand.trim(),
        system,
        label: label.trim(),
        ...(photo ? { photo } : {}),
      }),
    )
    setBrand('')
    setLabel('')
    setPhoto(undefined)
  }

  return (
    <div>
      <span className="label">{t('peopleSizeTheyWear')}</span>
      <div className="grid gap-2 sm:grid-cols-[1fr_auto_auto]">
        <input
          className="field"
          data-testid="size-brand"
          aria-label={t('peopleBrandPlaceholder')}
          placeholder={t('peopleBrandPlaceholder')}
          value={brand}
          onChange={(event) => setBrand(event.target.value)}
        />
        <select
          className="field"
          value={system}
          onChange={(event) => setSystem(event.target.value as System)}
        >
          {SYSTEMS.map((one) => (
            <option key={one} value={one}>
              {SYSTEM_LABELS[one]}
            </option>
          ))}
        </select>
        <input
          className="field"
          data-testid="size-label"
          aria-label={t('peopleSizePlaceholder')}
          placeholder={t('peopleSizePlaceholder')}
          value={label}
          onChange={(event) => setLabel(event.target.value)}
        />
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <label className="btn btn-ghost cursor-pointer" htmlFor="label-photo">
          {photo ? t('peoplePhotoChange') : t('peoplePhotoTake')}
        </label>
        <input
          id="label-photo"
          type="file"
          accept="image/*"
          className="hidden"
          data-testid="label-photo"
          onChange={(event) => {
            const file = event.target.files?.[0]
            if (!file) return
            setBusy(true)
            shrinkPhoto(file)
              .then(setPhoto)
              .catch(() => undefined)
              .finally(() => {
                setBusy(false)
                event.target.value = ''
              })
          }}
        />
        {busy && <span className="text-xs text-ink-500">{t('peoplePhotoShrinking')}</span>}
        {photo && (
          <img src={photo} alt={t('peoplePhotoAlt')} className="h-10 w-10 rounded object-cover" />
        )}
        <button
          type="button"
          className="btn btn-primary"
          data-testid="size-add"
          disabled={!brand.trim() || !label.trim()}
          onClick={add}
        >
          {t('peopleAddSizeBtn')}
        </button>
      </div>

      {chart && (
        <p className="mt-2 text-xs text-ink-500">
          {t('peopleBrandChartHint', { brand: chart.brand })}
        </p>
      )}
    </div>
  )
}
