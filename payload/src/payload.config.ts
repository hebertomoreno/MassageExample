import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { migrations } from './migrations'
import { resetDemoEndpoint } from './seed/endpoint'
import { allowedOrigins, requestOrigin, serverURL } from './lib/serverURL'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Settings } from './globals/Settings'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)


// Local: SQLite file. Hosted (Vercel): Postgres from Vercel's Storage tab (it sets DATABASE_URL / POSTGRES_URL).
const databaseURL = process.env.DATABASE_URL || process.env.POSTGRES_URL || ''
const usePostgres = /^postgres(ql)?:\/\//.test(databaseURL)
const db = usePostgres
  ? postgresAdapter({
      pool: { connectionString: databaseURL },
      migrationDir: path.resolve(dirname, 'migrations'),
      push: false, // schema changes go through migrations (npm run migrate:create)
      // Applies pending migrations when the app boots in production (Vercel has no shell to run them).
      prodMigrations: migrations,
    })
  : sqliteAdapter({ client: { url: databaseURL } })
const pagePath = (slug?: string) => (!slug || slug === 'home' ? '' : `/${slug}`)

export default buildConfig({
  serverURL,
  // Origins allowed to use the login cookie (production, deployment and branch URLs on Vercel).
  csrf: allowedOrigins,
  cors: allowedOrigins,
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: { titleSuffix: ' · Serenity (Payload)' },
    components: {
      // Welcome panel with shortcuts, above the collection cards.
      beforeDashboard: ['/components/admin/Welcome#Welcome'],
    },
    // Side-by-side live preview of the page being edited.
    livePreview: {
      collections: ['pages'],
      globals: ['settings'],
      openByDefault: true,
      // Same address the editor is using, so the preview iframe is same-origin and gets the login cookie.
      url: ({ data, globalConfig, req }) =>
        `${requestOrigin(req.headers)}/preview${globalConfig ? '' : pagePath(data?.slug)}`,
      breakpoints: [
        { label: 'Mobile', name: 'mobile', width: 390, height: 844 },
        { label: 'Tablet', name: 'tablet', width: 820, height: 1180 },
        { label: 'Desktop', name: 'desktop', width: 1440, height: 900 },
      ],
    },
  },
  collections: [Pages, Media, Users],
  globals: [Settings],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db,
  sharp,
  endpoints: [resetDemoEndpoint],
  plugins: [],
})
