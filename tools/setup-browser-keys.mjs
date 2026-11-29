/**
 * Create the browser API keys for the shared project.
 *
 * Each app gets its own key, limited to the origins it is served from and to
 * the four Firebase services it actually calls. That is the shape the old
 * projects used, and it keeps a leaked key from being useful anywhere else.
 *
 * A key's value is only returned once, when it is made, so the value is
 * printed here and written into each app's .env by hand.
 *
 *   node tools/setup-browser-keys.mjs
 */
import { readFileSync } from 'node:fs'
import { createSign } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const PROJECT = 'maani-apps'
const KEY =
  process.env.GOOGLE_APPLICATION_CREDENTIALS ??
  'C:/Users/maani/Downloads/maani-apps-firebase-adminsdk-fbsvc.json'

const key = JSON.parse(readFileSync(resolve(KEY), 'utf8'))

/** The services the apps call. A key may not call anything else. */
const API_TARGETS = [
  'identitytoolkit.googleapis.com',
  'firestore.googleapis.com',
  'securetoken.googleapis.com',
  'firebasestorage.googleapis.com',
]

/**
 * A token to make the calls with.
 *
 * The service account cannot make API keys: `apikeys.keys.create` is not in
 * its roles. The signed-in user owns the project, so its token is used when
 * there is one, and the service account is the fallback.
 */
async function accessToken() {
  const gcloud =
    process.env.GCLOUD_PATH ??
    'C:/Program Files (x86)/Google/Cloud SDK/google-cloud-sdk/bin/gcloud.cmd'
  try {
    const token = execFileSync(`"${gcloud}"`, ['auth', 'print-access-token'], {
      encoding: 'utf8',
      shell: true,
    }).trim()
    if (token) return token
  } catch {
    /* no signed-in user, so the service account it is */
  }

  const now = Math.floor(Date.now() / 1000)
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url')
  const header = encode({ alg: 'RS256', typ: 'JWT' })
  const payload = encode({
    iss: key.client_email,
    scope: 'https://www.googleapis.com/auth/cloud-platform',
    aud: key.token_uri,
    iat: now,
    exp: now + 3600,
  })
  const signer = createSign('RSA-SHA256')
  signer.update(`${header}.${payload}`)
  const assertion = `${header}.${payload}.${signer.sign(key.private_key, 'base64url')}`

  const response = await fetch(key.token_uri, {
    method: 'POST',
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
  })
  const body = await response.json()
  if (!body.access_token) throw new Error(`No token: ${JSON.stringify(body)}`)
  return body.access_token
}

const token = await accessToken()
const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }

async function call(method, url, body) {
  const response = await fetch(url, {
    method,
    headers: { ...headers, 'x-goog-user-project': PROJECT },
    ...(body ? { body: JSON.stringify(body) } : {}),
  })
  const text = await response.text()
  let parsed = text
  try {
    parsed = JSON.parse(text)
  } catch {
    /* not JSON, which is fine */
  }
  return { status: response.status, body: parsed }
}

/** The web apps, so a key can be limited to the origins one of them is on. */
const apps = await call('GET', `https://firebase.googleapis.com/v1beta1/projects/${PROJECT}/webApps`)
const webApps = Array.isArray(apps.body?.apps) ? apps.body.apps : []
if (webApps.length === 0) throw new Error('No web apps registered')

/** The key that is already made, if there is one. */
const existing = await call('GET', `https://apikeys.googleapis.com/v2/projects/${PROJECT}/locations/global/keys`)

/**
 * The hosting site each app is published on.
 *
 * The site ids are not the display names: `fence`, `tile` and `footprint` were
 * already taken by other projects, so the sites are `fence-planner`,
 * `tile-planner` and `footprint-size`.
 */
const SITES = {
  'Fence Planner Pro': 'fence-planner',
  'Tile Planner Pro': 'tile-planner',
  Footprint: 'footprint-size',
}

/**
 * The origins an app is served from.
 *
 * The site the app is published on, and the local dev server, which the
 * emulator and the preview build are served from.
 */
function referrersFor(app) {
  const site = SITES[app.displayName]
  if (!site) throw new Error(`No hosting site known for "${app.displayName}"`)
  return [
    `https://${site}.web.app/*`,
    `https://${site}.firebaseapp.com/*`,
    'http://localhost:5173/*',
    'http://127.0.0.1:5173/*',
    'http://localhost:4173/*',
    'http://127.0.0.1:4173/*',
  ]
}

/**
 * Wait for a key to be made and return it.
 *
 * Making a key is an asynchronous operation, and the value of the key comes
 * back with the result. It is the only time the value is ever returned, so it
 * has to be kept.
 */
async function waitForOperation(name) {
  for (let attempt = 0; attempt < 30; attempt += 1) {
    const op = await call('GET', `https://apikeys.googleapis.com/v1/${name}`)
    if (op.status >= 200 && op.status < 300) {
      if (op.body?.done) {
        if (op.body?.error) {
          throw new Error(op.body.error.message ?? 'The key could not be made')
        }
        return op.body?.response
      }
      await new Promise((r) => setTimeout(r, 1000))
      continue
    }
    throw new Error(op.body?.error?.message ?? `The operation failed: ${op.status}`)
  }
  throw new Error('The key did not finish being made')
}

for (const app of webApps) {
  const name = `${app.displayName} browser key`
  const already = (existing.body?.keys ?? []).find((k) => k.displayName === name)
  if (already) {
    console.log(`${app.displayName}: a key already exists (${already.name})`)
    console.log('  its value is not returned again, so delete it and run this again')
    continue
  }

  const created = await call(
    'POST',
    `https://apikeys.googleapis.com/v2/projects/${PROJECT}/locations/global/keys`,
    {
      displayName: name,
      restrictions: {
        browserKeyRestrictions: { allowedReferrers: referrersFor(app) },
        apiTargets: API_TARGETS.map((service) => ({ service })),
      },
    },
  )
  if (created.status < 200 || created.status >= 300) {
    console.log(
      `${app.displayName}: FAILED to create: ${created.body?.error?.message ?? JSON.stringify(created.body).slice(0, 200)}`,
    )
    continue
  }

  const key = await waitForOperation(created.body.name)
  console.log(`${app.displayName}: key created`)
  console.log(`  VITE_FIREBASE_API_KEY=${key.keyString}`)
  console.log(`  appId=${app.appId}`)
  console.log('')
}
