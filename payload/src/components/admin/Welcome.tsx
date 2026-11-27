import type { Payload, TypedUser } from 'payload'

/** Dashboard welcome panel: tells a first-time editor where to start. */
export async function Welcome({ payload, user }: { payload: Payload; user?: TypedUser | null }) {
  const { docs } = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'home' } },
    limit: 1,
    depth: 0,
    select: { title: true },
    overrideAccess: true,
  })
  const home = docs[0]
  const admin = payload.config.routes.admin
  const api = payload.config.routes.api

  const links = [
    home && { href: `${admin}/collections/pages/${home.id}`, label: 'Edit the homepage', hint: 'Text, images and sections, with a live preview' },
    { href: `${admin}/collections/pages`, label: 'All pages', hint: 'Services, About, Contact, FAQ' },
    { href: `${admin}/globals/settings`, label: 'Colors & fonts', hint: 'Site name, theme colors, font pair, menu' },
    { href: '/', label: 'View the website', hint: 'Opens the published site', newTab: true },
  ].filter(Boolean) as { href: string; label: string; hint: string; newTab?: boolean }[]

  return (
    <section
      style={{
        marginBottom: 'calc(var(--base) * 2)',
        padding: 'calc(var(--base) * 1.5)',
        borderRadius: 'var(--style-radius-l, 12px)',
        background: 'var(--theme-elevation-50)',
        border: '1px solid var(--theme-elevation-100)',
      }}
    >
      <h2 style={{ margin: '0 0 calc(var(--base) * 0.25)' }}>Welcome{user?.email ? `, ${user.email.split('@')[0]}` : ''}</h2>
      <p style={{ margin: '0 0 var(--base)', color: 'var(--theme-elevation-600)', maxWidth: '46rem' }}>
        This is where you edit the Serenity Massage website. Open a page, change any field and watch the preview update
        next to it. Nothing goes live until you press <strong>Publish</strong>.
      </p>
      <div style={{ display: 'grid', gap: 'calc(var(--base) * 0.75)', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
        {links.map((l) => (
          <a
            key={l.href}
            href={l.href}
            target={l.newTab ? '_blank' : undefined}
            rel={l.newTab ? 'noopener noreferrer' : undefined}
            style={{
              display: 'block',
              padding: 'var(--base)',
              borderRadius: 'var(--style-radius-m, 8px)',
              background: 'var(--theme-elevation-0)',
              border: '1px solid var(--theme-elevation-150)',
              textDecoration: 'none',
              color: 'inherit',
            }}
          >
            <strong style={{ display: 'block' }}>{l.label} →</strong>
            <span style={{ fontSize: '0.9em', color: 'var(--theme-elevation-500)' }}>{l.hint}</span>
          </a>
        ))}
      </div>
      <p style={{ margin: 'var(--base) 0 0', fontSize: '0.9em', color: 'var(--theme-elevation-500)' }}>
        This is a demo, so experiment freely. Content resets every night, or{' '}
        <a href={`${api}/reset-demo`} style={{ color: 'inherit' }}>
          reset it now
        </a>
        .{process.env.VERCEL ? ' Uploading new images doesn\u2019t work in the online demo.' : ''}
      </p>
    </section>
  )
}
