// Writes the shared lorem ipsum content as Tina JSON files + copies placeholder images.
// Run: node scripts/seed.mjs   (overwrites content/ and public/uploads/)
import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const shared = path.resolve(root, '../../shared')
const seed = JSON.parse(readFileSync(path.join(shared, 'content/seed.json'), 'utf8'))

// Tina stores rich-text fields in JSON files as markdown strings (it parses them to an AST when queried).
const paras = (lines) => lines.join('\n\n')
const list = (lines) => lines.map((l) => `- ${l}`).join('\n')
const img = (name) => (name ? `/uploads/${name}` : undefined)
const st = (b) => ({ background: b.background, spacing: b.spacing })

function block(b) {
  switch (b.type) {
    case 'hero':
      return { _template: 'hero', heading: b.heading, subheading: b.subheading, image: img(b.image), ctaLabel: b.ctaLabel, ctaLink: b.ctaLink, ...st(b) }
    case 'textSection':
      return { _template: 'textSection', heading: b.heading, body: b.bodyStyle === 'list' ? list(b.body) : paras(b.body), image: img(b.image), imageSide: b.imageSide ?? 'right', ...st(b) }
    case 'servicesGrid':
      return {
        _template: 'servicesGrid',
        heading: b.heading,
        intro: b.intro,
        items: b.services.map((i) => ({ ...seed.services[i], image: img(seed.services[i].image) })),
        ...st(b),
      }
    case 'testimonials':
      return { _template: 'testimonials', heading: b.heading, items: seed.testimonials, ...st(b) }
    case 'ctaBanner':
      return { _template: 'ctaBanner', heading: b.heading, text: b.text, buttonLabel: b.buttonLabel, buttonLink: b.buttonLink, ...st(b) }
    case 'contact':
      return { _template: 'contact', heading: b.heading, address: b.address, phone: b.phone, email: b.email, hours: paras(b.hours), mapEmbedUrl: b.mapEmbedUrl, bookingUrl: b.bookingUrl, formAction: b.formAction, ...st(b) }
    case 'faq':
      return { _template: 'faq', heading: b.heading, items: seed.faq, ...st(b) }
  }
}

for (const dir of ['content/pages', 'content/settings']) {
  rmSync(path.join(root, dir), { recursive: true, force: true })
  mkdirSync(path.join(root, dir), { recursive: true })
}
for (const p of seed.pages) {
  const doc = { title: p.title, seoDescription: p.seoDescription, blocks: p.blocks.map(block) }
  writeFileSync(path.join(root, 'content/pages', `${p.slug}.json`), JSON.stringify(doc, null, 2) + '\n')
}
writeFileSync(path.join(root, 'content/settings/settings.json'), JSON.stringify(seed.settings, null, 2) + '\n')

const uploads = path.join(root, 'public/uploads')
mkdirSync(uploads, { recursive: true })
for (const f of readdirSync(path.join(shared, 'placeholders'))) copyFileSync(path.join(shared, 'placeholders', f), path.join(uploads, f))
console.log('Wrote content/pages/*.json, content/settings/settings.json and public/uploads/')
