import { execFileSync } from 'node:child_process'

const flavor = process.argv[2] === 'foss' ? 'foss' : 'play'
const syncAndroid = process.argv.includes('--sync')

const env = { ...process.env, VITE_APP_FLAVOR: flavor }
const win = process.platform === 'win32'

execFileSync('npx', ['tsc', '-b'], { stdio: 'inherit', env, shell: win })
execFileSync('npx', ['vite', 'build'], { stdio: 'inherit', env, shell: win })

if (syncAndroid) {
  execFileSync('npx', ['cap', 'sync', 'android'], { stdio: 'inherit', env, shell: win })
}
