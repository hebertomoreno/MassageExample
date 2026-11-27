import type { CollectionConfig } from 'payload'
import { revalidatePath } from 'next/cache'
import { allBlocks } from '../blocks'

const pathFor = (slug?: string | null) => (!slug || slug === 'home' ? '/' : `/${slug}`)

export const Pages: CollectionConfig = {
  slug: 'pages',
  admin: {
    group: 'Website',
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', '_status', 'updatedAt'],
  },
  access: {
    // Visitors only see published pages; logged-in editors also see drafts.
    read: ({ req: { user } }) => (user ? true : { _status: { equals: 'published' } }),
  },
  versions: {
    // Drafts give clients a "Publish" step like Storyblok; autosave feeds live preview.
    drafts: { autosave: { interval: 400 } },
    maxPerDoc: 20,
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { position: 'sidebar', description: 'URL path. Use "home" for the homepage.' },
    },
    {
      name: 'seoDescription',
      label: 'SEO description',
      type: 'textarea',
      admin: { position: 'sidebar' },
    },
    {
      name: 'layout',
      label: 'Sections',
      type: 'blocks',
      blocks: allBlocks,
    },
  ],
  hooks: {
    // On publish, regenerate the static page (Next.js on-demand revalidation),
    // the equivalent of Storyblok's "publish webhook triggers a rebuild".
    afterChange: [
      ({ doc, previousDoc, req }) => {
        if (req.context.disableRevalidate) return doc
        if (doc._status === 'published') revalidatePath(pathFor(doc.slug))
        if (previousDoc?._status === 'published' && previousDoc.slug !== doc.slug) {
          revalidatePath(pathFor(previousDoc.slug))
        }
        return doc
      },
    ],
    afterDelete: [
      ({ doc, req }) => {
        if (!req.context.disableRevalidate) revalidatePath(pathFor(doc?.slug))
        return doc
      },
    ],
  },
}
