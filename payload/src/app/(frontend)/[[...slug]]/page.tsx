import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { SitePage } from '@massage/shared/components/layout'
import { getPage, getPublishedSlugs, getSettings, slugFromParams } from '@/lib/data'
import { toSharedPage, toSharedSettings } from '@/lib/toShared'

type Props = { params: Promise<{ slug?: string[] }> }

// Pages are static and regenerated on publish via revalidatePath (see collections/Pages.ts).
export const dynamic = 'force-static'
export const dynamicParams = true

export async function generateStaticParams() {
  const slugs = await getPublishedSlugs()
  return slugs.map((slug) => ({ slug: slug === 'home' ? [] : slug.split('/') }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = slugFromParams((await params).slug)
  const [page, settings] = await Promise.all([getPage(slug), getSettings()])
  if (!page) return {}
  return { title: `${page.title} · ${settings.siteName}`, description: page.seoDescription ?? undefined }
}

export default async function Page({ params }: Props) {
  const slug = slugFromParams((await params).slug)
  const [page, settings] = await Promise.all([getPage(slug), getSettings()])
  if (!page) notFound()
  return <SitePage page={toSharedPage(page)} settings={toSharedSettings(settings)} />
}
