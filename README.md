# Massage site: CMS comparison (Payload · Directus · Tina · Elementor)

One small massage-therapist website (5 pages of lorem ipsum, from the
[original plan](./Massage%20Therapist%20Site%20—%20Astro%20+%20Storyblok%20Plan.pdf)) built four times,
so we can compare what it's like to **build** with each platform and what it's like for a **client to edit**.

Payload, Directus and Tina all render the **same React components and CSS** (`shared/`), so the only
difference between them is the CMS and its editing experience. Elementor is the WordPress baseline
we're trying to replace.

| | Payload CMS 3 | Directus 12 | TinaCMS 3 | WordPress + Elementor 4 (free) |
|---|---|---|---|---|
| Site | http://localhost:3000 | http://localhost:3101 | http://localhost:3102 | http://127.0.0.1:9400 |
| Admin | http://localhost:3000/admin | http://localhost:8055/admin | http://localhost:3102/admin | http://127.0.0.1:9400/wp-admin |
| Login | `admin@example.com` / `massage-demo-123` | `admin@example.com` / `massage-demo-123` | none (local mode) | `admin` / `password` (auto-login) |
| How the client edits | Form on the left, **live preview** on the right; updates as you type | **Visual Editor**: click any text/image on the page, edit in a popover | **Click-to-edit** on the page; form sidebar updates the page live | Drag-and-drop page builder |
| Where content lives | Its own database (SQLite here, Postgres in prod) | Its own database (SQLite here) | JSON files in the git repo | WordPress MySQL (SQLite here) |
| Publish → live site | Draft/Publish built in; publish revalidates the static page | Saves are live; a Flow calls `/api/revalidate` | Save = git commit → site rebuild | Instant |

Ports 3101/3102 avoid port 3001, which another local project uses.

## Online demo

Payload and Tina, plus a picker page, can be deployed to Vercel. Step-by-step instructions are in [DEPLOY.md](./DEPLOY.md).

## Running it

Requires **Node 26** (Directus 12 needs it). The repo has an `.nvmrc`, so run `nvm use` in the repo root.
Your global default Node is unchanged.

```bash
nvm use
npm install                      # Payload + the Directus/Tina sites + shared (npm workspace)
```

Start everything with one command (Ctrl+C stops all of them):

```bash
nvm use && npm run dev
```

Output from each app is prefixed with its name (`[payload]`, `[directus]`, `[directus-site]`,
`[tina]`, `[elementor]`). If one fails, for example because its port is busy, the others keep running.

Or start just the one(s) you want to try:

```bash
# Payload: admin + site in one Next.js app
npm run dev:payload              # → localhost:3000 (seeded already; reseed: npm run seed:payload)

# Directus: server + Next.js site (two terminals)
npm run dev:directus             # → localhost:8055
npm run dev:directus-site        # → localhost:3101 (reseed: npm run seed:directus, with the server running)

# Tina: Tina's local GraphQL server + Next.js site
npm run dev:tina                 # → localhost:3102, admin at /admin (reseed: npm run seed:tina)

# Elementor: WordPress in WordPress Playground (no PHP/MySQL/Docker needed)
npm run dev:elementor            # → 127.0.0.1:9400 (rebuild from scratch: npm run setup:elementor)
```

The databases, uploads and the WordPress install are local, gitignored and already seeded.
On a fresh clone, run `npm run setup:directus` and then `npm run seed:directus`, and
`npm run setup:elementor`, before starting those two.

## What to try in each (the client's view)

1. **Edit text:** change the homepage hero heading.
2. **Add a section:** add a "Call to action" to the About page, then move it up.
3. **Change a style option:** set a section's background to Sage or spacing to Roomy.
4. **Swap an image** in a service card.
5. **Retheme:** change the primary color and font pair in settings.
   - Payload: Site settings global
   - Directus: Settings collection
   - Tina: Site settings
   - Elementor: Site Settings → Global Colors/Fonts
6. **Publish** and check the public page.

Every section has the same guardrails in all three headless CMSs: background (light/sand/sage),
spacing (compact/normal/roomy) and image side. Clients can't change anything else about the
layout. Elementor has no such limits.

## Findings so far

**Payload**
- Free and MIT-licensed. The admin and the website are one Next.js app, so there's one thing to deploy.
- It has the strongest developer experience: the schema is TypeScript code and types are generated.
- Drafts, Publish and version history are built in, and publish calls `revalidatePath` directly.
- Live preview is side by side. You can't click on the page itself to edit.
- You host it: a Node server plus a database (Postgres or SQLite), plus file storage such as S3.

**Directus**
- The most "app-like" admin of the three, and the Visual Editor's click-to-edit is very good for clients.
- Licensing caught us out. Directus 12 refuses item-level permission rules without a license
  (`custom_permission_rules_enabled is a restricted resource`). As a result, the public API can read
  draft pages, and the site filters to published pages itself. Check the current licence terms before
  relying on it commercially.
- Saves go live immediately. Draft-then-publish needs Content Versioning.
- The schema here is built by a script (`directus/scripts/seed.mjs`). Normally you'd click it together
  in the admin and export a schema snapshot.
- You run two things: the Directus server and the website.

**Tina**
- Content is JSON in git, so there's no database to host, and every edit has history and can be
  reverted.
- The editor is the closest to Storyblok's: click on the page, a form opens, and the page updates live.
- In production, editors need TinaCloud (a paid service beyond the free tier) or a self-hosted backend
  (Auth.js plus a database). Local mode has no login.
- Publishing is a git commit followed by a rebuild (about 1–2 minutes), the same model as Storyblok's
  webhook.
- Pages render through a client component (`useTina`), so it ships more JavaScript than the
  server-rendered Payload and Directus pages.
- Rich text is stored as markdown. Tina's CLI officially supports Node 22/24, but it works on 26.

**Elementor (baseline)**
- Clients get total visual freedom, which is exactly how they break the design.
- Several features the plan needs are Pro-only: the Form widget (this build uses an HTML form posting
  to Formspree), theme builder headers and footers (so the header has no "Book now" button), and price
  lists.
- The usual WordPress overhead comes with it: hosting, plugin updates and security.
- There's no API for building layouts. The pages were generated by writing Elementor's JSON directly
  (`elementor/setup/setup.php`).

**Common to the three Next.js sites:** published pages are static HTML (●/SSG in `next build`) and
are refreshed on publish, with no full rebuild needed. They still ship Next's React runtime, so they
won't reach Astro's "near-zero JS". Measure with Lighthouse before deciding whether that matters.

## Repo layout

```
shared/                 React section components, CSS, theme (CSS variables), seed content, placeholder images
  src/components/       blocks.tsx (Hero, TextSection, ServicesGrid, Testimonials, CtaBanner, Contact, Faq), layout.tsx
  src/types.ts          CMS-neutral content model every adapter maps into
  content/seed.json     the lorem ipsum content all four seeds use
payload/                Payload CMS 3: admin + API + website (Next.js 16)
  src/blocks/           section schemas (with background/spacing style options)
  src/lib/toShared.ts   Payload → shared model
directus/               Directus 12 server (npm, SQLite); scripts/seed.mjs builds schema + content
sites/directus/         Next.js website for Directus (Visual Editor, draft mode, revalidate endpoint)
sites/tina/             Next.js website + TinaCMS (tina/config.ts schema, content/*.json)
elementor/              WordPress Playground blueprint + setup.php that builds the Elementor pages
AGENCY-PLAN-CHANGES.md  notes on turning this into a reusable agency starter
```

Adding a section type means: add it to `shared/src/types.ts` and `blocks.tsx`, then add a schema and
a mapper case for each CMS.
