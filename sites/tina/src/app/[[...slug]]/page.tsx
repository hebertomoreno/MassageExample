import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import client from '../../../tina/__generated__/client'
import { TinaPage } from './TinaPage'

type Props = { params: Promise<{ slug?: string[] }> }

// Content lives in git (content/*.json); in production, a commit from TinaCloud triggers a rebuild.
export const dynamicParams = false

export async function generateStaticParams() {
  const { data } = await client.queries.pageConnection()
  return (data.pageConnection.edges ?? []).flatMap((e) => {
    const name = e?.node?._sys.filename
    return name ? [{ slug: name === 'home' ? [] : [name] }] : []
  })
}

const slugOf = (slug?: string[]) => (slug?.length ? slug.join('/') : 'home')

async function load(slug: string) {
  try {
    return await Promise.all([client.queries.page({ relativePath: `${slug}.json` }), client.queries.settings({ relativePath: 'settings.json' })])
  } catch {
    return null
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const res = await load(slugOf((await params).slug))
  if (!res) return {}
  const [page, settings] = res
  return { title: `${page.data.page.title} · ${settings.data.settings.siteName}`, description: page.data.page.seoDescription ?? undefined }
}

export default async function Page({ params }: Props) {
  const slug = slugOf((await params).slug)
  const res = await load(slug)
  if (!res) notFound()
  const [page, settings] = res
  return (
    <TinaPage
      slug={slug}
      page={{ query: page.query, variables: page.variables, data: page.data }}
      settings={{ query: settings.query, variables: settings.variables, data: settings.data }}
    />
  )
}
