/**
 * Write to the Firestore emulator the way the app does.
 *
 * This is the thing that tells the emulator's fault from the app's: it
 * signs in, writes a document shaped exactly like a profile, and reads it
 * back.
 *
 *   node tools/emulator-write-check.mjs
 *
 * The emulators have to be running: `npm run emulators`.
 */
import { initializeApp } from 'firebase/app'
import {
  connectFirestoreEmulator,
  getFirestore,
  doc,
  setDoc,
  getDoc,
  getDocs,
  collection,
  query,
  orderBy,
  limit,
} from 'firebase/firestore'
import {
  connectAuthEmulator,
  getAuth,
  signInAnonymously,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from 'firebase/auth'

const PROJECT = 'app3-57cc0'

const app = initializeApp({
  apiKey: 'AIzaSyBOBWSpq5Z3C5Pl1hIZY5OQGxFmvpW7k_o',
  projectId: PROJECT,
  authDomain: `${PROJECT}.firebaseapp.com`,
})

const db = getFirestore(app)
connectFirestoreEmulator(db, '127.0.0.1', 8080)

const auth = getAuth(app)
connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })

const email = `writer-${Date.now()}@example.com`
const password = 'footprint-writer'

try {
  await createUserWithEmailAndPassword(auth, email, password)
  console.log('made an account', auth.currentUser?.uid)
} catch {
  await signInWithEmailAndPassword(auth, email, password)
  console.log('signed in', auth.currentUser?.uid)
}

const uid = auth.currentUser.uid

/** Write a document and say what happened. */
async function write(name, path, data) {
  try {
    await setDoc(doc(db, ...path), data, { merge: true })
    const read = await getDoc(doc(db, ...path))
    console.log(`${name}: wrote, and read back ${read.exists() ? 'yes' : 'no'}`)
    return true
  } catch (error) {
    console.log(`${name}: FAILED ${error.code ?? ''} ${error.message}`)
    return false
  }
}

// The account document, the way the app writes it.
await write('the account document', ['users', uid], {
  displayName: 'The Writer',
  lastSeenAt: new Date(),
})

// A profile, the way the app writes it.
const profile = {
  id: 'one',
  name: 'The Writer',
  left: { lengthMm: 270, widthMm: 96, measuredAt: 1, confidence: 'high' },
  sizes: [{ brand: 'Nike', system: 'us', label: '9' }],
  createdAt: 1,
  updatedAt: 2,
}
await write('a profile', ['users', uid, 'profiles', profile.id], profile)

// The same query the app makes to read them back.
try {
  const q = query(collection(db, 'users', uid, 'profiles'), orderBy('updatedAt', 'desc'), limit(200))
  const snap = await getDocs(q)
  console.log(`the query the app makes: ${snap.size} profile(s)`)
  for (const document of snap.docs) {
    console.log('  ', document.id, JSON.stringify(document.data().name))
  }
} catch (error) {
  console.log(`the query the app makes: FAILED ${error.code ?? ''} ${error.message}`)
}

// A chart somebody added, the way the app writes it.
await write('a chart', ['users', uid, 'charts', 'two'], {
  brand: 'Test Boots',
  category: 'men',
  source: 'https://example.com',
  rows: 'US 9 / EU 42.5 / UK 8',
  at: 3,
})

process.exit(0)
