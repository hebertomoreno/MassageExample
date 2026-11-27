# Agency Changes to the Astro + Storyblok Plan

Context: this project is a replacement for Elementor + WordPress. We build sites that are
hosted online, and clients edit them in an admin console (Storyblok's visual editor) where
they can change a lot, but not everything. The massage therapist site is the first example.

These changes adapt the original plan (`Massage Therapist Site — Astro + Storyblok Plan.pdf`)
from a one-off site to a repeatable agency setup.

## 1. Build a reusable starter, not a one-off site

- One generic component library: hero, text section, services/cards grid, testimonials,
  CTA banner, contact block, FAQ, gallery, etc.
- No client-specific code in components; branding comes from the global `settings` story
  (colors, fonts, logo, nav, footer).
- The massage site is the first client built from the starter.

## 2. A setup script for each new client

For each new client:

1. Clone the starter repo.
2. Run a script that uses the Storyblok Management API to create the component schemas and
   sample pages in a fresh Storyblok space.
3. Connect the hosting (Netlify / Vercel / Cloudflare) and the publish webhook.

Goal: a new client site is up in minutes, not a day.

## 3. Two deployments per client (live + preview)

A static build can't show draft content while it's being edited, so:

- **Production:** static build, public token, rebuilt by the Storyblok publish webhook.
- **Preview:** server-rendered (SSR) build, preview token, `livePreview` + Storyblok bridge
  enabled. Storyblok's visual editor points at this URL.

Same codebase, switched by environment variables. Without the preview deployment, clients
don't get live visual editing, and that's the main selling point.

## 4. Style option fields on every blok

Give clients design choices without letting them break layouts. Examples:

- Background style: light / sand / sage
- Spacing: compact / normal / roomy
- Image side: left / right
- Layout variant: e.g. centered / split

These are dropdowns in Storyblok that map to CSS classes we control.

## Small fixes to the original plan

- The helper is `storyblokEditable` (the plan spells it `storyBlokEditable`).
- Exclude the `settings` story from the catch-all `[...slug].astro` route.
- Contact form: Netlify Forms only works when hosting on Netlify; Formspree works on any host.

## Things to tell clients (differences from Elementor)

- Publishing isn't instant: changes go live after a rebuild of about a minute.
- They get the visual controls we expose, not free-form drag-and-drop.
- No plugin ecosystem: e-commerce, memberships or complex booking need a third-party service.
- Storyblok charges per space (one per client), plus seats. Check current pricing and decide
  whether to pass it on or absorb it.
