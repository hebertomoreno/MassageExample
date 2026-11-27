import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'
import { SitePage } from '@massage/shared/components/layout'
import { DIRECTUS_URL, getPage, getPublishedSlugs, getSettings, toSharedPage, toSharedSettings } from '@/lib/directus'
import { VisualEditing } from '@/components/VisualEditing'

type Props = { params: Promise<{ slug?: string[] }> }

// Static pages, regenerated on publish by a Directus Flow calling /api/revalidate.
export const revalidate = false
export const dynamicParams = true

export async function generateStaticParams() {
  try {
    const slugs = await getPublishedSlugs()
    return slugs.map((slug) => ({ slug: slug === 'home' ? [] : slug.split('/') }))
  } catch {
    return [] // Directus not running at build time: pages render on first request.
  }
}

const slugOf = (slug?: string[]) => (slug?.length ? slug.join('/') : 'home')

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { isEnabled } = await draftMode()
  const slug = slugOf((await params).slug)
  const [page, settings] = await Promise.all([getPage(slug, isEnabled), getSettings(isEnabled)])
  if (!page) return {}
  return { title: `${page.title} · ${settings.site_name}`, description: page.seo_description }
}

export default async function Page({ params }: Props) {
  // Draft mode is switched on by /api/preview, the URL Directus' Visual Editor opens.
  const { isEnabled: preview } = await draftMode()
  const slug = slugOf((await params).slug)
  const [page, settings] = await Promise.all([getPage(slug, preview), getSettings(preview)])
  if (!page) notFound()

  return (
    <>
      <SitePage page={toSharedPage(page, preview)} settings={toSharedSettings(settings, preview)} />
      {preview && <VisualEditing directusUrl={DIRECTUS_URL} />}
    </>
  )
}
