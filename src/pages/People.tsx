import { useMemo, useState } from 'react'
import { SYSTEMS, SYSTEM_LABELS, chartForBrand, type System } from '@/engine'
import { useProfiles } from '@/lib/useProfiles'
import { useAuth } from '@/auth/AuthContext'
import { useEntitlements } from '@/state/EntitlementContext'
import { usePreferences } from '@/state/PreferencesContext'
import { formatLength } from '@/lib/preferences'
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
        title="The people"
        action={
          <Badge tone={syncState === 'error' ? 'warn' : 'good'}>
            {syncState === 'error'
              ? 'Not syncing'
              : user
                ? syncState === 'syncing'
                  ? 'Syncing'
                  : 'Synced'
                : 'On this phone'}
          </Badge>
        }
      >
        <p className="text-sm text-ink-300">
          Keep a profile for everyone whose feet you measure. Their sizes are kept with the
          photograph of the label they came from, so the app can tell you what that size is in every
          other brand.
        </p>
        {!entitlements.profiles && (
          <div className="mt-3 rounded-xl border border-ink-700 bg-ink-850 p-3">
            <p className="text-xs leading-relaxed text-ink-300">
              Saved people profiles and household label photos are included in Footprint Pro.
              Everything else stays unlocked.
            </p>
            <button
              type="button"
              className="btn btn-primary mt-2"
              data-testid="upgrade-people"
              onClick={() => (onNavigate ? onNavigate('subscription') : setTier('pro'))}
            >
              View Pro Plans
            </button>
          </div>
        )}

        <div className="mt-3 flex gap-2">
          <input
            className="field"
            data-testid="person-name"
            placeholder="A name"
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
            Add
          </button>
        </div>
      </Card>

      {profiles.length === 0 && (
        <Card>
          <p className="text-sm text-ink-400">
            Nobody yet. Add a name above, and measure a foot into it.
          </p>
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
  const deciding = decidingFoot(profile)

  return (
    <Card
      title={profile.name}
      action={
        <button type="button" className="btn btn-ghost" data-testid={`person-toggle-${profile.id}`} onClick={onToggle}>
          {open ? 'Close' : 'Open'}
        </button>
      }
    >
      <div className="grid gap-x-6 sm:grid-cols-2">
        <FootFigure
          label="The left foot"
          foot={profile.left}
          testId={`left-${profile.id}`}
        />
        <FootFigure
          label="The right foot"
          foot={profile.right}
          testId={`right-${profile.id}`}
        />
      </div>

      {deciding && (
        <p className="mt-3 text-sm text-ink-300" data-testid={`deciding-${profile.id}`}>
          The size is worked out from the longer foot, which is{' '}
          {formatLength(deciding.lengthMm, preferences.lengthUnit).primary}.
        </p>
      )}

      {profile.sizes.length > 0 && (
        <ul className="mt-3 space-y-2" data-testid={`sizes-${profile.id}`}>
          {profile.sizes.map((size) => (
            <li key={`${size.brand}-${size.system}`} className="flex items-center gap-3">
              {size.photo && (
                <img
                  src={size.photo}
                  alt={`The label for ${size.brand}`}
                  className="h-10 w-10 rounded object-cover"
                />
              )}
              <span className="text-sm text-ink-300">
                <span className="font-semibold text-ink-100">{size.label}</span>{' '}
                {SYSTEM_LABELS[size.system]} in {size.brand}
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
            Forget this person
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
  const formatted = foot ? formatLength(foot.lengthMm, preferences.lengthUnit) : null
  const widthFormatted =
    foot && foot.widthMm ? formatLength(foot.widthMm, preferences.lengthUnit) : null
  return (
    <div className="border-b border-ink-800 py-2" data-testid={testId}>
      <span className="text-sm text-ink-400">{label}</span>
      {foot && formatted ? (
        <span className="mt-1 block">
          <span className="tnum text-lg font-bold text-ink-100">{formatted.primary}</span>
          <span className="ml-2 text-xs text-ink-500">
            {widthFormatted ? `${widthFormatted.primary} wide` : 'width not measured'}
            {', measured '}
            {new Date(foot.measuredAt).toLocaleDateString()}
          </span>
        </span>
      ) : (
        <span className="mt-1 block text-sm text-ink-500">Not measured yet.</span>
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
  const [brand, setBrand] = useState('')
  const [system, setSystem] = useState<System>('us')
  const [label, setLabel] = useState('')
  const [photo, setPhoto] = useState<string | undefined>()
  const [busy, setBusy] = useState(false)

  const chart = useMemo(
    () => (brand.trim() ? chartForBrand(brand.trim().toLowerCase().replace(/\s+/g, '-'), 'men') : undefined),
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
      <span className="label">A size they wear</span>
      <div className="grid gap-2 sm:grid-cols-[1fr_auto_auto]">
        <input
          className="field"
          data-testid="size-brand"
          placeholder="The brand"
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
          placeholder="The size"
          value={label}
          onChange={(event) => setLabel(event.target.value)}
        />
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <label className="btn btn-ghost cursor-pointer" htmlFor="label-photo">
          {photo ? 'Change the photograph' : 'Photograph the label'}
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
        {busy && <span className="text-xs text-ink-500">Making the photograph smaller...</span>}
        {photo && (
          <img src={photo} alt="The label" className="h-10 w-10 rounded object-cover" />
        )}
        <button
          type="button"
          className="btn btn-primary"
          data-testid="size-add"
          disabled={!brand.trim() || !label.trim()}
          onClick={add}
        >
          Add the size
        </button>
      </div>

      {chart && (
        <p className="mt-2 text-xs text-ink-500">
          {chart.brand}'s chart is in the app, so this size can be compared with the others.
        </p>
      )}
    </div>
  )
}
