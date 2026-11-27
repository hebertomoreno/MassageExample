import type { GlobalConfig } from 'payload'
import { revalidatePath } from 'next/cache'

const linkFields = [
  {
    type: 'row' as const,
    fields: [
      { name: 'label', type: 'text' as const, required: true, admin: { width: '50%' } },
      { name: 'url', type: 'text' as const, required: true, admin: { width: '50%' } },
    ],
  },
]

export const Settings: GlobalConfig = {
  slug: 'settings',
  label: 'Site settings',
  admin: { group: 'Website' },
  access: { read: () => true },
  versions: { drafts: { autosave: { interval: 400 } } },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Brand',
          fields: [
            { name: 'siteName', type: 'text', required: true },
            { name: 'logo', type: 'upload', relationTo: 'media' },
            {
              type: 'row',
              fields: [
                {
                  name: 'primaryColor',
                  type: 'text',
                  required: true,
                  defaultValue: '#5f7a61',
                  admin: { width: '33%', description: 'Hex color, e.g. #5f7a61' },
                  validate: (v: unknown) => (typeof v === 'string' && /^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(v)) || 'Use a hex color like #5f7a61',
                },
                {
                  name: 'accentColor',
                  type: 'text',
                  required: true,
                  defaultValue: '#c9a27e',
                  admin: { width: '33%', description: 'Hex color, e.g. #c9a27e' },
                  validate: (v: unknown) => (typeof v === 'string' && /^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(v)) || 'Use a hex color like #c9a27e',
                },
                {
                  name: 'fontChoice',
                  label: 'Fonts',
                  type: 'select',
                  required: true,
                  defaultValue: 'classic',
                  options: [
                    { label: 'Classic: Cormorant Garamond + Nunito Sans', value: 'classic' },
                    { label: 'Modern: Fraunces + Inter', value: 'modern' },
                    { label: 'Soft: Lora + Work Sans', value: 'soft' },
                  ],
                  admin: { width: '34%' },
                },
              ],
            },
          ],
        },
        {
          label: 'Navigation',
          fields: [
            { name: 'navLinks', label: 'Menu links', type: 'array', fields: linkFields },
            {
              type: 'row',
              fields: [
                { name: 'bookingLabel', type: 'text', defaultValue: 'Book now', admin: { width: '50%' } },
                { name: 'bookingUrl', type: 'text', admin: { width: '50%' } },
              ],
            },
          ],
        },
        {
          label: 'Footer',
          fields: [
            { name: 'footerText', type: 'text' },
            { name: 'socialLinks', type: 'array', fields: linkFields },
          ],
        },
      ],
    },
  ],
  hooks: {
    afterChange: [
      ({ doc, req }) => {
        if (!req.context.disableRevalidate && doc._status === 'published') revalidatePath('/', 'layout')
        return doc
      },
    ],
  },
}
