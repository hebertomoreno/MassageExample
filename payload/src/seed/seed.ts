/**
 * Seeds (or resets) the demo content from the shared lorem ipsum.
 * Used by the CLI (npm run seed) and the /api/reset-demo endpoint.
 *
 * Pages and settings are replaced; uploaded images are reused by filename, so a reset
 * on Vercel doesn't need the placeholder files (they're only read on the very first seed).
 */
import type { Payload } from 'payload'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import seed from '@massage/shared/content/seed.json'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const placeholdersDir = path.resolve(dirname, '../../../shared/placeholders')

export const DEMO_USERS = [
  { email: process.env.SEED_ADMIN_EMAIL || 'admin@example.com', password: process.env.SEED_ADMIN_PASSWORD || 'massage-demo-123' },
  { email: process.env.DEMO_CLIENT_EMAIL || 'client@example.com', password: process.env.DEMO_CLIENT_PASSWORD || 'massage-demo-123' },
]

// --- Lexical rich text builders -------------------------------------------
const text = (t: string) => ({ type: 'text', version: 1, text: t, format: 0, mode: 'normal', style: '', detail: 0 })
const node = { version: 1, format: '', indent: 0, direction: 'ltr' as const }
const paragraph = (t: string) => ({ ...node, type: 'paragraph', textFormat: 0, children: [text(t)] })
const root = (children: unknown[]) => ({ root: { ...node, type: 'root', children } })
const lexicalParagraphs = (lines: string[]) => root(lines.map(paragraph))
const lexicalList = (lines: string[]) =>
  root([
    {
      ...node,
      type: 'list',
      listType: 'bullet',
      start: 1,
      tag: 'ul',
      children: lines.map((l, i) => ({ ...node, type: 'listitem', value: i + 1, children: [text(l)] })),
    },
  ])

type SeedBlock = Record<string, any>

export async function seedDemo(payload: Payload): Promise<void> {
  const ctx = { disableRevalidate: true }

  for (const user of DEMO_USERS) {
    const existing = await payload.find({ collection: 'users', where: { email: { equals: user.email } }, limit: 1 })
    if (existing.totalDocs) await payload.update({ collection: 'users', id: existing.docs[0].id, data: { password: user.password } })
    else await payload.create({ collection: 'users', data: user })
  }

  const media = new Map<string, number>()
  async function upload(file: string): Promise<number> {
    if (media.has(file)) return media.get(file)!
    const found = await payload.find({ collection: 'media', where: { filename: { equals: file } }, limit: 1, depth: 0 })
    if (found.docs[0]) {
      media.set(file, found.docs[0].id)
      return found.docs[0].id
    }
    const filePath = path.join(placeholdersDir, file)
    if (!existsSync(filePath)) throw new Error(`Image ${file} is not in the media library and ${filePath} is missing. Run the first seed locally.`)
    const doc = await payload.create({
      collection: 'media',
      data: { alt: file.replace(/\.\w+$/, '').replace(/-/g, ' ') + ' (placeholder)' },
      filePath,
      overwriteExistingFiles: true, // keep stable filenames in public/media across re-seeds
      context: ctx,
    })
    media.set(file, doc.id)
    return doc.id
  }

  const style = (b: SeedBlock) => ({ background: b.background, spacing: b.spacing })

  async function toBlock(b: SeedBlock): Promise<any> {
    switch (b.type) {
      case 'hero':
        return { blockType: 'hero', heading: b.heading, subheading: b.subheading, image: await upload(b.image), ctaLabel: b.ctaLabel, ctaLink: b.ctaLink, ...style(b) }
      case 'textSection':
        return {
          blockType: 'textSection',
          heading: b.heading,
          body: b.bodyStyle === 'list' ? lexicalList(b.body) : lexicalParagraphs(b.body),
          image: b.image ? await upload(b.image) : undefined,
          imageSide: b.imageSide ?? 'right',
          ...style(b),
        }
      case 'servicesGrid': {
        const items = []
        for (const i of b.services as number[]) {
          const s = seed.services[i]
          items.push({ name: s.name, description: s.description, duration: s.duration, price: s.price, image: await upload(s.image) })
        }
        return { blockType: 'servicesGrid', heading: b.heading, intro: b.intro, items, ...style(b) }
      }
      case 'testimonials':
        return { blockType: 'testimonials', heading: b.heading, items: seed.testimonials, ...style(b) }
      case 'ctaBanner':
        return { blockType: 'ctaBanner', heading: b.heading, text: b.text, buttonLabel: b.buttonLabel, buttonLink: b.buttonLink, ...style(b) }
      case 'contact':
        return {
          blockType: 'contact',
          heading: b.heading,
          address: b.address,
          phone: b.phone,
          email: b.email,
          hours: lexicalParagraphs(b.hours),
          mapEmbedUrl: b.mapEmbedUrl,
          bookingUrl: b.bookingUrl,
          formAction: b.formAction,
          ...style(b),
        }
      case 'faq':
        return { blockType: 'faq', heading: b.heading, items: seed.faq, ...style(b) }
      default:
        throw new Error(`Unknown block type ${b.type}`)
    }
  }

  payload.logger.info('Seeding pages…')
  await payload.delete({ collection: 'pages', where: {}, context: ctx })
  for (const p of seed.pages) {
    const layout = []
    for (const b of p.blocks as SeedBlock[]) layout.push(await toBlock(b))
    await payload.create({
      collection: 'pages',
      data: { title: p.title, slug: p.slug, seoDescription: p.seoDescription, layout, _status: 'published' },
      context: ctx,
    })
  }

  await payload.updateGlobal({ slug: 'settings', data: { ...(seed.settings as any), logo: null, _status: 'published' }, context: ctx })
  payload.logger.info('Seed complete.')
}
