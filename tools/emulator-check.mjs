/**
 * Prove the cloud copy works, against the local suite.
 *
 * The emulators are started, the app is built pointing at them, a person
 * is added in a real browser with a real account, and then the profile is
 * read back out of the Firestore emulator and checked.
 *
 *   node tools/emulator-check.mjs
 *
 * It needs the emulators, which means Java 21 or newer, and it needs the
 * ports free.
 */
import { spawn, execFileSync } from 'node:child_process'
import { chromium } from '@playwright/test'
import { initializeApp } from 'firebase/app'
import {
  connectAuthEmulator,
  getAuth,
  signInWithEmailAndPassword,
} from 'firebase/auth'
import {
  connectFirestoreEmulator,
  getFirestore,
  collection,
  getDocs,
  query,
  orderBy,
  limit,
} from 'firebase/firestore'

const PROJECT = 'app3-57cc0'
const AUTH = 'http://127.0.0.1:9099'
const FIRESTORE = 'http://127.0.0.1:8080'
const APP = 'http://127.0.0.1:4173'

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/** Wait for something to answer. */
async function waitFor(url, seconds = 120) {
  const until = Date.now() + seconds * 1000
  while (Date.now() < until) {
    try {
      const response = await fetch(url)
      if (response.status < 500) return true
    } catch {
      // Not up yet.
    }
    await sleep(1500)
  }
  return false
}

/** Kill a process and everything it started. */
function killTree(pid) {
  if (!pid) return
  try {
    execFileSync('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore' })
  } catch {
    // It has already gone.
  }
}

const emulators = spawn(
  'npx',
  ['firebase', 'emulators:start', '--only', 'auth,firestore', '--project', PROJECT],
  {
    env: {
      ...process.env,
      JAVA_HOME: 'D:\\Java\\jdk21',
      PATH: `D:\\Java\\jdk21\\bin;${process.env.PATH}`,
      GOOGLE_APPLICATION_CREDENTIALS:
        process.env.GOOGLE_APPLICATION_CREDENTIALS ??
        'C:\\Users\\maani\\Downloads\\app3-57cc0-firebase-adminsdk-fbsvc-1627444441.json',
      VITE_USE_EMULATORS: '1',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
    shell: true,
  },
)

emulators.stdout.on('data', (chunk) => {
  const text = String(chunk)
  if (text.includes('All emulators ready')) console.log('the emulators are up')
})
emulators.stderr.on('data', (chunk) => {
  const text = String(chunk)
  if (/error/i.test(text)) console.log('emulator:', text.trim().slice(0, 200))
})

let browser
let preview

try {
  console.log('starting the emulators...')
  if (!(await waitFor(`${AUTH}/`))) throw new Error('the auth emulator did not start')
  if (!(await waitFor(`${FIRESTORE}/`))) throw new Error('the firestore emulator did not start')

  console.log('building the app against the emulators...')
  await new Promise((resolve, reject) => {
    const build = spawn('npx', ['vite', 'build'], {
      env: { ...process.env, VITE_USE_EMULATORS: '1' },
      stdio: 'inherit',
      shell: true,
    })
    build.on('exit', (code) => (code === 0 ? resolve() : reject(new Error('the build failed'))))
  })

  console.log('serving the app...')
  preview = spawn('npx', ['vite', 'preview', '--port', '4173'], { stdio: 'ignore', shell: true })

  console.log('waiting for the app...')
  if (!(await waitFor(APP))) throw new Error('the app did not start')

  browser = await chromium.launch()
  const page = await browser.newPage()
  page.on('pageerror', (error) => console.log('  page error:', error.message.slice(0, 200)))
  await page.goto(APP)

  const email = `checker-${Date.now()}@example.com`
  const password = 'footprint-checker'

  console.log('making an account...')
  await page.getByTestId('nav-account').click()
  // The name is only asked for when an account is being made.
  await page.getByTestId('auth-mode-signup').click()
  await page.getByTestId('name').fill('The Checker')
  await page.getByTestId('email').fill(email)
  await page.getByTestId('password').fill(password)
  await page.getByTestId('sign-in-email').click()
  try {
    await page.waitForSelector('[data-testid="sign-out"]', { timeout: 20000 })
  } catch {
    const message = await page.getByTestId('auth-error').textContent().catch(() => null)
    console.log('  the account was not made:', message ?? 'no message from the app')
    throw new Error('the sign-in did not finish')
  }
  console.log('signed in')

  console.log('adding a person...')
  await page.getByTestId('nav-people').click()
  await page.getByTestId('person-name').fill('The Checker')
  await page.getByTestId('person-add').click()
  await page.waitForSelector('[data-testid^="person-toggle-"]', { timeout: 15000 })
  console.log('added')

  // Give the cloud a moment to take the write.
  await sleep(5000)

  console.log('reading the profile back out of the cloud...')
  const app = initializeApp({
    apiKey: 'AIzaSyBOBWSpq5Z3C5Pl1hIZY5OQGxFmvpW7k_o',
    projectId: PROJECT,
    authDomain: `${PROJECT}.firebaseapp.com`,
  })
  const auth = getAuth(app)
  connectAuthEmulator(auth, AUTH, { disableWarnings: true })
  await signInWithEmailAndPassword(auth, email, password)

  const db = getFirestore(app)
  connectFirestoreEmulator(db, '127.0.0.1', 8080)

  const q = query(
    collection(db, 'users', auth.currentUser.uid, 'profiles'),
    orderBy('updatedAt', 'desc'),
    limit(200),
  )
  const snap = await getDocs(q)

  const names = snap.docs.map((document) => document.data().name)
  console.log('the cloud holds', snap.size, 'profile(s):', names.join(', '))

  const ok = names.includes('The Checker')
  console.log('')
  console.log(
    ok ? 'PASSED - the profile reached the cloud' : 'FAILED - the profile did not reach the cloud',
  )
  process.exitCode = ok ? 0 : 1
} catch (error) {
  console.log('FAILED:', error.message)
  process.exitCode = 1
} finally {
  if (browser) await browser.close()
  if (preview) killTree(preview.pid)
  killTree(emulators.pid)
}
