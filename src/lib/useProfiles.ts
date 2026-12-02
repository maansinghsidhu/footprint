import { useCallback, useEffect, useState } from 'react'
import { flavorBackend } from '@flavor'
import { useAuth } from '@/auth/AuthContext'
import { useEntitlements } from '@/state/EntitlementContext'
import {
  deleteLocalProfile,
  listLocalProfiles,
  mergeProfiles,
  saveLocalProfile,
  type Profile,
} from '@/lib/profiles'

export type SyncState = 'idle' | 'syncing' | 'error'

function isOffline(): boolean {
  return typeof navigator !== 'undefined' && navigator.onLine === false
}

function withTimeout<T>(promise: Promise<T>, ms = 8000): Promise<T> {
  return new Promise((resolve, reject) => {
    const id = setTimeout(() => reject(new Error('Sync timed out')), ms)
    promise.then(
      (v) => {
        clearTimeout(id)
        resolve(v)
      },
      (err) => {
        clearTimeout(id)
        reject(err)
      },
    )
  })
}

export function useProfiles() {
  const { user } = useAuth()
  const { entitlements } = useEntitlements()
  const syncsToCloud =
    flavorBackend.flavor === 'play' &&
    flavorBackend.isFirebaseConfigured &&
    user !== null &&
    entitlements.profiles
  const [profiles, setProfiles] = useState<Profile[]>(() => listLocalProfiles())
  const [syncState, setSyncState] = useState<SyncState>(() =>
    syncsToCloud ? 'syncing' : 'idle',
  )
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null)

  const syncKey = syncsToCloud && user ? user.uid : null
  const [lastSyncKey, setLastSyncKey] = useState<string | null>(syncKey)
  if (syncKey !== lastSyncKey) {
    setLastSyncKey(syncKey)
    setSyncState(syncKey ? 'syncing' : 'idle')
  }

  const refreshLocal = useCallback(() => {
    setProfiles(listLocalProfiles())
  }, [])

  const load = useCallback(async (): Promise<boolean> => {
    if (!syncsToCloud || !user) {
      setProfiles(listLocalProfiles())
      setSyncState('idle')
      return false
    }
    if (isOffline()) {
      setProfiles(listLocalProfiles())
      setSyncState('error')
      return false
    }
    setSyncState('syncing')
    try {
      const local = listLocalProfiles()
      const cloud = await withTimeout(flavorBackend.listCloudProfiles(user.uid))
      const merged = mergeProfiles(local, cloud)
      for (const one of merged) {
        saveLocalProfile(one)
      }
      const cloudById = new Map(cloud.map((c) => [c.id, c]))
      for (const one of merged) {
        const remote = cloudById.get(one.id)
        if (!remote || one.updatedAt > remote.updatedAt) {
          await withTimeout(flavorBackend.saveCloudProfile(user.uid, one))
        }
      }
      setProfiles(merged)
      setSyncState('idle')
      setLastSyncedAt(Date.now())
      return true
    } catch {
      setProfiles(listLocalProfiles())
      setSyncState('error')
      return false
    }
  }, [syncsToCloud, user])

  useEffect(() => {
    if (!syncsToCloud || !user) return
    let cancelled = false
    const req = isOffline()
      ? Promise.reject(new Error('offline'))
      : withTimeout(flavorBackend.listCloudProfiles(user.uid))
    req
      .then((cloud) => {
        if (cancelled) return
        const merged = mergeProfiles(listLocalProfiles(), cloud)
        for (const one of merged) saveLocalProfile(one)
        setProfiles(merged)
        setSyncState('idle')
        setLastSyncedAt(Date.now())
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

  const save = useCallback(
    async (profile: Profile) => {
      saveLocalProfile(profile)
      setProfiles((current) =>
        mergeProfiles([profile, ...current.filter((one) => one.id !== profile.id)], []),
      )
      if (!syncsToCloud || !user || isOffline()) return
      try {
        await withTimeout(flavorBackend.saveCloudProfile(user.uid, profile))
        setLastSyncedAt(Date.now())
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
      if (!syncsToCloud || !user || isOffline()) return
      try {
        await withTimeout(flavorBackend.deleteCloudProfile(user.uid, id))
        setLastSyncedAt(Date.now())
      } catch {
        /* local delete stays intact */
      }
    },
    [syncsToCloud, user],
  )

  return { profiles, syncState, syncsToCloud, lastSyncedAt, load, refreshLocal, save, remove }
}
