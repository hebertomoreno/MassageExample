import config from '@payload-config'
import { getPayload, type TypedUser } from 'payload'
import type { Page, Setting } from '../payload-types'

export async function payloadClient() {
  return getPayload({ config: await config })
}

/** Published page by slug (or draft, when a logged-in editor previews). */
export async function getPage(slug: string, opts: { draft?: boolean; user?: TypedUser | null } = {}): Promise<Page | null> {
  const payload = await payloadClient()
  const { docs } = await payload.find({
    collection: 'pages',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 2,
    draft: opts.draft ?? false,
    overrideAccess: false,
    user: opts.user ?? undefined,
  })
  return docs[0] ?? null
}

export async function getSettings(opts: { draft?: boolean; user?: TypedUser | null } = {}): Promise<Setting> {
  const payload = await payloadClient()
  return payload.findGlobal({ slug: 'settings', depth: 1, draft: opts.draft ?? false, overrideAccess: false, user: opts.user ?? undefined })
}

export async function getPublishedSlugs(): Promise<string[]> {
  const payload = await payloadClient()
  const { docs } = await payload.find({ collection: 'pages', limit: 100, depth: 0, select: { slug: true }, overrideAccess: false })
  return docs.map((d) => d.slug)
}

export const slugFromParams = (slug?: string[]) => (slug?.length ? slug.join('/') : 'home')
