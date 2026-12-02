import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
  type Firestore,
} from 'firebase/firestore'
import type { Profile } from '@/lib/profiles'
import type { UserChart } from '@/lib/userCharts'

export function cloudProfilesCollection(db: Firestore, uid: string) {
  return collection(db, 'users', uid, 'profiles')
}

export async function listCloudProfiles(db: Firestore, uid: string): Promise<Profile[]> {
  const q = query(cloudProfilesCollection(db, uid), orderBy('updatedAt', 'desc'), limit(200))
  const snap = await getDocs(q)
  return snap.docs
    .map((document) => {
      const data = document.data() as Omit<Profile, 'id'>
      return { ...data, id: document.id }
    })
    .filter(
      (profile): profile is Profile =>
        typeof profile?.id === 'string' && typeof profile?.name === 'string',
    )
}

export async function saveCloudProfile(
  db: Firestore,
  uid: string,
  profile: Profile,
): Promise<void> {
  const { id, ...rest } = profile
  await setDoc(doc(cloudProfilesCollection(db, uid), id), rest, { merge: true })
}

export async function deleteCloudProfile(
  db: Firestore,
  uid: string,
  id: string,
): Promise<void> {
  await deleteDoc(doc(cloudProfilesCollection(db, uid), id))
}

export function cloudChartsCollection(db: Firestore, uid: string) {
  return collection(db, 'users', uid, 'charts')
}

export async function listCloudCharts(db: Firestore, uid: string): Promise<UserChart[]> {
  const q = query(cloudChartsCollection(db, uid), orderBy('at', 'desc'), limit(100))
  const snap = await getDocs(q)
  return snap.docs
    .map((document) => {
      const data = document.data() as Omit<UserChart, 'id'>
      return { ...data, id: document.id }
    })
    .filter((chart): chart is UserChart => typeof chart?.brand === 'string')
}

export async function saveCloudChart(
  db: Firestore,
  uid: string,
  chart: UserChart,
): Promise<void> {
  const { id, ...rest } = chart
  await setDoc(doc(cloudChartsCollection(db, uid), id), rest, { merge: true })
}

export async function deleteCloudChart(
  db: Firestore,
  uid: string,
  id: string,
): Promise<void> {
  await deleteDoc(doc(cloudChartsCollection(db, uid), id))
}
