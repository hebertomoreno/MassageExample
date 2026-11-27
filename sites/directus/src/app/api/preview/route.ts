import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import type { NextRequest } from 'next/server'

/**
 * Entry point for Directus' Visual Editor: /api/preview?secret=...&path=/about
 * Turns on Next.js draft mode (drafts + click-to-edit attributes), then redirects.
 */
export async function GET(req: NextRequest) {
  const secret = req.nextUrl.searchParams.get('secret')
  if (!process.env.PREVIEW_SECRET || secret !== process.env.PREVIEW_SECRET) {
    return new Response('Invalid preview secret', { status: 401 })
  }
  const path = req.nextUrl.searchParams.get('path') || '/'
  ;(await draftMode()).enable()
  redirect(path.startsWith('/') && !path.startsWith('//') ? path : '/')
}
