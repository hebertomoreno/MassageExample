import { headers } from 'next/headers'
import { notFound, redirect } from 'next/navigation'
import { getPage, getSettings, payloadClient, slugFromParams } from '@/lib/data'
import { LivePreview } from './LivePreview'
import { serverURL } from '@/lib/serverURL'

type Props = { params: Promise<{ slug?: string[] }> }

export const dynamic = 'force-dynamic'
export const metadata = { robots: { index: false } }

/** Draft view shown inside Payload's live preview iframe. Only for logged-in editors. */
export default async function PreviewPage({ params }: Props) {
  const payload = await payloadClient()
  const { user } = await payload.auth({ headers: await headers() })
  if (!user) redirect('/admin')

  const slug = slugFromParams((await params).slug)
  const [page, settings] = await Promise.all([getPage(slug, { draft: true, user }), getSettings({ draft: true, user })])
  if (!page) notFound()

  return (
    <LivePreview
      initialPage={page}
      initialSettings={settings}
      serverURL={serverURL}
    />
  )
}
