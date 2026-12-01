import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '@/auth/AuthContext'
import { useEntitlements } from '@/state/EntitlementContext'
import {
  deleteLocalProfile,
  listLocalProfiles,
  mergeProfiles,
  saveLocalProfile,
  type Profile,
} from '@/lib/profiles'
import {
  deleteCloudProfile,
  listCloudProfiles,
  saveCloudProfile,
} from '@/lib/profiles-cloud'

/**
 * The people whose feet are measured.
 *
 * The list lives on the device and, for a signed-in account, in the cloud.
 * The two are merged, newest copy wins, so a person saved on one device
 * shows up on the other.
 */
export type SyncState = 'idle' | 'syncing' | 'error'

export function useProfiles() {
  const { user } = useAuth()
  const { entitlements } = useEntitlements()
  const syncsToCloud = user !== null && entitlements.profiles
  const [profiles, setProfiles] = useState<Profile[]>(() => listLocalProfiles())
  const [syncState, setSyncState] = useState<SyncState>(() =>
    syncsToCloud ? 'syncing' : 'idle',
  )

  const syncKey = syncsToCloud && user ? user.uid : null
  const [lastSyncKey, setLastSyncKey] = useState<string | null>(syncKey)
  if (syncKey !== lastSyncKey) {
    setLastSyncKey(syncKey)
    setSyncState(syncKey ? 'syncing' : 'idle')
  }

  const load = useCallback(async () => {
    if (!syncsToCloud || !user) {
      setProfiles(listLocalProfiles())
      return
    }
    setSyncState('syncing')
    try {
      const cloud = await listCloudProfiles(user.uid)
      setProfiles(mergeProfiles(listLocalProfiles(), cloud))
      setSyncState('idle')
    } catch {
      // The device copy still works. The cloud copy is not available right
      // now, so say so rather than showing a stale list as if it were current.
      setProfiles(listLocalProfiles())
      setSyncState('error')
    }
  }, [syncsToCloud, user])

  // Pull the cloud copy in the background. The state changes happen in the
  // promise callbacks, so the list renders the device copy straight away.
  useEffect(() => {
    if (!syncsToCloud || !user) return
    let cancelled = false
    listCloudProfiles(user.uid)
      .then((cloud) => {
        if (cancelled) return
        setProfiles(mergeProfiles(listLocalProfiles(), cloud))
        setSyncState('idle')
      })
      .catch(() => {
        if (cancelled) return
        setProfiles(listLocalProfiles())
        setSyncState('error')
      })
    return () => {
      cancelled = true
    }
  }, [syncsToCloud, user])

  /** Keep a profile, here and in the cloud. */
  const save = useCallback(
    async (profile: Profile) => {
      saveLocalProfile(profile)
      setProfiles((current) =>
        mergeProfiles(
          [profile, ...current.filter((one) => one.id !== profile.id)],
          [],
        ),
      )
      if (!syncsToCloud || !user) return
      try {
        await saveCloudProfile(user.uid, profile)
      } catch {
        setSyncState('error')
      }
    },
    [syncsToCloud, user],
  )

  const remove = useCallback(
    async (id: string) => {
      deleteLocalProfile(id)
      setProfiles((current) => current.filter((one) => one.id !== id))
      if (!syncsToCloud || !user) return
      try {
        await deleteCloudProfile(user.uid, id)
      } catch {
        // Leaving a copy behind in the cloud is better than losing the delete.
      }
    },
    [syncsToCloud, user],
  )

  return { profiles, syncState, syncsToCloud, load, save, remove }
}
