import { revalidatePath } from 'next/cache'
import type { NextRequest } from 'next/server'

/** Called by a Directus Flow when content changes, so static pages regenerate (like a Storyblok publish webhook). */
export async function POST(req: NextRequest) {
  if (!process.env.REVALIDATE_SECRET || req.nextUrl.searchParams.get('secret') !== process.env.REVALIDATE_SECRET) {
    return Response.json({ ok: false }, { status: 401 })
  }
  revalidatePath('/', 'layout')
  return Response.json({ ok: true, revalidated: true })
}
