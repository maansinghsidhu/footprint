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
import type { Profile } from '@/lib/profiles'

/**
 * The profiles in the cloud.
 *
 * They live under the account, and the rules make them the owner's alone.
 * The client writes straight to Firestore, so there is no Cloud Function
 * and no bill.
 */

/** Where the profiles live in the cloud. */
export function cloudCollection(uid: string) {
  return collection(db, 'users', uid, 'profiles')
}

/** The profiles in the cloud. */
export async function listCloudProfiles(uid: string): Promise<Profile[]> {
  const q = query(cloudCollection(uid), orderBy('updatedAt', 'desc'), limit(200))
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

/** Put a profile in the cloud. */
export async function saveCloudProfile(uid: string, profile: Profile): Promise<void> {
  const { id, ...rest } = profile
  await setDoc(doc(cloudCollection(uid), id), rest, { merge: true })
}

/** Take a profile out of the cloud. */
export async function deleteCloudProfile(uid: string, id: string): Promise<void> {
  await deleteDoc(doc(cloudCollection(uid), id))
}
