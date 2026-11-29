/**
 * Create the Identity Platform tenants for the shared project.
 *
 * Each app has its own tenant, so each app has its own user pool: an account
 * made in one app is not an account in the others.
 *
 * The tenant id is a generated string, and both the app and its Cloud
 * Functions need it, so it is printed here.
 *
 *   node tools/setup-tenants.mjs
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

/**
 * The tenant each app uses.
 *
 * The display name has to start with a letter and be 4 to 20 letters, digits
 * or hyphens, so it is the tenant's own id rather than the app's name.
 */
const TENANTS = [
  { id: 'fence', displayName: 'fence-planner' },
  { id: 'tile', displayName: 'tile-planner' },
  { id: 'footprint', displayName: 'footprint-size' },
]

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
const headers = {
  Authorization: `Bearer ${token}`,
  'Content-Type': 'application/json',
  'x-goog-user-project': PROJECT,
}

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
    /* not JSON, which is fine */
  }
  return { status: response.status, body: parsed }
}

/** The tenants that already exist. */
const listed = await call('GET', `https://identitytoolkit.googleapis.com/v2/projects/${PROJECT}/tenants`)
const existing = new Map((listed.body?.tenants ?? []).map((t) => [t.displayName, t]))

for (const tenant of TENANTS) {
  const found = existing.get(tenant.displayName)
  if (found) {
    console.log(`${tenant.id}: already there`)
    console.log(`  VITE_FIREBASE_TENANT_ID=${found.name.split('/').pop()}`)
    console.log('')
    continue
  }

  const created = await call(
    'POST',
    `https://identitytoolkit.googleapis.com/v2/projects/${PROJECT}/tenants`,
    {
      displayName: tenant.displayName,
      // Signing in with an email address and a password, which is what all
      // three apps offer.
      allowPasswordSignup: true,
      enableEmailLinkSignin: false,
    },
  )
  if (created.status < 200 || created.status >= 300) {
    console.log(
      `${tenant.id}: FAILED: ${created.body?.error?.message ?? JSON.stringify(created.body).slice(0, 300)}`,
    )
    continue
  }

  console.log(`${tenant.id}: tenant created`)
  console.log(`  VITE_FIREBASE_TENANT_ID=${created.body.name.split('/').pop()}`)
  console.log(`  tenant id: ${created.body.name.split('/').pop()}`)
  console.log('')
}
