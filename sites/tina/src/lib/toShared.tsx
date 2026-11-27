/**
 * Maps Tina query results to the shared content model and adds data-tina-field
 * attributes, which make every field click-to-edit in Tina's visual editor.
 */
import { tinaField } from 'tinacms/dist/react'
import { TinaMarkdown, type TinaMarkdownContent } from 'tinacms/dist/rich-text'
import type { Background, Block, EditMap, Img, Page, RichText, SiteSettings, Spacing } from '@massage/shared/types'
import type { PageQuery, SettingsQuery } from '../../tina/__generated__/types'

type TinaBlock = NonNullable<NonNullable<PageQuery['page']['blocks']>[number]>
type Obj = Record<string, unknown> | null | undefined

/** Edit map for an object: '' = the object itself, plus one entry per field. */
function edits(obj: Obj, fields: string[]): EditMap {
  const map: EditMap = { '': { 'data-tina-field': tinaField(obj) } }
  for (const f of fields) map[f] = { 'data-tina-field': tinaField(obj, f as never) }
  return map
}

/** Local images in public/uploads get a srcset from Next's built-in image optimizer. */
function image(src: string | null | undefined, alt = ''): Img | undefined {
  if (!src) return undefined
  if (!src.startsWith('/')) return { src, alt }
  const at = (w: number) => `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=75`
  return { src: at(1920), alt, srcSet: [640, 1080, 1920].map((w) => `${at(w)} ${w}w`).join(', ') }
}

function rich(content: unknown): RichText | undefined {
  if (!content) return undefined
  return { node: <TinaMarkdown content={content as TinaMarkdownContent} /> }
}

const opt = (v: string | null | undefined) => v ?? undefined
const bg = (v: string | null | undefined): Background | undefined => (v === 'sand' || v === 'sage' || v === 'light' ? v : undefined)
const sp = (v: string | null | undefined): Spacing | undefined => (v === 'compact' || v === 'normal' || v === 'roomy' ? v : undefined)

function block(b: TinaBlock, i: number): Block | null {
  const base = { id: `${b.__typename}-${i}`, background: bg(b.background), spacing: sp(b.spacing) }
  switch (b.__typename) {
    case 'PageBlocksHero':
      return { ...base, type: 'hero', heading: b.heading ?? '', subheading: opt(b.subheading), image: image(b.image), ctaLabel: opt(b.ctaLabel), ctaLink: opt(b.ctaLink), edit: edits(b, ['heading', 'subheading', 'image', 'ctaLabel']) }
    case 'PageBlocksTextSection':
      return { ...base, type: 'textSection', heading: opt(b.heading), body: rich(b.body), image: image(b.image, b.heading ?? ''), imageSide: b.imageSide === 'left' ? 'left' : 'right', edit: edits(b, ['heading', 'body', 'image']) }
    case 'PageBlocksServicesGrid':
      return {
        ...base,
        type: 'servicesGrid',
        heading: opt(b.heading),
        intro: opt(b.intro),
        edit: edits(b, ['heading', 'intro', 'items']),
        items: (b.items ?? []).flatMap((s, j) =>
          s ? [{ id: String(j), name: s.name, description: opt(s.description), duration: opt(s.duration), price: opt(s.price), image: image(s.image, s.name), edit: edits(s, ['name', 'description', 'duration', 'price', 'image']) }] : [],
        ),
      }
    case 'PageBlocksTestimonials':
      return {
        ...base,
        type: 'testimonials',
        heading: opt(b.heading),
        edit: edits(b, ['heading', 'items']),
        items: (b.items ?? []).flatMap((q, j) => (q ? [{ id: String(j), quote: q.quote, author: q.author, edit: edits(q, ['quote', 'author']) }] : [])),
      }
    case 'PageBlocksCtaBanner':
      return { ...base, type: 'ctaBanner', heading: b.heading ?? '', text: opt(b.text), buttonLabel: opt(b.buttonLabel), buttonLink: opt(b.buttonLink), edit: edits(b, ['heading', 'text', 'buttonLabel']) }
    case 'PageBlocksContact':
      return {
        ...base,
        type: 'contact',
        heading: opt(b.heading),
        address: opt(b.address),
        phone: opt(b.phone),
        email: opt(b.email),
        hours: rich(b.hours),
        mapEmbedUrl: opt(b.mapEmbedUrl),
        bookingUrl: opt(b.bookingUrl),
        formAction: opt(b.formAction),
        edit: edits(b, ['heading', 'address', 'phone', 'email', 'hours', 'mapEmbedUrl', 'bookingUrl', 'formAction']),
      }
    case 'PageBlocksFaq':
      return {
        ...base,
        type: 'faq',
        heading: opt(b.heading),
        edit: edits(b, ['heading', 'items']),
        items: (b.items ?? []).flatMap((q, j) => (q ? [{ id: String(j), question: q.question, answer: q.answer, edit: edits(q, ['question', 'answer']) }] : [])),
      }
    default:
      return null
  }
}

export function toSharedPage(data: PageQuery, slug: string): Page {
  const p = data.page
  return {
    title: p.title,
    slug,
    seoDescription: opt(p.seoDescription),
    blocks: (p.blocks ?? []).flatMap((b, i) => {
      const mapped = b ? block(b, i) : null
      return mapped ? [mapped] : []
    }),
  }
}

export function toSharedSettings(data: SettingsQuery): SiteSettings {
  const s = data.settings
  const font = s.fontChoice === 'modern' || s.fontChoice === 'soft' ? s.fontChoice : 'classic'
  const links = (list: ({ label: string; url: string } | null)[] | null | undefined) => (list ?? []).flatMap((l) => (l ? [{ label: l.label, url: l.url, edit: edits(l, ['label', 'url']) }] : []))
  return {
    siteName: s.siteName,
    logo: image(s.logo, s.siteName),
    primaryColor: s.primaryColor ?? '#5f7a61',
    accentColor: s.accentColor ?? '#c9a27e',
    fontChoice: font,
    navLinks: links(s.navLinks),
    bookingUrl: opt(s.bookingUrl),
    bookingLabel: opt(s.bookingLabel),
    footerText: opt(s.footerText),
    socialLinks: links(s.socialLinks),
    edit: edits(s, ['siteName', 'logo', 'navLinks', 'bookingUrl', 'footerText', 'socialLinks']),
  }
}
