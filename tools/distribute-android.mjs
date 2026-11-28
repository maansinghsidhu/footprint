/**
 * Put the Android bundle into App Distribution.
 *
 * The command line cannot do this on this machine, because the rules
 * about quota projects get in the way, so the upload is done through the
 * API with the owner's own credentials.
 *
 *   node tools/distribute-android.mjs
 */
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const PROJECT_NUMBER = '766263655663'
const PROJECT = 'app3-57cc0'
const APP_ID = process.env.FOOTPRINT_APP_ID ?? '1:766263655663:android:b97eb2f48f88bdd5196f1a'
const BUNDLE = resolve(HERE, '..', 'android', 'app', 'build', 'outputs', 'apk', 'release', 'app-release.apk')
const TESTER = process.env.FOOTPRINT_TESTER ?? 'maanindersinghsidhu@gmail.com'
const NOTES =
  'The first build: convert a size, measure a foot with the camera, and compare the brands.'

/** The owner's own access token, which has the quota project set. */
function ownerToken() {
  // On Windows the command line tools are scripts, so they run through cmd.
  const output = execFileSync('cmd', ['/c', 'gcloud', 'auth', 'print-access-token'], {
    encoding: 'utf8',
  })
  return output.trim()
}

const token = ownerToken()
const headers = {
  Authorization: `Bearer ${token}`,
  // The API wants to know which project the call is for.
  'x-goog-user-project': PROJECT,
}

const bytes = readFileSync(BUNDLE)
console.log(`the bundle is ${(bytes.length / 1024 / 1024).toFixed(1)} MB`)

const form = new FormData()
form.append(
  'metadata',
  new Blob(
    [JSON.stringify({ releaseNotes: [{ text: NOTES }], displayVersion: '1.0', buildVersion: '1' })],
    { type: 'application/json' },
  ),
)
form.append('file', new Blob([bytes], { type: 'application/octet-stream' }), 'app-release.apk')

/**
 * Fetch something, trying again when the connection is dropped.
 *
 * The connection to this API is dropped now and then on this machine.
 */
async function fetchWithRetries(url, options = {}, attempts = 4) {
  let lastError
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await fetch(url, options)
    } catch (error) {
      lastError = error
      console.log(`  retrying (${attempt})`)
      await new Promise((resolve) => setTimeout(resolve, 2000 * attempt))
    }
  }
  throw lastError
}

const upload = await fetchWithRetries(
  `https://firebaseappdistribution.googleapis.com/upload/v1/projects/${PROJECT_NUMBER}/apps/${APP_ID}/releases:upload`,
  { method: 'POST', headers, body: form },
)

const uploadText = await upload.text()
let uploaded
try {
  uploaded = JSON.parse(uploadText)
} catch {
  console.log('FAILED:', upload.status, uploadText.slice(0, 600))
  process.exit(1)
}

if (!upload.ok) {
  console.log('FAILED:', JSON.stringify(uploaded).slice(0, 600))
  process.exit(1)
}

console.log('uploaded:', uploaded.name ?? uploaded.displayVersion)

// The upload is an operation, and the release it makes has to be waited for.
let releaseName = ''
for (let attempt = 0; attempt < 40; attempt += 1) {
  await new Promise((resolve) => setTimeout(resolve, 2000))
  const operation = await fetchWithRetries(
    `https://firebaseappdistribution.googleapis.com/v1/${uploaded.name}`,
    { headers },
  )
  const text = await operation.text()
  let state
  try {
    state = JSON.parse(text)
  } catch {
    continue
  }
  if (state.error) {
    console.log('the upload failed:', JSON.stringify(state.error).slice(0, 400))
    process.exit(1)
  }
  if (state.done) {
    // The operation names the release it made.
    const listed = await fetchWithRetries(
      `https://firebaseappdistribution.googleapis.com/v1/projects/${PROJECT_NUMBER}/apps/${APP_ID}/releases`,
      { headers },
    )
    const body = await listed.json()
    const release = (body.releases ?? []).find(
      (one) => one.buildVersion === '1' || one.displayVersion === '1.0',
    )
    releaseName = release?.name ?? ''
    break
  }
  console.log('  still uploading...')
}

if (!releaseName) {
  console.log('the upload did not finish in time')
  process.exit(1)
}
console.log('the release is', releaseName)

// The tester. Without one the link will not install anything.
const tester = await fetchWithRetries(
  `https://firebaseappdistribution.googleapis.com/v1/projects/${PROJECT_NUMBER}/testers:batchAdd`,
  {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({ emails: [TESTER] }),
  },
)
const testerText = await tester.text()
console.log('the tester:', tester.status, testerText.slice(0, 160).replace(/\s+/g, ' '))

const distribute = await fetchWithRetries(
  `https://firebaseappdistribution.googleapis.com/v1/${releaseName}:distribute`,
  { method: 'POST', headers: { ...headers, 'Content-Type': 'application/json' }, body: '{}' },
)

const distributeText = await distribute.text()
let distributed
try { distributed = JSON.parse(distributeText) } catch { console.log('FAILED:', distribute.status, distributeText.slice(0, 400)); process.exit(1) }
if (!distribute.ok) {
  console.log('the upload worked but the distribution did not:', JSON.stringify(distributed).slice(0, 600))
  process.exit(1)
}

console.log('distributed. the release is at:')
console.log(`https://appdistribution.firebase.google.com/tester/applications/${APP_ID}`)
console.log('the testers have to be added in the console before the link will install anything.')
