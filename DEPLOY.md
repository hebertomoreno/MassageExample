# Putting the demo online (Vercel)

Three Vercel projects from one GitHub repo:

| Vercel project | Root Directory | What it is |
|---|---|---|
| `massage-demo` | `picker` | The landing page with "Edit in Payload / Edit in Tina" buttons |
| `massage-payload` | `payload` | Payload admin + site, with a free Postgres database |
| `massage-tina` | `sites/tina` | Tina site; editing goes through TinaCloud (free) |

Directus and Elementor stay local-only.

Each project only rebuilds when its own folder (or `shared/`) changes; see each folder's `vercel.json`.

> Vercel's free Hobby plan is for non-commercial use. Showing clients is commercial, so plan on Pro
> if this becomes a regular sales tool.

## 1. Push the repo to GitHub

Create an empty repo on your GitHub account (private is fine), then:

```bash
git remote add origin git@github.com:<you>/massage-cms-demo.git
git push -u origin main
```

## 2. Payload

1. **Vercel → Add New → Project**, import the repo.
   - Project name: `massage-payload`
   - Root Directory: `payload` (framework is detected as Next.js)
   - Environment variables:
     - `PAYLOAD_SECRET`: any long random string (`openssl rand -hex 32`)
     - `CRON_SECRET`: another random string (lets the nightly reset job in.)
   - Deploy. **The first build fails without a database, which is expected.**
2. **Project → Storage → Create Database → Neon (Postgres), free plan → Connect.** This adds `DATABASE_URL`.
   Vercel creates the database for you, so no separate signup is needed.
3. **Seed it from your laptop.** Paste the database URL into `DATABASE_URL` in `payload/.env.vercel`.
   That file is gitignored, and its secrets are already generated. Then run:

   ```bash
   nvm use
   npm run seed:vercel -w @massage/payload
   ```

   Import the same file in **Settings → Environment Variables** so Vercel gets `PAYLOAD_SECRET`,
   `CRON_SECRET` and the rest.

   This creates the tables, the pages, and two logins:
   - `client@example.com` / `massage-demo-123`: shown on the picker
   - `admin@example.com`: uses your private password
4. **Deployments → ⋯ → Redeploy.** Then check `https://massage-payload.vercel.app/admin`.

Notes:
- Images ship as static files from `payload/public/media`, so there's no file storage. **Uploading new
  images on Vercel won't work** (read-only disk). That's fine for a UI demo; a real site would add
  Vercel Blob or S3.
- A Vercel Cron job calls `/api/reset-demo` every night at 07:00 UTC and restores the lorem ipsum.
  A logged-in user can also open `/api/reset-demo` to reset immediately.
- Schema changes need a migration: `DATABASE_URL=postgres://… npm run migrate:create -w @massage/payload`.
  Pending migrations apply automatically when the app starts.

## 3. Tina

1. Go to **https://app.tina.io**, sign in with GitHub, and **Create Project** from the repo.
   - **Path to Tina Config:** `sites/tina` (this is a monorepo)
   - **Site URL:** `https://massage-tina.vercel.app`
   - Copy the **Client ID**, and under **Tokens** copy a **Content (read-only)** token.
2. **Vercel → Add New → Project**, import the same repo.
   - Project name: `massage-tina`
   - Root Directory: `sites/tina`
   - Environment variables: `NEXT_PUBLIC_TINA_CLIENT_ID`, `TINA_TOKEN`
   - Deploy.
3. **TinaCloud → your project → Users → invite your client** by email. The free plan has a small user
   limit. Editors log in at `/admin`.

Each save in Tina is a commit to `main`. Vercel then rebuilds the Tina site (about 1 minute), and the
other projects skip the build.

## 4. The picker page

1. Put the real URLs in the `LINKS` object at the bottom of `picker/index.html`, then commit and push.
2. **Vercel → Add New → Project**, same repo:
   - Project name: `massage-demo`
   - Root Directory: `picker`
   - Framework Preset: **Other** (no build command)
3. Send your client `https://massage-demo.vercel.app`.
