/**
 * Builds the Directus schema and seeds the shared lorem ipsum content.
 * Run (with Directus started): npm run seed
 *
 * Re-running is safe: it drops and recreates the content collections.
 * Writes the preview token + secrets to ../sites/directus/.env.local.
 */
import {
  authentication,
  createCollection,
  createField,
  createFlow,
  createItem,
  createOperation,
  createPermissions,
  createPolicy,
  createRelation,
  createUser,
  deleteCollection,
  deleteFlows,
  deletePolicy,
  deleteUsers,
  readCollections,
  readFlows,
  readPolicies,
  readUsers,
  rest,
  updateCollection,
  updateFlow,
  updateSettings,
  updateSingleton,
  uploadFiles,
  createDirectus,
} from '@directus/sdk'
import { randomBytes } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const sharedDir = path.resolve(here, '../../shared')
const siteDir = path.resolve(here, '../../sites/directus')
const seed = JSON.parse(readFileSync(path.join(sharedDir, 'content/seed.json'), 'utf8'))

const env = Object.fromEntries(
  readFileSync(path.resolve(here, '../.env'), 'utf8')
    .split('\n')
    .filter((l) => l.includes('=') && !l.startsWith('#'))
    .map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]),
)
const DIRECTUS_URL = env.PUBLIC_URL || 'http://localhost:8055'
const SITE_URL = process.env.SITE_URL || 'http://localhost:3101'

const client = createDirectus(DIRECTUS_URL).with(authentication('json')).with(rest())
await client.login({ email: env.ADMIN_EMAIL, password: env.ADMIN_PASSWORD })
const req = (cmd) => client.request(cmd)

// --- Field helpers -------------------------------------------------------------
const id = { field: 'id', type: 'integer', meta: { hidden: true, readonly: true, interface: 'input' }, schema: { is_primary_key: true, has_auto_increment: true } }
const text = (field, opts = {}) => ({ field, type: 'string', meta: { interface: 'input', width: opts.width ?? 'full', required: opts.required ?? false, note: opts.note }, schema: {} })
const textarea = (field, opts = {}) => ({ field, type: 'text', meta: { interface: 'input-multiline', width: opts.width ?? 'full', required: opts.required ?? false }, schema: {} })
const html = (field) => ({ field, type: 'text', meta: { interface: 'input-rich-text-html', options: { toolbar: ['bold', 'italic', 'h3', 'numlist', 'bullist', 'link', 'removeformat'] } }, schema: {} })
const select = (field, choices, def, width = 'half') => ({
  field,
  type: 'string',
  meta: { interface: 'select-dropdown', width, options: { choices: choices.map(([value, text]) => ({ value, text })) } },
  schema: { default_value: def },
})
const color = (field, def) => ({ field, type: 'string', meta: { interface: 'select-color', width: 'half', required: true }, schema: { default_value: def } })
const repeater = (field, subfields, template) => ({
  field,
  type: 'json',
  meta: {
    interface: 'list',
    special: ['cast-json'],
    options: {
      template,
      fields: subfields.map(([f, iface, name]) => ({ field: f, name, type: iface === 'input' ? 'string' : 'text', meta: { field: f, interface: iface, width: 'full', required: true } })),
    },
  },
  schema: {},
})
const style = [
  select('background', [['light', 'Light'], ['sand', 'Sand'], ['sage', 'Sage']], 'light'),
  select('spacing', [['compact', 'Compact'], ['normal', 'Normal'], ['roomy', 'Roomy']], 'normal'),
]
const fileField = (field) => ({ field, type: 'uuid', meta: { interface: 'file-image', special: ['file'], width: 'half' }, schema: {} })

const BLOCKS = {
  block_hero: { icon: 'panorama', note: 'Hero', fields: [text('heading', { required: true }), textarea('subheading'), fileField('image'), text('cta_label', { width: 'half' }), text('cta_link', { width: 'half' }), ...style], files: ['image'] },
  block_text: { icon: 'notes', note: 'Text section', fields: [text('heading'), html('body'), fileField('image'), select('image_side', [['right', 'Right'], ['left', 'Left']], 'right'), ...style], files: ['image'] },
  block_services: { icon: 'spa', note: 'Services grid', fields: [text('heading'), textarea('intro'), ...style], files: [] },
  block_testimonials: { icon: 'format_quote', note: 'Testimonials', fields: [text('heading'), repeater('items', [['quote', 'input-multiline', 'Quote'], ['author', 'input', 'Author']], '{{author}}'), ...style], files: [] },
  block_cta: { icon: 'campaign', note: 'Call to action', fields: [text('heading', { required: true }), textarea('text'), text('button_label', { width: 'half' }), text('button_link', { width: 'half' }), ...style], files: [] },
  block_contact: {
    icon: 'contact_mail',
    note: 'Contact block',
    fields: [text('heading'), textarea('address'), text('phone', { width: 'half' }), text('email', { width: 'half' }), html('hours'), text('map_embed_url'), text('booking_url'), text('form_action', { note: 'Formspree endpoint, e.g. https://formspree.io/f/your-id' }), ...style],
    files: [],
  },
  block_faq: { icon: 'quiz', note: 'FAQ', fields: [text('heading'), repeater('items', [['question', 'input', 'Question'], ['answer', 'input-multiline', 'Answer']], '{{question}}'), ...style], files: [] },
}
const CONTENT_COLLECTIONS = ['pages_blocks', 'block_services_items', ...Object.keys(BLOCKS), 'pages', 'settings']

// --- Reset ------------------------------------------------------------------------
console.log('Removing old collections…')
const existing = new Set((await req(readCollections())).map((c) => c.collection))
for (const c of CONTENT_COLLECTIONS) if (existing.has(c)) await req(deleteCollection(c))

// --- Schema -------------------------------------------------------------------------
console.log('Creating schema…')
await req(createCollection({ collection: 'block_group', meta: { icon: 'view_agenda', note: 'Page sections', collapse: 'closed' }, schema: null })).catch(() => {})

for (const [collection, def] of Object.entries(BLOCKS)) {
  await req(createCollection({ collection, meta: { icon: def.icon, note: def.note, group: 'block_group', hidden: false, display_template: '{{heading}}' }, schema: {}, fields: [id, ...def.fields] }))
  for (const f of def.files) await req(createRelation({ collection, field: f, related_collection: 'directus_files', schema: { on_delete: 'SET NULL' } }))
}

// Service cards: one-to-many under block_services
await req(
  createCollection({
    collection: 'block_services_items',
    meta: { icon: 'spa', hidden: true, sort_field: 'sort', display_template: '{{name}} · {{price}}' },
    schema: {},
    fields: [id, { field: 'block_services_id', type: 'integer', meta: { hidden: true }, schema: {} }, { field: 'sort', type: 'integer', meta: { hidden: true }, schema: {} }, text('name', { required: true }), textarea('description'), text('duration', { width: 'half' }), text('price', { width: 'half' }), fileField('image')],
  }),
)
await req(createRelation({ collection: 'block_services_items', field: 'image', related_collection: 'directus_files', schema: { on_delete: 'SET NULL' } }))
await req(createField('block_services', { field: 'items', type: 'alias', meta: { interface: 'list-o2m', special: ['o2m'], options: { template: '{{name}} · {{price}}' } } }))
await req(createRelation({ collection: 'block_services_items', field: 'block_services_id', related_collection: 'block_services', meta: { one_field: 'items', sort_field: 'sort', one_deselect_action: 'delete' }, schema: { on_delete: 'CASCADE' } }))

// Pages + many-to-any "blocks" builder
await req(
  createCollection({
    collection: 'pages',
    meta: {
      icon: 'article',
      display_template: '{{title}}',
      archive_field: 'status',
      archive_value: 'archived',
      unarchive_value: 'draft',
      // Opens the page in the side-by-side Live Preview pane.
      preview_url: `${SITE_URL}/api/preview?secret=PREVIEW_SECRET&path=/{{slug}}`,
    },
    schema: {},
    fields: [
      id,
      { ...select('status', [['published', 'Published'], ['draft', 'Draft'], ['archived', 'Archived']], 'draft'), meta: { interface: 'select-dropdown', width: 'half', display: 'labels', options: { choices: [{ value: 'published', text: 'Published' }, { value: 'draft', text: 'Draft' }, { value: 'archived', text: 'Archived' }] } } },
      text('slug', { width: 'half', required: true, note: 'URL path. Use "home" for the homepage.' }),
      text('title', { required: true }),
      textarea('seo_description'),
    ],
  }),
)
await req(
  createCollection({
    collection: 'pages_blocks',
    meta: { hidden: true, icon: 'import_export' },
    schema: {},
    fields: [id, { field: 'pages_id', type: 'integer', meta: { hidden: true }, schema: {} }, { field: 'item', type: 'string', meta: { hidden: true }, schema: {} }, { field: 'collection', type: 'string', meta: { hidden: true }, schema: {} }, { field: 'sort', type: 'integer', meta: { hidden: true }, schema: {} }],
  }),
)
await req(createField('pages', { field: 'blocks', type: 'alias', meta: { interface: 'list-m2a', special: ['m2a'], note: 'Page sections. Drag to reorder.' } }))
await req(
  createRelation({
    collection: 'pages_blocks',
    field: 'item',
    related_collection: null,
    meta: { one_allowed_collections: Object.keys(BLOCKS), one_collection_field: 'collection', junction_field: 'pages_id' },
  }),
)
await req(createRelation({ collection: 'pages_blocks', field: 'pages_id', related_collection: 'pages', meta: { one_field: 'blocks', junction_field: 'item', sort_field: 'sort', one_deselect_action: 'delete' }, schema: { on_delete: 'CASCADE' } }))

// Global settings singleton
await req(
  createCollection({
    collection: 'settings',
    meta: { icon: 'palette', singleton: true, note: 'Site name, colors, fonts, navigation' },
    schema: {},
    fields: [
      id,
      text('site_name', { required: true }),
      fileField('logo'),
      color('primary_color', '#5f7a61'),
      color('accent_color', '#c9a27e'),
      select('font_choice', [['classic', 'Classic: Cormorant Garamond + Nunito Sans'], ['modern', 'Modern: Fraunces + Inter'], ['soft', 'Soft: Lora + Work Sans']], 'classic'),
      repeater('nav_links', [['label', 'input', 'Label'], ['url', 'input', 'URL']], '{{label}}'),
      text('booking_label', { width: 'half' }),
      text('booking_url', { width: 'half' }),
      text('footer_text'),
      repeater('social_links', [['label', 'input', 'Label'], ['url', 'input', 'URL']], '{{label}}'),
    ],
  }),
)
await req(createRelation({ collection: 'settings', field: 'logo', related_collection: 'directus_files', schema: { on_delete: 'SET NULL' } }))

// --- Permissions ------------------------------------------------------------------
console.log('Setting permissions…')
const readable = ['pages_blocks', 'block_services_items', ...Object.keys(BLOCKS), 'settings', 'directus_files']
const [publicPolicy] = await req(readPolicies({ filter: { name: { _eq: '$t:public_label' } }, fields: ['id'] }))
await req(
  createPermissions([
    // NOTE: Directus 12 restricts item-level permission rules (e.g. "status = published") to licensed
    // editions, so the public role reads all pages and the website filters to published itself.
    { policy: publicPolicy.id, collection: 'pages', action: 'read', fields: ['*'] },
    ...readable.map((collection) => ({ policy: publicPolicy.id, collection, action: 'read', fields: ['*'] })),
  ]),
)

// Read-only "website preview" user whose token lets the site show drafts in the Visual Editor.
for (const p of await req(readPolicies({ filter: { name: { _eq: 'Website preview' } }, fields: ['id'] }))) await req(deletePolicy(p.id))
const oldUsers = await req(readUsers({ filter: { email: { _eq: 'preview@example.com' } }, fields: ['id'] }))
if (oldUsers.length) await req(deleteUsers(oldUsers.map((u) => u.id)))
const previewPolicy = await req(createPolicy({ name: 'Website preview', icon: 'visibility', app_access: false, admin_access: false }))
await req(createPermissions(['pages', ...readable].map((collection) => ({ policy: previewPolicy.id, collection, action: 'read', fields: ['*'] }))))
const previewToken = randomBytes(24).toString('hex')
await req(createUser({ email: 'preview@example.com', first_name: 'Website', last_name: 'Preview', token: previewToken, policies: { create: [{ policy: previewPolicy.id }] } }))

// --- Files --------------------------------------------------------------------------
console.log('Uploading placeholder images…')
const fileIds = new Map()
async function upload(name) {
  if (fileIds.has(name)) return fileIds.get(name)
  const form = new FormData()
  form.append('title', name.replace(/\.\w+$/, '').replace(/-/g, ' '))
  form.append('description', `${name.replace(/\.\w+$/, '').replace(/-/g, ' ')} (placeholder)`)
  form.append('file', new Blob([readFileSync(path.join(sharedDir, 'placeholders', name))], { type: 'image/jpeg' }), name)
  const file = await req(uploadFiles(form))
  fileIds.set(name, file.id)
  return file.id
}

// --- Content ------------------------------------------------------------------------
console.log('Creating pages…')
const st = (b) => ({ background: b.background, spacing: b.spacing })
const htmlParas = (lines) => lines.map((l) => `<p>${l}</p>`).join('')
const htmlList = (lines) => `<ul>${lines.map((l) => `<li>${l}</li>`).join('')}</ul>`

async function toBlock(b) {
  switch (b.type) {
    case 'hero':
      return { collection: 'block_hero', item: { heading: b.heading, subheading: b.subheading, image: await upload(b.image), cta_label: b.ctaLabel, cta_link: b.ctaLink, ...st(b) } }
    case 'textSection':
      return { collection: 'block_text', item: { heading: b.heading, body: b.bodyStyle === 'list' ? htmlList(b.body) : htmlParas(b.body), image: b.image ? await upload(b.image) : null, image_side: b.imageSide ?? 'right', ...st(b) } }
    case 'servicesGrid': {
      const items = []
      for (const [sort, i] of b.services.entries()) {
        const s = seed.services[i]
        items.push({ sort, name: s.name, description: s.description, duration: s.duration, price: s.price, image: await upload(s.image) })
      }
      return { collection: 'block_services', item: { heading: b.heading, intro: b.intro, items, ...st(b) } }
    }
    case 'testimonials':
      return { collection: 'block_testimonials', item: { heading: b.heading, items: seed.testimonials, ...st(b) } }
    case 'ctaBanner':
      return { collection: 'block_cta', item: { heading: b.heading, text: b.text, button_label: b.buttonLabel, button_link: b.buttonLink, ...st(b) } }
    case 'contact':
      return {
        collection: 'block_contact',
        item: { heading: b.heading, address: b.address, phone: b.phone, email: b.email, hours: htmlParas(b.hours), map_embed_url: b.mapEmbedUrl, booking_url: b.bookingUrl, form_action: b.formAction, ...st(b) },
      }
    case 'faq':
      return { collection: 'block_faq', item: { heading: b.heading, items: seed.faq, ...st(b) } }
  }
}

for (const p of seed.pages) {
  const blocks = []
  for (const [sort, b] of p.blocks.entries()) blocks.push({ ...(await toBlock(b)), sort })
  await req(createItem('pages', { title: p.title, slug: p.slug, seo_description: p.seoDescription, status: 'published', blocks }))
}

const s = seed.settings
await req(
  updateSingleton('settings', {
    site_name: s.siteName,
    primary_color: s.primaryColor,
    accent_color: s.accentColor,
    font_choice: s.fontChoice,
    nav_links: s.navLinks,
    booking_label: s.bookingLabel,
    booking_url: s.bookingUrl,
    footer_text: s.footerText,
    social_links: s.socialLinks,
  }),
)

// --- Visual Editor + publish → revalidate -------------------------------------------
console.log('Configuring Visual Editor and revalidation Flow…')
const previewSecret = randomBytes(16).toString('hex')
const revalidateSecret = randomBytes(16).toString('hex')

await req(
  updateSettings({
    project_name: 'Serenity (Directus)',
    project_color: '#5F7A61',
    visual_editor_urls: [{ url: `${SITE_URL}/api/preview?secret=${previewSecret}&path=/` }],
  }),
)
// Put the real secret into the pages Live Preview URL.
await req(updateCollection('pages', { meta: { preview_url: `${SITE_URL}/api/preview?secret=${previewSecret}&path=/{{slug}}` } }))

const oldFlows = await req(readFlows({ filter: { name: { _eq: 'Revalidate website' } }, fields: ['id'] }))
if (oldFlows.length) await req(deleteFlows(oldFlows.map((f) => f.id)))
const flow = await req(
  createFlow({
    name: 'Revalidate website',
    icon: 'sync',
    status: 'active',
    trigger: 'event',
    accountability: 'all',
    options: { type: 'action', scope: ['items.create', 'items.update', 'items.delete'], collections: CONTENT_COLLECTIONS },
  }),
)
const op = await req(
  createOperation({
    flow: flow.id,
    key: 'revalidate',
    name: 'Revalidate Next.js site',
    type: 'request',
    position_x: 19,
    position_y: 1,
    options: { method: 'POST', url: `${SITE_URL}/api/revalidate?secret=${revalidateSecret}` },
  }),
)
await req(updateFlow(flow.id, { operation: op.id }))

writeFileSync(
  path.join(siteDir, '.env.local'),
  `DIRECTUS_URL=${DIRECTUS_URL}\nDIRECTUS_PREVIEW_TOKEN=${previewToken}\nPREVIEW_SECRET=${previewSecret}\nREVALIDATE_SECRET=${revalidateSecret}\n`,
)
console.log(`Done. Admin: ${DIRECTUS_URL}/admin (${env.ADMIN_EMAIL} / ${env.ADMIN_PASSWORD})`)
console.log(`Wrote ${path.relative(process.cwd(), path.join(siteDir, '.env.local'))}`)

process.exit(0)
