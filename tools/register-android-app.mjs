/**
 * Register the Android app with the Firebase project.
 *
 * App Distribution needs a Firebase app for the Android package before it
 * will take a bundle, and the project only had a web app.
 *
 *   node tools/register-android-app.mjs
 */
import { readFileSync } from 'node:fs'
import { createSign } from 'node:crypto'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const PROJECT = 'app3-57cc0'
const PACKAGE = 'app.footprint.size'
const KEY =
  process.env.GOOGLE_APPLICATION_CREDENTIALS ??
  'C:/Users/maani/Downloads/app3-57cc0-firebase-adminsdk-fbsvc-1627444441.json'

const key = JSON.parse(readFileSync(resolve(KEY), 'utf8'))
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function token() {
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

async function call(url, options = {}, attempts = 4) {
  let lastError
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const response = await fetch(url, options)
      const text = await response.text()
      let parsed = text
      try {
        parsed = JSON.parse(text)
      } catch {
        // Not JSON, which is fine.
      }
      return { status: response.status, body: parsed }
    } catch (error) {
      lastError = error
      if (attempt < attempts) await sleep(1500 * attempt)
    }
  }
  throw lastError
}

const bearer = await token()
const headers = { Authorization: `Bearer ${bearer}`, 'Content-Type': 'application/json' }

const existing = await call(`https://firebase.googleapis.com/v1beta1/projects/${PROJECT}/androidApps`, {
  headers,
})

if (existing.body?.apps?.length) {
  const app = existing.body.apps[0]
  console.log(`already registered: ${app.appId} (${app.packageName})`)
  console.log(app.appId)
} else {
  const created = await call(
    `https://firebase.googleapis.com/v1beta1/projects/${PROJECT}/androidApps`,
    {
      method: 'POST',
      headers,
      body: JSON.stringify({
        packageName: PACKAGE,
        displayName: 'Footprint',
      }),
    },
  )
  if (created.status >= 200 && created.status < 300) {
    console.log(`registered: ${created.body.appId}`)
  } else {
    console.log('FAILED:', created.body?.error?.message ?? JSON.stringify(created.body).slice(0, 300))
  }
}
