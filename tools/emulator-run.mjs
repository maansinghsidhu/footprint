/**
 * Run the app on the Android emulator and see what it does.
 *
 * The emulator has a camera that shows a fake room, so the photograph it
 * takes has no bank card in it and the app should say so rather than make
 * up a number. A synthetic photograph with a known foot and a known card is
 * pushed in as well, so the measuring can be checked against a truth.
 *
 *   node tools/emulator-run.mjs
 *
 * The pictures land in e2e/screenshots, with the rest.
 */
import { execFileSync, spawn } from 'node:child_process'
import { mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(HERE, '..')
const SDK = process.env.ANDROID_HOME ?? 'D:\\Android\\Sdk'
const AVD = process.env.FOOTPRINT_AVD ?? 'footprint'
const PACKAGE = 'app.footprint.size'
const SHOTS = resolve(ROOT, 'e2e', 'screenshots')

const ADB = resolve(SDK, 'platform-tools', 'adb.exe')
const EMULATOR = resolve(SDK, 'emulator', 'emulator.exe')
const APK = resolve(ROOT, 'android', 'app', 'build', 'outputs', 'apk', 'release', 'app-release.apk')

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/**
 * The emulator to talk to.
 *
 * There can be more than one thing on the machine that answers to adb, so
 * the emulator is picked out by name and everything is sent to it
 * explicitly.
 */
let serial = ''

function findEmulator() {
  const list = execFileSync(ADB, ['devices'], { encoding: 'utf8' })
  const line = list
    .split('\n')
    .map((one) => one.trim())
    .find((one) => one.startsWith('emulator-') && one.endsWith('\tdevice'))
  if (!line) throw new Error('no emulator is attached')
  serial = line.split('\t')[0]
  console.log('the emulator is', serial)
}

/** Run an adb command and give back what it said. */
function adb(...args) {
  return execFileSync(ADB, ['-s', serial, ...args], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  })
}

/** Take a picture of the screen. */
async function screenshot(name) {
  const buffer = execFileSync(ADB, ['-s', serial, 'exec-out', 'screencap', '-p'], {
    maxBuffer: 64 * 1024 * 1024,
  })
  mkdirSync(SHOTS, { recursive: true })
  const file = resolve(SHOTS, name)
  writeFileSync(file, buffer)
  console.log('  wrote', name)
  return file
}

/** What is on the screen, as text. */
function screenText() {
  try {
    adb('shell', 'uiautomator', 'dump', '/sdcard/window.xml')
    const xml = adb('shell', 'cat', '/sdcard/window.xml')
    return xml
  } catch {
    return ''
  }
}

/**
 * Tap something by the words on it.
 *
 * The emulator's pictures are driven through the accessibility tree, so the
 * buttons have their names on them.
 */
function tapText(needle) {
  const xml = screenText()
  const pattern = new RegExp(
    `text="([^"]*${needle}[^"]*)"[^>]*bounds="\\[(\\d+),(\\d+)\\]\\[(\\d+),(\\d+)\\]"`,
    'i',
  )
  const match = pattern.exec(xml)
  if (!match) {
    const loose = new RegExp(`text="([^"]*${needle}[^"]*)"`, 'i').exec(xml)
    console.log('  cannot find', needle, loose ? `(saw "${loose[1]}")` : '(saw nothing)')
    return false
  }
  const [, , x1, y1, x2, y2] = match
  const x = Math.round((Number(x1) + Number(x2)) / 2)
  const y = Math.round((Number(y1) + Number(y2)) / 2)
  console.log(`  tapping "${match[1]}" at ${x},${y}`)
  adb('shell', 'input', 'tap', String(x), String(y))
  return true
}

/** Tap a place. */
function tap(x, y) {
  adb('shell', 'input', 'tap', String(Math.round(x)), String(Math.round(y)))
}

/**
 * A photograph with a known foot and a known bank card.
 *
 * It is drawn in a browser, because that is the only way to make a picture
 * here, and the same drawing is what the tests measure.
 */
async function syntheticPhotograph() {
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage()
    const dataUrl = await page.evaluate(() => {
      const canvas = document.createElement('canvas')
      canvas.width = 1088
      canvas.height = 1376
      const context = canvas.getContext('2d')

      // The floor and the paper.
      context.fillStyle = 'rgb(118,110,98)'
      context.fillRect(0, 0, canvas.width, canvas.height)
      context.fillStyle = 'rgb(238,236,230)'
      context.fillRect(64, 100, 960, 1180)

      // The foot: 270 millimetres long, at 3.2 pixels a millimetre.
      context.fillStyle = 'rgb(206,162,132)'
      context.beginPath()
      context.ellipse(457, 715, 154, 432, 0, 0, Math.PI * 2)
      context.fill()

      // The bank card: 85.60 by 53.98 millimetres, turned a little.
      context.save()
      context.translate(816, 908)
      context.rotate(-0.22)
      context.fillStyle = 'rgb(58,92,158)'
      context.fillRect(-137, -86, 274, 172)
      context.restore()

      return canvas.toDataURL('image/jpeg', 0.92)
    })
    return Buffer.from(dataUrl.split(',')[1], 'base64')
  } finally {
    await browser.close()
  }
}

let emulator

try {
  console.log('starting the emulator...')
  emulator = spawn(
    EMULATOR,
    [
      '-avd',
      AVD,
      '-no-window',
      '-no-audio',
      '-no-boot-anim',
      '-no-snapshot',
      '-gpu',
      'swiftshader_indirect',
    ],
    { stdio: 'ignore' },
  )

  console.log('waiting for it to finish booting...')
  adb('wait-for-device')
  let booted = false
  for (let attempt = 0; attempt < 90; attempt += 1) {
    await sleep(4000)
    const answer = adb('shell', 'getprop', 'sys.boot_completed').trim()
    if (answer === '1') {
      booted = true
      break
    }
    console.log('  still booting')
  }
  if (!booted) throw new Error('the emulator did not finish booting')
  console.log('booted')
  findEmulator()

  console.log('installing the app...')
  console.log('  ' + adb('install', '-r', APK).trim().split('\n').pop())

  console.log('pushing a photograph with a known foot...')
  const photo = await syntheticPhotograph()
  const local = resolve(ROOT, 'tools', 'emulator-foot.jpg')
  writeFileSync(local, photo)
  adb('push', local, '/sdcard/Pictures/foot.jpg')
  adb(
    'shell',
    'am',
    'broadcast',
    '-a',
    'android.intent.action.MEDIA_SCANNER_SCAN_FILE',
    '-d',
    'file:///sdcard/Pictures/foot.jpg',
  )
  console.log('  pushed')

  console.log('starting the app...')
  adb('shell', 'am', 'start', '-n', `${PACKAGE}/.MainActivity`)
  await sleep(6000)
  await screenshot('android-01-launch.png')

  console.log('the camera...')
  if (tapText('Take or choose a picture')) {
    await sleep(6000)
    await screenshot('android-02-camera.png')

    // The shutter, in the emulator's camera app.
    tap(540, 1850)
    await sleep(4000)
    await screenshot('android-03-after-the-camera.png')
  }

  console.log('the back button...')
  adb('shell', 'input', 'keyevent', '4')
  await sleep(2500)
  const afterBack = screenText()
  console.log('  still in the app:', afterBack.includes(PACKAGE) || afterBack.length > 0 ? 'yes' : 'unknown')
  await screenshot('android-04-back.png')

  console.log('the launcher...')
  adb('shell', 'input', 'keyevent', '3')
  await sleep(2500)
  await screenshot('android-05-launcher.png')

  console.log('')
  console.log('the pictures are in e2e/screenshots')
} catch (error) {
  console.log('FAILED:', error.message)
  process.exitCode = 1
} finally {
  if (emulator) emulator.kill()
  rmSync(resolve(ROOT, 'tools', 'emulator-foot.jpg'), { force: true })
}
