// Runs a command with variables from an env file (default .env.vercel) taking precedence.
// Usage: node scripts/with-env.mjs [--file path] -- <command...>
import { spawnSync } from 'node:child_process'

const args = process.argv.slice(2)
let file = process.env.ENV_FILE || '.env.vercel'
if (args[0] === '--file') {
  file = args[1]
  args.splice(0, 2)
}
if (args[0] === '--') args.shift()

try {
  process.loadEnvFile(file)
} catch {
  console.error(`Could not read ${file}.`)
  process.exit(1)
}
if (!process.env.DATABASE_URL || !/^postgres(ql)?:\/\//.test(process.env.DATABASE_URL)) {
  console.error(`DATABASE_URL in ${file} must be a postgres:// URL (paste the one from Vercel's Storage tab).`)
  process.exit(1)
}

const { status } = spawnSync(args.join(' '), { stdio: 'inherit', shell: true, env: process.env })
process.exit(status ?? 1)
