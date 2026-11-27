/**
 * CLI seed: npm run seed -w @massage/payload
 * Uses whatever DATABASE_URL / BLOB_READ_WRITE_TOKEN are set, so it can seed the hosted demo from your machine.
 */
import { getPayload } from 'payload'
import config from '@payload-config'
import { DEMO_USERS, seedDemo } from './seed'

const payload = await getPayload({ config })
await seedDemo(payload)
payload.logger.info(`Logins: ${DEMO_USERS.map((u) => u.email).join(', ')} (password from env, default massage-demo-123)`)
process.exit(0)
