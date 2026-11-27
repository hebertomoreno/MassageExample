/** The demo's client login. It gets a simplified admin (no Users) and can't touch other accounts. */
export const CLIENT_EMAIL = process.env.DEMO_CLIENT_EMAIL || 'client@example.com'

export const isClient = (user: { email?: string | null } | null | undefined): boolean =>
  Boolean(user?.email && user.email.toLowerCase() === CLIENT_EMAIL.toLowerCase())
