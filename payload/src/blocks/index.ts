import type { Block, Field } from 'payload'

/** Style options every block gets: what the client can change visually without breaking the design. */
const styleFields: Field = {
  type: 'row',
  fields: [
    {
      name: 'background',
      type: 'select',
      defaultValue: 'light',
      options: [
        { label: 'Light', value: 'light' },
        { label: 'Sand', value: 'sand' },
        { label: 'Sage', value: 'sage' },
      ],
      admin: { width: '50%' },
    },
    {
      name: 'spacing',
      type: 'select',
      defaultValue: 'normal',
      options: [
        { label: 'Compact', value: 'compact' },
        { label: 'Normal', value: 'normal' },
        { label: 'Roomy', value: 'roomy' },
      ],
      admin: { width: '50%' },
    },
  ],
}

export const Hero: Block = {
  slug: 'hero',
  interfaceName: 'HeroBlock',
  fields: [
    { name: 'heading', type: 'text', required: true },
    { name: 'subheading', type: 'textarea' },
    { name: 'image', type: 'upload', relationTo: 'media' },
    {
      type: 'row',
      fields: [
        { name: 'ctaLabel', label: 'Button label', type: 'text', admin: { width: '50%' } },
        { name: 'ctaLink', label: 'Button link', type: 'text', admin: { width: '50%' } },
      ],
    },
    styleFields,
  ],
}

export const TextSection: Block = {
  slug: 'textSection',
  interfaceName: 'TextSectionBlock',
  labels: { singular: 'Text section', plural: 'Text sections' },
  fields: [
    { name: 'heading', type: 'text' },
    { name: 'body', type: 'richText' },
    {
      type: 'row',
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media', admin: { width: '50%' } },
        {
          name: 'imageSide',
          type: 'select',
          defaultValue: 'right',
          options: [
            { label: 'Right', value: 'right' },
            { label: 'Left', value: 'left' },
          ],
          admin: { width: '50%' },
        },
      ],
    },
    styleFields,
  ],
}

export const ServicesGrid: Block = {
  slug: 'servicesGrid',
  interfaceName: 'ServicesGridBlock',
  labels: { singular: 'Services grid', plural: 'Services grids' },
  fields: [
    { name: 'heading', type: 'text' },
    { name: 'intro', type: 'textarea' },
    {
      name: 'items',
      label: 'Services',
      type: 'array',
      admin: { initCollapsed: true },
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'description', type: 'textarea' },
        {
          type: 'row',
          fields: [
            { name: 'duration', type: 'text', admin: { width: '50%' } },
            { name: 'price', type: 'text', admin: { width: '50%' } },
          ],
        },
        { name: 'image', type: 'upload', relationTo: 'media' },
      ],
    },
    styleFields,
  ],
}

export const Testimonials: Block = {
  slug: 'testimonials',
  interfaceName: 'TestimonialsBlock',
  fields: [
    { name: 'heading', type: 'text' },
    {
      name: 'items',
      label: 'Testimonials',
      type: 'array',
      fields: [
        { name: 'quote', type: 'textarea', required: true },
        { name: 'author', type: 'text', required: true },
      ],
    },
    styleFields,
  ],
}

export const CtaBanner: Block = {
  slug: 'ctaBanner',
  interfaceName: 'CtaBannerBlock',
  labels: { singular: 'Call to action', plural: 'Calls to action' },
  fields: [
    { name: 'heading', type: 'text', required: true },
    { name: 'text', type: 'textarea' },
    {
      type: 'row',
      fields: [
        { name: 'buttonLabel', type: 'text', admin: { width: '50%' } },
        { name: 'buttonLink', type: 'text', admin: { width: '50%' } },
      ],
    },
    styleFields,
  ],
}

export const Contact: Block = {
  slug: 'contact',
  interfaceName: 'ContactBlock',
  labels: { singular: 'Contact block', plural: 'Contact blocks' },
  fields: [
    { name: 'heading', type: 'text' },
    { name: 'address', type: 'textarea' },
    {
      type: 'row',
      fields: [
        { name: 'phone', type: 'text', admin: { width: '50%' } },
        { name: 'email', type: 'email', admin: { width: '50%' } },
      ],
    },
    { name: 'hours', type: 'richText' },
    { name: 'mapEmbedUrl', label: 'Map embed URL', type: 'text' },
    { name: 'bookingUrl', label: 'Booking URL', type: 'text' },
    {
      name: 'formAction',
      label: 'Form endpoint (Formspree)',
      type: 'text',
      admin: { description: 'e.g. https://formspree.io/f/your-form-id' },
    },
    styleFields,
  ],
}

export const Faq: Block = {
  slug: 'faq',
  interfaceName: 'FaqBlock',
  labels: { singular: 'FAQ', plural: 'FAQs' },
  fields: [
    { name: 'heading', type: 'text' },
    {
      name: 'items',
      label: 'Questions',
      type: 'array',
      fields: [
        { name: 'question', type: 'text', required: true },
        { name: 'answer', type: 'textarea', required: true },
      ],
    },
    styleFields,
  ],
}

export const allBlocks: Block[] = [Hero, TextSection, ServicesGrid, Testimonials, CtaBanner, Contact, Faq]
