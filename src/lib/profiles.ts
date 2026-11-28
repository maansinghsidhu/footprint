/**
 * The people whose feet are measured.
 *
 * A profile is a person, their two feet, and the sizes they wear. The list
 * lives on the device and, for a signed-in account, in the cloud. The two
 * are merged, newest copy wins, so a person saved on one phone shows up on
 * the other.
 *
 * The cloud half is in `profiles-cloud.ts`, so that this file stays a plain
 * set of functions and can be tested without a browser.
 */
import type { System } from '@/engine'

/** One foot, measured. */
export interface SavedFoot {
  /** The length of the foot, in millimetres. */
  lengthMm: number
  /** The width at the ball, in millimetres, when it was measured. */
  widthMm: number | null
  /** When it was measured. */
  measuredAt: number
  /** How sure the measurement was. */
  confidence: 'high' | 'medium' | 'low'
}

/** A size somebody wears, and the label it came from. */
export interface WornSize {
  /** The brand the size is in. */
  brand: string
  /** The scale the size is given in. */
  system: System
  /** The size itself. */
  label: string
  /** A photograph of the label, made small. */
  photo?: string
}

/** A person. */
export interface Profile {
  id: string
  /** Their name. */
  name: string
  /** The left foot, when it has been measured. */
  left?: SavedFoot
  /** The right foot, when it has been measured. */
  right?: SavedFoot
  /** The sizes they wear. */
  sizes: WornSize[]
  /** When the profile was made. */
  createdAt: number
  /** When it was last changed. */
  updatedAt: number
}

const LOCAL_KEY = 'footprint.profiles.v1'

/** How many photographs one person keeps. */
export const MAX_PHOTOS = 6

/** Read a value that might not be there. */
function safeParse<T>(raw: string | null): T | null {
  if (!raw) return null
  try {
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

/** Is this a profile? */
function isProfile(value: unknown): value is Profile {
  if (typeof value !== 'object' || value === null) return false
  const profile = value as Partial<Profile>
  return typeof profile.id === 'string' && typeof profile.name === 'string'
}

/** The profiles on this device. */
export function listLocalProfiles(): Profile[] {
  const all = safeParse<Profile[]>(window.localStorage.getItem(LOCAL_KEY)) ?? []
  return all.filter(isProfile).sort((a, b) => b.updatedAt - a.updatedAt)
}

/** Keep a profile on this device. */
export function saveLocalProfile(profile: Profile): void {
  const all = listLocalProfiles().filter((one) => one.id !== profile.id)
  all.push(profile)
  window.localStorage.setItem(LOCAL_KEY, JSON.stringify(all))
}

/** Forget a profile on this device. */
export function deleteLocalProfile(id: string): void {
  window.localStorage.setItem(
    LOCAL_KEY,
    JSON.stringify(listLocalProfiles().filter((one) => one.id !== id)),
  )
}

/**
 * Combine the profiles on this device with the ones in the cloud.
 *
 * The copy that was changed most recently wins, and anything that only
 * exists on this device is kept, so switching devices never throws work
 * away.
 */
export function mergeProfiles(local: Profile[], cloud: Profile[]): Profile[] {
  const byId = new Map<string, Profile>()
  for (const profile of local) byId.set(profile.id, profile)
  for (const profile of cloud) {
    const existing = byId.get(profile.id)
    if (!existing || profile.updatedAt >= existing.updatedAt) byId.set(profile.id, profile)
  }
  return [...byId.values()].sort((a, b) => b.updatedAt - a.updatedAt)
}

/**
 * The foot that decides the size.
 *
 * A shoe is fitted to the longer foot, so that is the one the sizes are
 * worked out from.
 */
export function decidingFoot(profile: Profile): SavedFoot | null {
  if (profile.left && profile.right) {
    return profile.left.lengthMm >= profile.right.lengthMm ? profile.left : profile.right
  }
  return profile.left ?? profile.right ?? null
}

/**
 * A profile with a foot measured.
 *
 * The foot that is not there is left alone, so measuring the left foot does
 * not lose the right one.
 */
export function withFoot(
  profile: Profile,
  foot: 'left' | 'right',
  measurement: SavedFoot,
): Profile {
  return {
    ...profile,
    [foot]: measurement,
    updatedAt: Date.now(),
  }
}

/**
 * A profile with a size added.
 *
 * A brand is one size at a time, so adding a size for a brand replaces the
 * old one, and the photographs are kept to a number that fits in a document.
 */
export function withSize(profile: Profile, size: WornSize): Profile {
  const others = profile.sizes.filter(
    (one) => !(one.brand === size.brand && one.system === size.system),
  )
  const sizes = [size, ...others]

  const withPhotos = sizes.filter((one) => one.photo !== undefined).slice(0, MAX_PHOTOS)
  const withoutPhotos = sizes.filter((one) => one.photo === undefined)

  return {
    ...profile,
    sizes: [...withPhotos, ...withoutPhotos],
    updatedAt: Date.now(),
  }
}

/** A new profile. */
export function newProfile(name: string): Profile {
  const now = Date.now()
  return {
    id: `${now}-${Math.round(Math.random() * 1000)}`,
    name: name.trim() || 'Somebody',
    sizes: [],
    createdAt: now,
    updatedAt: now,
  }
}
