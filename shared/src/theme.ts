import type { CSSProperties } from 'react';
import type { EditMap, FontChoice, SiteSettings } from './types';

/** Preset heading/body font pairs the client can choose from in the CMS. */
export const FONT_PAIRS: Record<FontChoice, { label: string; heading: string; body: string }> = {
  classic: {
    label: 'Classic: Cormorant Garamond + Nunito Sans',
    heading: "'Cormorant Garamond Variable', Georgia, serif",
    body: "'Nunito Sans Variable', system-ui, sans-serif",
  },
  modern: {
    label: 'Modern: Fraunces + Inter',
    heading: "'Fraunces Variable', Georgia, serif",
    body: "'Inter Variable', system-ui, sans-serif",
  },
  soft: {
    label: 'Soft: Lora + Work Sans',
    heading: "'Lora Variable', Georgia, serif",
    body: "'Work Sans Variable', system-ui, sans-serif",
  },
};

const HEX = /^#[0-9a-f]{3}([0-9a-f]{3})?$/i;

/** CSS custom properties injected on <body>, so the client can retheme from settings. */
export function themeStyle(settings: Pick<SiteSettings, 'primaryColor' | 'accentColor' | 'fontChoice'>): CSSProperties {
  const fonts = FONT_PAIRS[settings.fontChoice] ?? FONT_PAIRS.classic;
  return {
    '--color-primary': HEX.test(settings.primaryColor) ? settings.primaryColor : '#5f7a61',
    '--color-accent': HEX.test(settings.accentColor) ? settings.accentColor : '#c9a27e',
    '--font-heading': fonts.heading,
    '--font-body': fonts.body,
  } as CSSProperties;
}

/** Edit attributes for one field, or {} when the CMS isn't in edit mode. */
export function ed(edit: EditMap | undefined, field = ''): Record<string, string> {
  const attrs = edit?.[field];
  if (!attrs) return {};
  return Object.fromEntries(Object.entries(attrs).filter((e): e is [string, string] => e[1] != null));
}
