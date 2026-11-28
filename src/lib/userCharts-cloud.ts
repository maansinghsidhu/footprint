import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
} from 'firebase/firestore'
import { db } from '@/firebase'
import type { UserChart } from '@/lib/userCharts'

/**
 * The charts a person added, in the cloud.
 *
 * They live under the account, with the rules making them the owner's
 * alone.
 */

/** Where the charts live in the cloud. */
export function cloudChartCollection(uid: string) {
  return collection(db, 'users', uid, 'charts')
}

/** The charts in the cloud. */
export async function listCloudCharts(uid: string): Promise<UserChart[]> {
  const q = query(cloudChartCollection(uid), orderBy('at', 'desc'), limit(100))
  const snap = await getDocs(q)
  return snap.docs
    .map((document) => {
      const data = document.data() as Omit<UserChart, 'id'>
      return { ...data, id: document.id }
    })
    .filter((chart): chart is UserChart => typeof chart?.brand === 'string')
}

/** Put a chart in the cloud. */
export async function saveCloudChart(uid: string, chart: UserChart): Promise<void> {
  const { id, ...rest } = chart
  await setDoc(doc(cloudChartCollection(uid), id), rest, { merge: true })
}

/** Take a chart out of the cloud. */
export async function deleteCloudChart(uid: string, id: string): Promise<void> {
  await deleteDoc(doc(cloudChartCollection(uid), id))
}
