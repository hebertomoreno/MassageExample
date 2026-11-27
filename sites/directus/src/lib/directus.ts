/**
 * Directus data access + mapping to the shared content model.
 * Visual Editor support: when `editable` is true, every block and field gets a
 * data-directus attribute so editors can click it inside Directus' Visual Editor.
 */
import 'server-only'
import { createDirectus, readItems, readSingleton, rest, staticToken } from '@directus/sdk'
import { setAttr } from '@directus/visual-editing'
import type { Attrs, Block, EditMap, Img, Page, SiteSettings } from '@massage/shared/types'

export const DIRECTUS_URL = process.env.DIRECTUS_URL || 'http://localhost:8055'

// --- Directus schema types -------------------------------------------------
type FileRef = { id: string; description?: string | null; title?: string | null; width?: number | null; height?: number | null } | string | null
type Style = { background?: 'light' | 'sand' | 'sage' | null; spacing?: 'compact' | 'normal' | 'roomy' | null }

type BlockHero = Style & { id: number; heading: string; subheading?: string; image?: FileRef; cta_label?: string; cta_link?: string }
type BlockText = Style & { id: number; heading?: string; body?: string; image?: FileRef; image_side?: 'left' | 'right' }
type ServiceItem = { id: number; name: string; description?: string; duration?: string; price?: string; image?: FileRef }
type BlockServices = Style & { id: number; heading?: string; intro?: string; items?: ServiceItem[] }
type BlockTestimonials = Style & { id: number; heading?: string; items?: { quote: string; author: string }[] | null }
type BlockCta = Style & { id: number; heading: string; text?: string; button_label?: string; button_link?: string }
type BlockContact = Style & {
  id: number
  heading?: string
  address?: string
  phone?: string
  email?: string
  hours?: string
  map_embed_url?: string
  booking_url?: string
  form_action?: string
}
type BlockFaq = Style & { id: number; heading?: string; items?: { question: string; answer: string }[] | null }

type PageBlock =
  | { id: number; collection: 'block_hero'; item: BlockHero }
  | { id: number; collection: 'block_text'; item: BlockText }
  | { id: number; collection: 'block_services'; item: BlockServices }
  | { id: number; collection: 'block_testimonials'; item: BlockTestimonials }
  | { id: number; collection: 'block_cta'; item: BlockCta }
  | { id: number; collection: 'block_contact'; item: BlockContact }
  | { id: number; collection: 'block_faq'; item: BlockFaq }

type DPage = { id: number; status: 'draft' | 'published'; title: string; slug: string; seo_description?: string; blocks?: PageBlock[] }
type DSettings = {
  id: number
  site_name: string
  logo?: FileRef
  primary_color: string
  accent_color: string
  font_choice: 'classic' | 'modern' | 'soft'
  nav_links?: { label: string; url: string }[] | null
  booking_label?: string
  booking_url?: string
  footer_text?: string
  social_links?: { label: string; url: string }[] | null
}

type Schema = {
  pages: DPage[]
  settings: DSettings
}

// --- Client ------------------------------------------------------------------
/** Public client (published content only) or, for Visual Editor previews, a token client that can read drafts. */
function client(preview: boolean) {
  // Published content is cached into static pages (refreshed via /api/revalidate); previews are always fresh.
  const c = createDirectus<Schema>(DIRECTUS_URL).with(rest(preview ? { onRequest: (o) => ({ ...o, cache: 'no-store' }) } : {}))
  const token = process.env.DIRECTUS_PREVIEW_TOKEN
  return preview && token ? c.with(staticToken(token)) : c
}

const fileFields = ['id', 'description', 'title', 'width', 'height']
const blockFields = [
  'id',
  'collection',
  {
    item: {
      block_hero: ['*', { image: fileFields }],
      block_text: ['*', { image: fileFields }],
      block_services: ['*', { items: ['*', { image: fileFields }] }],
      block_testimonials: ['*'],
      block_cta: ['*'],
      block_contact: ['*'],
      block_faq: ['*'],
    },
  },
]

export async function getPage(slug: string, preview = false): Promise<DPage | null> {
  const pages = await client(preview).request(
    readItems('pages', {
      filter: preview ? { slug: { _eq: slug } } : { slug: { _eq: slug }, status: { _eq: 'published' } },
      fields: ['*', { blocks: blockFields }] as never,
      deep: { blocks: { _sort: ['sort'] } } as never,
      limit: 1,
    }),
  )
  return (pages[0] as DPage | undefined) ?? null
}

export async function getSettings(preview = false): Promise<DSettings> {
  return (await client(preview).request(readSingleton('settings', { fields: ['*', { logo: fileFields }] as never }))) as DSettings
}

export async function getPublishedSlugs(): Promise<string[]> {
  const pages = await client(false).request(readItems('pages', { filter: { status: { _eq: 'published' } }, fields: ['slug'], limit: -1 }))
  return pages.map((p) => p.slug)
}

// --- Mapping -------------------------------------------------------------------
function image(file: FileRef | undefined): Img | undefined {
  if (!file || typeof file === 'string') return undefined
  const base = `${DIRECTUS_URL}/assets/${file.id}`
  const widths = [640, 1024, 1600].filter((w) => !file.width || w < file.width)
  return {
    src: `${base}?width=1600&format=auto&quality=80`,
    srcSet: widths.map((w) => `${base}?width=${w}&format=auto&quality=80 ${w}w`).join(', ') || undefined,
    alt: file.description || file.title || '',
    width: file.width ?? undefined,
    height: file.height ?? undefined,
  }
}

const opt = (v: string | null | undefined) => v || undefined

/** Builds data-directus attributes for a block's fields (empty when not editing). */
function editMap(editable: boolean, collection: string, item: number | string, fields: string[], rootFields?: string[]): EditMap | undefined {
  if (!editable) return undefined
  const attr = (f: string[]): Attrs => ({ 'data-directus': setAttr({ collection, item, fields: f, mode: 'popover' }) })
  const map: EditMap = { '': { 'data-directus': setAttr({ collection, item, mode: 'drawer', ...(rootFields ? { fields: rootFields } : {}) }) } }
  for (const f of fields) map[f] = attr([f])
  return map
}

/** Shared-model field names → Directus field names. */
const rename = (map: EditMap | undefined, pairs: Record<string, string>): EditMap | undefined => {
  if (!map) return undefined
  const out: EditMap = { '': map[''] }
  for (const [shared, directus] of Object.entries(pairs)) out[shared] = map[directus]
  return out
}

export function toSharedPage(page: DPage, editable = false): Page {
  const blocks: Block[] = (page.blocks ?? []).flatMap((pb): Block[] => {
    const b = pb.item
    if (!b || typeof b !== 'object') return []
    const base = { id: `${pb.collection}-${b.id}`, background: b.background ?? undefined, spacing: b.spacing ?? undefined }
    const ed = (fields: Record<string, string>) => rename(editMap(editable, pb.collection, b.id, Object.values(fields)), fields)
    switch (pb.collection) {
      case 'block_hero': {
        const h = pb.item
        return [{ ...base, type: 'hero', heading: h.heading, subheading: opt(h.subheading), image: image(h.image), ctaLabel: opt(h.cta_label), ctaLink: opt(h.cta_link), edit: ed({ heading: 'heading', subheading: 'subheading', image: 'image', ctaLabel: 'cta_label' }) }]
      }
      case 'block_text': {
        const t = pb.item
        return [{ ...base, type: 'textSection', heading: opt(t.heading), body: t.body ? { html: t.body } : undefined, image: image(t.image), imageSide: t.image_side ?? 'right', edit: ed({ heading: 'heading', body: 'body', image: 'image' }) }]
      }
      case 'block_services': {
        const s = pb.item
        return [
          {
            ...base,
            type: 'servicesGrid',
            heading: opt(s.heading),
            intro: opt(s.intro),
            edit: ed({ heading: 'heading', intro: 'intro', items: 'items' }),
            items: (s.items ?? []).map((i) => ({
              id: String(i.id),
              name: i.name,
              description: opt(i.description),
              duration: opt(i.duration),
              price: opt(i.price),
              image: image(i.image),
              edit: editMap(editable, 'block_services_items', i.id, ['name', 'description', 'duration', 'price', 'image']),
            })),
          },
        ]
      }
      case 'block_testimonials': {
        const t = pb.item
        return [{ ...base, type: 'testimonials', heading: opt(t.heading), edit: ed({ heading: 'heading', items: 'items' }), items: (t.items ?? []).map((q, i) => ({ id: String(i), quote: q.quote, author: q.author })) }]
      }
      case 'block_cta': {
        const c = pb.item
        return [{ ...base, type: 'ctaBanner', heading: c.heading, text: opt(c.text), buttonLabel: opt(c.button_label), buttonLink: opt(c.button_link), edit: ed({ heading: 'heading', text: 'text', buttonLabel: 'button_label' }) }]
      }
      case 'block_contact': {
        const c = pb.item
        return [
          {
            ...base,
            type: 'contact',
            heading: opt(c.heading),
            address: opt(c.address),
            phone: opt(c.phone),
            email: opt(c.email),
            hours: c.hours ? { html: c.hours } : undefined,
            mapEmbedUrl: opt(c.map_embed_url),
            bookingUrl: opt(c.booking_url),
            formAction: opt(c.form_action),
            edit: ed({ heading: 'heading', address: 'address', phone: 'phone', email: 'email', hours: 'hours', mapEmbedUrl: 'map_embed_url', bookingUrl: 'booking_url', formAction: 'form_action' }),
          },
        ]
      }
      case 'block_faq': {
        const f = pb.item
        return [{ ...base, type: 'faq', heading: opt(f.heading), edit: ed({ heading: 'heading', items: 'items' }), items: (f.items ?? []).map((q, i) => ({ id: String(i), question: q.question, answer: q.answer })) }]
      }
      default:
        return []
    }
  })
  return { title: page.title, slug: page.slug, seoDescription: opt(page.seo_description), blocks }
}

export function toSharedSettings(s: DSettings, editable = false): SiteSettings {
  return {
    siteName: s.site_name,
    logo: image(s.logo),
    primaryColor: s.primary_color,
    accentColor: s.accent_color,
    fontChoice: s.font_choice ?? 'classic',
    navLinks: s.nav_links ?? [],
    bookingUrl: opt(s.booking_url),
    bookingLabel: opt(s.booking_label),
    footerText: opt(s.footer_text),
    socialLinks: s.social_links ?? [],
    edit: rename(editMap(editable, 'settings', s.id, ['site_name', 'logo', 'nav_links', 'booking_url', 'footer_text', 'social_links']), {
      siteName: 'site_name',
      logo: 'logo',
      navLinks: 'nav_links',
      bookingUrl: 'booking_url',
      footerText: 'footer_text',
      socialLinks: 'social_links',
    }),
  }
}
