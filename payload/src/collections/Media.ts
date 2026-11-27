import type { CollectionConfig } from 'payload'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const dirname = path.dirname(fileURLToPath(import.meta.url))

/** /api/media/file/x.jpg → /media/x.jpg (a static file in public/media, served by the CDN). */
const toStatic = (url?: string | null) => (url ? url.replace(/^(https?:\/\/[^/]+)?\/api\/media\/file\//, '/media/') : url)

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Image', plural: 'Images' },
  admin: { group: 'Website' },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
  ],
  upload: {
    // Files live in public/media and ship with the deployment, so the hosted demo needs no
    // file storage. (Uploads on Vercel will fail: its filesystem is read-only. Fine for a UI demo;
    // add @payloadcms/storage-vercel-blob or S3 for real sites.)
    staticDir: path.resolve(dirname, '../../public/media'),
    // Resized variants used to build responsive srcsets on the frontend.
    imageSizes: [
      { name: 'small', width: 640 },
      { name: 'medium', width: 1024 },
      { name: 'large', width: 1600 },
    ],
    adminThumbnail: 'small',
    mimeTypes: ['image/*'],
    focalPoint: true,
  },
  hooks: {
    afterRead: [
      ({ doc }) => {
        doc.url = toStatic(doc.url)
        doc.thumbnailURL = toStatic(doc.thumbnailURL)
        for (const size of Object.values(doc.sizes ?? {}) as { url?: string | null }[]) {
          if (size) size.url = toStatic(size.url)
        }
        return doc
      },
    ],
  },
}
