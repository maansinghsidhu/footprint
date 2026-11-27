/**
 * Set the Firebase project up.
 *
 * The project app3-57cc0 starts with hosting and nothing else. This turns
 * on the two things the app needs, Identity Toolkit for signing in and Cloud
 * Firestore for the saved profiles, registers the web app, gives the web
 * app a browser key, and switches on signing in with an email address.
 *
 * It signs in as the service account in Downloads, and it uses the Google
 * Cloud command line to turn the services on, because the service account
 * is not allowed to do that on its own:
 *
 *   node tools/setup-project.mjs
 *
 * It is safe to run again. Everything it does is either already done or
 * created once.
 */
import { readFileSync } from 'node:fs'
import { createSign } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const PROJECT = 'app3-57cc0'
const KEY =
  process.env.GOOGLE_APPLICATION_CREDENTIALS ??
  'C:/Users/maani/Downloads/app3-57cc0-firebase-adminsdk-fbsvc-1627444441.json'

const key = JSON.parse(readFileSync(resolve(KEY), 'utf8'))

/** A token for the service account, made the way Google wants it. */
async function accessToken() {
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
    headers,
    ...(body ? { body: JSON.stringify(body) } : {}),
  })
  const text = await response.text()
  let parsed = text
  try {
    parsed = JSON.parse(text)
  } catch {
    // Not JSON, which is fine for the empty answers.
  }
  return { status: response.status, body: parsed }
}

/** Turn the services on, through the Google Cloud command line. */
function enable(services) {
  const gcloud =
    process.env.GCLOUD_PATH ??
    'C:/Program Files (x86)/Google/Cloud SDK/google-cloud-sdk/bin/gcloud.cmd'
  try {
    execFileSync(
      `"${gcloud}"`,
      ['services', 'enable', ...services, '--project', PROJECT, '--quiet'],
      { stdio: 'pipe', shell: true },
    )
    console.log(`enabled  ${services.join(', ')}`)
  } catch (error) {
    console.log(`FAILED   ${services.join(', ')}: ${String(error.stderr ?? error).slice(0, 300)}`)
  }
}

enable(['identitytoolkit.googleapis.com', 'firestore.googleapis.com', 'apikeys.googleapis.com'])

// The web app, so that the browser has something to talk to the project with.
const apps = await call('GET', `https://firebase.googleapis.com/v1beta1/projects/${PROJECT}/webApps`)
let app = Array.isArray(apps.body?.apps) ? apps.body.apps[0] : undefined

if (!app) {
  const created = await call('POST', `https://firebase.googleapis.com/v1beta1/projects/${PROJECT}/webApps`, {
    displayName: 'Footprint',
  })
  app = created.body?.response ?? created.body
  console.log(`created  web app ${app?.appId ?? '(no app id)'}`)
} else {
  console.log(`found    web app ${app.appId}`)
}

/**
 * The browser key.
 *
 * A key is only ever shown once, when it is made, so the script keeps the
 * value in .env and leaves it alone afterwards.
 */
let apiKey = process.env.VITE_FIREBASE_API_KEY ?? ''

if (!apiKey) {
  const created = await call(
    'POST',
    `https://apikeys.googleapis.com/v2/projects/${PROJECT}/locations/global/keys`,
    {
      displayName: 'Footprint web app',
    },
  )
  if (created.status >= 200 && created.status < 300) {
    apiKey = created.body?.keyString ?? ''
    console.log(`created  browser key ${created.body?.name ?? ''}`)

    // The key is for this web app and nothing else. The API does not take
    // the restriction when the key is made, so it is set afterwards.
    const restricted = await call(
      'PATCH',
      `https://apikeys.googleapis.com/v2/projects/${PROJECT}/locations/global/keys/${created.body?.name?.split('/').pop()}`,
      {
        restrictions: {
          browserKeyRestrictions: { allowedApplications: [app.appId] },
        },
      },
    )
    if (restricted.status >= 200 && restricted.status < 300) {
      console.log('limited  the key to the web app')
    } else {
      console.log(
        `note     the key could not be limited: ${restricted.body?.error?.message ?? 'unknown'}`,
      )
    }
  } else {
    console.log(`FAILED   browser key: ${created.body?.error?.message ?? JSON.stringify(created.body)}`)
  }
} else {
  console.log('found    browser key in the environment')
}

/** Email and password signing in. */
const authConfig = {
  signIn: {
    email: { enabled: true, passwordRequired: true },
  },
}
let config = await call(
  'PATCH',
  `https://identitytoolkit.googleapis.com/v1/projects/${PROJECT}/config?updateMask=signIn.email.enabled,signIn.email.passwordRequired`,
  authConfig,
)
if (config.status === 404 || config.body?.error?.status === 'NOT_FOUND') {
  // The project has no settings yet, so they are made rather than changed.
  config = await call(
    'POST',
    `https://identitytoolkit.googleapis.com/v1/projects/${PROJECT}/config?updateMask=signIn.email.enabled,signIn.email.passwordRequired`,
    authConfig,
  )
}
if (config.status >= 200 && config.status < 300) {
  console.log('enabled  email and password signing in')
} else {
  console.log(
    `FAILED   sign in settings: ${config.body?.error?.message ?? JSON.stringify(config.body)}`,
  )
}

console.log('')
console.log('Put these in .env:')
console.log(`VITE_FIREBASE_API_KEY=${apiKey}`)
console.log(`VITE_FIREBASE_AUTH_DOMAIN=${PROJECT}.firebaseapp.com`)
console.log(`VITE_FIREBASE_PROJECT_ID=${PROJECT}`)
console.log(`VITE_FIREBASE_STORAGE_BUCKET=${PROJECT}.firebasestorage.app`)
console.log(`VITE_FIREBASE_MESSAGING_SENDER_ID=${app.messagingSenderId ?? ''}`)
console.log(`VITE_FIREBASE_APP_ID=${app.appId}`)
