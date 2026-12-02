import { useCallback, useEffect, useState } from 'react'
import { flavorBackend } from '@flavor'
import { useAuth } from '@/auth/AuthContext'
import { useEntitlements } from '@/state/EntitlementContext'
import {
  mergeUserCharts,
  readUserCharts,
  writeUserCharts,
  type UserChart,
} from '@/lib/userCharts'

export type ChartSyncState = 'idle' | 'syncing' | 'error'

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

export function useUserCharts() {
  const { user } = useAuth()
  const { entitlements } = useEntitlements()
  const syncsToCloud =
    flavorBackend.flavor === 'play' &&
    flavorBackend.isFirebaseConfigured &&
    user !== null &&
    entitlements.customCharts
  const [charts, setCharts] = useState<UserChart[]>(() => readUserCharts())
  const [syncState, setSyncState] = useState<ChartSyncState>(() =>
    syncsToCloud ? 'syncing' : 'idle',
  )

  const syncKey = syncsToCloud && user ? user.uid : null
  const [lastSyncKey, setLastSyncKey] = useState<string | null>(syncKey)
  if (syncKey !== lastSyncKey) {
    setLastSyncKey(syncKey)
    setSyncState(syncKey ? 'syncing' : 'idle')
  }

  const refreshLocal = useCallback(() => {
    setCharts(readUserCharts())
  }, [])

  const syncNow = useCallback(async (): Promise<boolean> => {
    if (!syncsToCloud || !user) {
      setCharts(readUserCharts())
      setSyncState('idle')
      return false
    }
    if (isOffline()) {
      setCharts(readUserCharts())
      setSyncState('error')
      return false
    }
    setSyncState('syncing')
    try {
      const local = readUserCharts()
      const cloud = await withTimeout(flavorBackend.listCloudCharts(user.uid))
      const merged = mergeUserCharts(local, cloud)
      writeUserCharts(merged)
      const cloudById = new Map(cloud.map((c) => [c.id, c]))
      for (const one of merged) {
        const remote = cloudById.get(one.id)
        if (!remote || one.at > remote.at) {
          await withTimeout(flavorBackend.saveCloudChart(user.uid, one))
        }
      }
      setCharts(merged)
      setSyncState('idle')
      return true
    } catch {
      setCharts(readUserCharts())
      setSyncState('error')
      return false
    }
  }, [syncsToCloud, user])

  useEffect(() => {
    if (!syncsToCloud || !user) return
    let cancelled = false
    const req = isOffline()
      ? Promise.reject(new Error('offline'))
      : withTimeout(flavorBackend.listCloudCharts(user.uid))
    req
      .then((cloud) => {
        if (cancelled) return
        const merged = mergeUserCharts(readUserCharts(), cloud)
        writeUserCharts(merged)
        setCharts(merged)
        setSyncState('idle')
      })
      .catch(() => {
        if (cancelled) return
        setCharts(readUserCharts())
        setSyncState('error')
      })
    return () => {
      cancelled = true
    }
  }, [syncsToCloud, user])

  const add = useCallback(
    async (chart: UserChart) => {
      writeUserCharts([chart, ...readUserCharts().filter((one) => one.id !== chart.id)])
      setCharts((current) => [chart, ...current.filter((one) => one.id !== chart.id)])
      if (!syncsToCloud || !user || isOffline()) return
      try {
        await withTimeout(flavorBackend.saveCloudChart(user.uid, chart))
      } catch {
        setSyncState('error')
      }
    },
    [syncsToCloud, user],
  )

  const remove = useCallback(
    async (id: string) => {
      writeUserCharts(readUserCharts().filter((one) => one.id !== id))
      setCharts((current) => current.filter((one) => one.id !== id))
      if (!syncsToCloud || !user || isOffline()) return
      try {
        await withTimeout(flavorBackend.deleteCloudChart(user.uid, id))
      } catch {
        /* local delete stays intact */
      }
    },
    [syncsToCloud, user],
  )

  return { charts, syncState, syncsToCloud, syncNow, refreshLocal, add, remove }
}
