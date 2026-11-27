/** Canonical public URL: NEXT_PUBLIC_SERVER_URL, else Vercel's production domain, else localhost. */
export const serverURL =
  process.env.NEXT_PUBLIC_SERVER_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000')

/**
 * Every address this app can be reached at. A Vercel project answers on its production domain,
 * a per-deployment URL and a per-branch URL. Payload only accepts the login cookie from origins in
 * this list, so all of them need to be here.
 */
export const allowedOrigins = [
  serverURL,
  process.env.NEXT_PUBLIC_SERVER_URL,
  process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`,
  process.env.VERCEL_URL && `https://${process.env.VERCEL_URL}`,
  process.env.VERCEL_BRANCH_URL && `https://${process.env.VERCEL_BRANCH_URL}`,
  'http://localhost:3000',
].filter((v, i, all): v is string => Boolean(v) && all.indexOf(v) === i)

/** Origin of the incoming request (the address the editor is actually using). */
export function requestOrigin(headers: Headers): string {
  const host = headers.get('x-forwarded-host') || headers.get('host')
  if (!host) return serverURL
  const proto = headers.get('x-forwarded-proto') || (host.startsWith('localhost') || host.startsWith('127.0.0.1') ? 'http' : 'https')
  return `${proto.split(',')[0].trim()}://${host}`
}
