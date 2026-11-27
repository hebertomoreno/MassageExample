import { defineConfig, type Template, type TinaField } from 'tinacms'

// Local mode (no TinaCloud) unless these are set. See README for TinaCloud / self-hosted auth.
const branch = process.env.GITHUB_BRANCH || process.env.VERCEL_GIT_COMMIT_REF || 'main'

const style: TinaField[] = [
  {
    name: 'background',
    label: 'Background',
    type: 'string',
    options: [
      { value: 'light', label: 'Light' },
      { value: 'sand', label: 'Sand' },
      { value: 'sage', label: 'Sage' },
    ],
  },
  {
    name: 'spacing',
    label: 'Spacing',
    type: 'string',
    options: [
      { value: 'compact', label: 'Compact' },
      { value: 'normal', label: 'Normal' },
      { value: 'roomy', label: 'Roomy' },
    ],
  },
]

const templates: Template[] = [
  {
    name: 'hero',
    label: 'Hero',
    ui: { defaultItem: { heading: 'New hero heading', background: 'sand' } },
    fields: [
      { name: 'heading', label: 'Heading', type: 'string' },
      { name: 'subheading', label: 'Subheading', type: 'string', ui: { component: 'textarea' } },
      { name: 'image', label: 'Background image', type: 'image' },
      { name: 'ctaLabel', label: 'Button label', type: 'string' },
      { name: 'ctaLink', label: 'Button link', type: 'string' },
      ...style,
    ],
  },
  {
    name: 'textSection',
    label: 'Text section',
    ui: { defaultItem: { heading: 'New section', imageSide: 'right', background: 'light', spacing: 'normal' } },
    fields: [
      { name: 'heading', label: 'Heading', type: 'string' },
      { name: 'body', label: 'Body', type: 'rich-text' },
      { name: 'image', label: 'Image', type: 'image' },
      {
        name: 'imageSide',
        label: 'Image side',
        type: 'string',
        options: [
          { value: 'right', label: 'Right' },
          { value: 'left', label: 'Left' },
        ],
      },
      ...style,
    ],
  },
  {
    name: 'servicesGrid',
    label: 'Services grid',
    fields: [
      { name: 'heading', label: 'Heading', type: 'string' },
      { name: 'intro', label: 'Intro', type: 'string', ui: { component: 'textarea' } },
      {
        name: 'items',
        label: 'Services',
        type: 'object',
        list: true,
        ui: { itemProps: (item) => ({ label: item?.name }) },
        fields: [
          { name: 'name', label: 'Name', type: 'string', required: true },
          { name: 'description', label: 'Description', type: 'string', ui: { component: 'textarea' } },
          { name: 'duration', label: 'Duration', type: 'string' },
          { name: 'price', label: 'Price', type: 'string' },
          { name: 'image', label: 'Image', type: 'image' },
        ],
      },
      ...style,
    ],
  },
  {
    name: 'testimonials',
    label: 'Testimonials',
    fields: [
      { name: 'heading', label: 'Heading', type: 'string' },
      {
        name: 'items',
        label: 'Testimonials',
        type: 'object',
        list: true,
        ui: { itemProps: (item) => ({ label: item?.author }) },
        fields: [
          { name: 'quote', label: 'Quote', type: 'string', required: true, ui: { component: 'textarea' } },
          { name: 'author', label: 'Author', type: 'string', required: true },
        ],
      },
      ...style,
    ],
  },
  {
    name: 'ctaBanner',
    label: 'Call to action',
    ui: { defaultItem: { heading: 'Ready to book?', background: 'sage' } },
    fields: [
      { name: 'heading', label: 'Heading', type: 'string' },
      { name: 'text', label: 'Text', type: 'string', ui: { component: 'textarea' } },
      { name: 'buttonLabel', label: 'Button label', type: 'string' },
      { name: 'buttonLink', label: 'Button link', type: 'string' },
      ...style,
    ],
  },
  {
    name: 'contact',
    label: 'Contact block',
    fields: [
      { name: 'heading', label: 'Heading', type: 'string' },
      { name: 'address', label: 'Address', type: 'string', ui: { component: 'textarea' } },
      { name: 'phone', label: 'Phone', type: 'string' },
      { name: 'email', label: 'Email', type: 'string' },
      { name: 'hours', label: 'Hours', type: 'rich-text' },
      { name: 'mapEmbedUrl', label: 'Map embed URL', type: 'string' },
      { name: 'bookingUrl', label: 'Booking URL', type: 'string' },
      { name: 'formAction', label: 'Form endpoint (Formspree)', type: 'string' },
      ...style,
    ],
  },
  {
    name: 'faq',
    label: 'FAQ',
    fields: [
      { name: 'heading', label: 'Heading', type: 'string' },
      {
        name: 'items',
        label: 'Questions',
        type: 'object',
        list: true,
        ui: { itemProps: (item) => ({ label: item?.question }) },
        fields: [
          { name: 'question', label: 'Question', type: 'string', required: true },
          { name: 'answer', label: 'Answer', type: 'string', required: true, ui: { component: 'textarea' } },
        ],
      },
      ...style,
    ],
  },
]

const link: TinaField = {
  name: 'placeholder',
  type: 'object',
  list: true,
  ui: { itemProps: (item) => ({ label: item?.label }) },
  fields: [
    { name: 'label', label: 'Label', type: 'string', required: true },
    { name: 'url', label: 'URL', type: 'string', required: true },
  ],
}

export default defineConfig({
  branch,
  clientId: process.env.NEXT_PUBLIC_TINA_CLIENT_ID || null,
  token: process.env.TINA_TOKEN || null,
  build: { outputFolder: 'admin', publicFolder: 'public' },
  media: { tina: { mediaRoot: 'uploads', publicFolder: 'public' } },
  schema: {
    collections: [
      {
        name: 'page',
        label: 'Pages',
        path: 'content/pages',
        format: 'json',
        ui: {
          // Opens the page in the visual editor when clicked in the admin.
          router: ({ document }) => (document._sys.filename === 'home' ? '/' : `/${document._sys.filename}`),
        },
        fields: [
          { name: 'title', label: 'Title', type: 'string', isTitle: true, required: true },
          { name: 'seoDescription', label: 'SEO description', type: 'string', ui: { component: 'textarea' } },
          { name: 'blocks', label: 'Sections', type: 'object', list: true, templates },
        ],
      },
      {
        name: 'settings',
        label: 'Site settings',
        path: 'content/settings',
        format: 'json',
        ui: { global: true, allowedActions: { create: false, delete: false }, router: () => '/' },
        fields: [
          { name: 'siteName', label: 'Site name', type: 'string', required: true },
          { name: 'logo', label: 'Logo', type: 'image' },
          { name: 'primaryColor', label: 'Primary color', type: 'string', ui: { component: 'color' } },
          { name: 'accentColor', label: 'Accent color', type: 'string', ui: { component: 'color' } },
          {
            name: 'fontChoice',
            label: 'Fonts',
            type: 'string',
            options: [
              { value: 'classic', label: 'Classic: Cormorant Garamond + Nunito Sans' },
              { value: 'modern', label: 'Modern: Fraunces + Inter' },
              { value: 'soft', label: 'Soft: Lora + Work Sans' },
            ],
          },
          { ...link, name: 'navLinks', label: 'Menu links' } as TinaField,
          { name: 'bookingLabel', label: 'Booking button label', type: 'string' },
          { name: 'bookingUrl', label: 'Booking URL', type: 'string' },
          { name: 'footerText', label: 'Footer text', type: 'string' },
          { ...link, name: 'socialLinks', label: 'Social links' } as TinaField,
        ],
      },
    ],
  },
})
