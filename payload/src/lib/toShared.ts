/**
 * Maps Payload documents to the shared, CMS-neutral content model.
 * Runs on the server (static pages) and in the browser (live preview).
 */
import { convertLexicalToHTML } from '@payloadcms/richtext-lexical/html'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import type { Block, Img, Page as SharedPage, RichText, SiteSettings } from '@massage/shared/types'
import type { Media, Page, Setting } from '../payload-types'

function image(value: number | Media | null | undefined): Img | undefined {
  if (!value || typeof value !== 'object' || !value.url) return undefined
  const sizes = Object.values(value.sizes ?? {})
    .filter((s): s is { url: string; width: number } => Boolean(s?.url && s?.width))
    .map((s) => `${s.url} ${s.width}w`)
  if (value.width) sizes.push(`${value.url} ${value.width}w`)
  return {
    src: value.url,
    alt: value.alt ?? '',
    width: value.width ?? undefined,
    height: value.height ?? undefined,
    srcSet: sizes.length > 1 ? sizes.join(', ') : undefined,
  }
}

function richText(value: unknown): RichText | undefined {
  if (!value || typeof value !== 'object' || !('root' in value)) return undefined
  return { html: convertLexicalToHTML({ data: value as SerializedEditorState, disableContainer: true }) }
}

const str = (v: string | null | undefined) => v ?? undefined

export function toSharedPage(page: Page): SharedPage {
  const blocks: Block[] = (page.layout ?? []).map((b, i): Block => {
    const base = {
      id: b.id ?? `${b.blockType}-${i}`,
      background: b.background ?? undefined,
      spacing: b.spacing ?? undefined,
    }
    switch (b.blockType) {
      case 'hero':
        return { ...base, type: 'hero', heading: b.heading, subheading: str(b.subheading), image: image(b.image), ctaLabel: str(b.ctaLabel), ctaLink: str(b.ctaLink) }
      case 'textSection':
        return { ...base, type: 'textSection', heading: str(b.heading), body: richText(b.body), image: image(b.image), imageSide: b.imageSide ?? 'right' }
      case 'servicesGrid':
        return {
          ...base,
          type: 'servicesGrid',
          heading: str(b.heading),
          intro: str(b.intro),
          items: (b.items ?? []).map((s, j) => ({
            id: s.id ?? String(j),
            name: s.name,
            description: str(s.description),
            duration: str(s.duration),
            price: str(s.price),
            image: image(s.image),
          })),
        }
      case 'testimonials':
        return { ...base, type: 'testimonials', heading: str(b.heading), items: (b.items ?? []).map((t, j) => ({ id: t.id ?? String(j), quote: t.quote, author: t.author })) }
      case 'ctaBanner':
        return { ...base, type: 'ctaBanner', heading: b.heading, text: str(b.text), buttonLabel: str(b.buttonLabel), buttonLink: str(b.buttonLink) }
      case 'contact':
        return {
          ...base,
          type: 'contact',
          heading: str(b.heading),
          address: str(b.address),
          phone: str(b.phone),
          email: str(b.email),
          hours: richText(b.hours),
          mapEmbedUrl: str(b.mapEmbedUrl),
          bookingUrl: str(b.bookingUrl),
          formAction: str(b.formAction),
        }
      case 'faq':
        return { ...base, type: 'faq', heading: str(b.heading), items: (b.items ?? []).map((q, j) => ({ id: q.id ?? String(j), question: q.question, answer: q.answer })) }
    }
  })
  return { title: page.title, slug: page.slug, seoDescription: str(page.seoDescription), blocks }
}

export function toSharedSettings(s: Setting): SiteSettings {
  return {
    siteName: s.siteName ?? 'Site name',
    logo: image(s.logo),
    primaryColor: s.primaryColor,
    accentColor: s.accentColor,
    fontChoice: s.fontChoice ?? 'classic',
    navLinks: (s.navLinks ?? []).map((l) => ({ label: l.label, url: l.url })),
    bookingUrl: str(s.bookingUrl),
    bookingLabel: str(s.bookingLabel),
    footerText: str(s.footerText),
    socialLinks: (s.socialLinks ?? []).map((l) => ({ label: l.label, url: l.url })),
  }
}
