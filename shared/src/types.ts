/**
 * CMS-neutral content model. Each CMS adapter (Payload, Directus, Tina) maps its
 * own data into these shapes, so every site renders through the same components.
 */
import type { ReactNode } from 'react';

/** Attributes a CMS uses to make an element click-to-edit (data-tina-field, data-directus, ...). */
export type Attrs = Record<string, string | undefined>;
/** Edit attributes per field name. The key "" is the block's root element. */
export type EditMap = Record<string, Attrs>;

export type Background = 'light' | 'sand' | 'sage';
export type Spacing = 'compact' | 'normal' | 'roomy';
export type FontChoice = 'classic' | 'modern' | 'soft';

export interface Img {
  src: string;
  alt: string;
  /** Responsive srcset built by the adapter from the CMS's image service. */
  srcSet?: string;
  width?: number;
  height?: number;
}

/** Rich text: an HTML string (Payload, Directus) or a rendered node (Tina's TinaMarkdown). */
export type RichText = { html: string } | { node: ReactNode };

export interface Link {
  label: string;
  url: string;
  edit?: EditMap;
}

interface BlockBase {
  id: string;
  background?: Background;
  spacing?: Spacing;
  edit?: EditMap;
}

export interface HeroBlock extends BlockBase {
  type: 'hero';
  heading: string;
  subheading?: string;
  image?: Img;
  ctaLabel?: string;
  ctaLink?: string;
}

export interface TextSectionBlock extends BlockBase {
  type: 'textSection';
  heading?: string;
  body?: RichText;
  image?: Img;
  imageSide?: 'left' | 'right';
}

export interface ServiceCard {
  id: string;
  name: string;
  description?: string;
  duration?: string;
  price?: string;
  image?: Img;
  edit?: EditMap;
}

export interface ServicesGridBlock extends BlockBase {
  type: 'servicesGrid';
  heading?: string;
  intro?: string;
  items: ServiceCard[];
}

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  edit?: EditMap;
}

export interface TestimonialsBlock extends BlockBase {
  type: 'testimonials';
  heading?: string;
  items: Testimonial[];
}

export interface CtaBannerBlock extends BlockBase {
  type: 'ctaBanner';
  heading: string;
  text?: string;
  buttonLabel?: string;
  buttonLink?: string;
}

export interface ContactBlock extends BlockBase {
  type: 'contact';
  heading?: string;
  address?: string;
  phone?: string;
  email?: string;
  hours?: RichText;
  mapEmbedUrl?: string;
  bookingUrl?: string;
  /** Formspree (or Netlify Forms) endpoint. */
  formAction?: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  edit?: EditMap;
}

export interface FaqBlock extends BlockBase {
  type: 'faq';
  heading?: string;
  items: FaqItem[];
}

export type Block =
  | HeroBlock
  | TextSectionBlock
  | ServicesGridBlock
  | TestimonialsBlock
  | CtaBannerBlock
  | ContactBlock
  | FaqBlock;

export interface Page {
  title: string;
  slug: string;
  seoDescription?: string;
  blocks: Block[];
}

export interface SiteSettings {
  siteName: string;
  logo?: Img;
  primaryColor: string;
  accentColor: string;
  fontChoice: FontChoice;
  navLinks: Link[];
  bookingUrl?: string;
  bookingLabel?: string;
  footerText?: string;
  socialLinks: Link[];
  edit?: EditMap;
}
