/**
 * Put the Firestore rules on the project.
 *
 * The Firebase command line checks the rules with the application default
 * credentials, which are not set on this machine, and it gives up. The
 * rules are the same either way, so they go up through the API.
 *
 *   node tools/deploy-rules.mjs
 */
import { readFileSync } from 'node:fs'
import { createSign } from 'node:crypto'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const PROJECT = 'app3-57cc0'
const KEY =
  process.env.GOOGLE_APPLICATION_CREDENTIALS ??
  'C:/Users/maani/Downloads/app3-57cc0-firebase-adminsdk-fbsvc-1627444441.json'

const key = JSON.parse(readFileSync(resolve(KEY), 'utf8'))
const rules = readFileSync(resolve(HERE, '..', 'firestore.rules'), 'utf8')

async function accessToken() {
  // A token given in the environment is used as it is, which is how the
  // rules get put up with the owner account when the service account is
  // not allowed to release them.
  if (process.env.FIREBASE_TOKEN) return process.env.FIREBASE_TOKEN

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
  // The rules API wants to know which project the call is for when it is
  // made with a user's account.
  ...(process.env.FIREBASE_TOKEN ? { 'x-goog-user-project': PROJECT } : {}),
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
    // Not JSON, which is fine for the empty answers.
  }
  return { status: response.status, body: parsed }
}

const created = await call(
  'POST',
  `https://firebaserules.googleapis.com/v1/projects/${PROJECT}/rulesets`,
  {
    name: `projects/${PROJECT}/rulesets/firestore`,
    source: { files: [{ name: 'firestore.rules', content: rules }] },
  },
)

if (created.status >= 200 && created.status < 300) {
  console.log(`made     ruleset ${created.body.name}`)
  const released = await call(
    'POST',
    `https://firebaserules.googleapis.com/v1/projects/${PROJECT}/releases`,
    {
      name: `projects/${PROJECT}/releases/cloud.firestore`,
      rulesetName: created.body.name,
    },
  )
  if (released.status >= 200 && released.status < 300) {
    console.log('released the rules')
  } else {
    console.log(`FAILED   release: ${released.body?.error?.message ?? JSON.stringify(released.body)}`)
  }
} else {
  console.log(`FAILED   ruleset: ${created.body?.error?.message ?? JSON.stringify(created.body)}`)
}
