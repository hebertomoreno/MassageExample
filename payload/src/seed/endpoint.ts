import type { Endpoint } from 'payload'
import { revalidatePath } from 'next/cache'
import { seedDemo } from './seed'

/**
 * GET /api/reset-demo restores the lorem ipsum content.
 * Allowed for logged-in editors, and for Vercel Cron (Authorization: Bearer $CRON_SECRET), which runs it nightly.
 */
export const resetDemoEndpoint: Endpoint = {
  path: '/reset-demo',
  method: 'get',
  handler: async (req) => {
    const cronSecret = process.env.CRON_SECRET
    const isCron = Boolean(cronSecret) && req.headers.get('authorization') === `Bearer ${cronSecret}`
    if (!req.user && !isCron) return Response.json({ error: 'Log in to the admin first.' }, { status: 401 })

    await seedDemo(req.payload)
    revalidatePath('/', 'layout')

    // From a browser, send the editor back to the site; for cron, return JSON.
    if (isCron) return Response.json({ ok: true })
    return Response.redirect(new URL('/', req.url ?? 'http://localhost:3000'), 303)
  },
}
