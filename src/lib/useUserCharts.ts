import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '@/auth/AuthContext'
import { useEntitlements } from '@/state/EntitlementContext'
import {
  mergeUserCharts,
  readUserCharts,
  writeUserCharts,
  type UserChart,
} from '@/lib/userCharts'
import {
  deleteCloudChart,
  listCloudCharts,
  saveCloudChart,
} from '@/lib/userCharts-cloud'

/**
 * The charts a person has added.
 *
 * They live on the device and, for a signed-in account, in the cloud. The
 * device copy always works; the cloud copy is a convenience.
 */
export type ChartSyncState = 'idle' | 'syncing' | 'error'

export function useUserCharts() {
  const { user } = useAuth()
  const { entitlements } = useEntitlements()
  const syncsToCloud = user !== null && entitlements.customCharts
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

  useEffect(() => {
    if (!syncsToCloud || !user) return
    let cancelled = false
    listCloudCharts(user.uid)
      .then((cloud) => {
        if (cancelled) return
        setCharts(mergeUserCharts(readUserCharts(), cloud))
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
      if (!syncsToCloud || !user) return
      try {
        await saveCloudChart(user.uid, chart)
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
      if (!syncsToCloud || !user) return
      try {
        await deleteCloudChart(user.uid, id)
      } catch {
        // Leaving a copy behind in the cloud is better than losing the delete.
      }
    },
    [syncsToCloud, user],
  )

  return { charts, syncState, add, remove }
}
