import type { ReactNode } from 'react';
import type { Background, EditMap, Img, RichText as RichTextValue, Spacing } from '../types';
import { ed } from '../theme';

export function Section({
  as: Tag = 'section',
  background = 'light',
  spacing = 'normal',
  className = '',
  edit,
  children,
}: {
  as?: 'section' | 'div';
  background?: Background;
  spacing?: Spacing;
  className?: string;
  edit?: EditMap;
  children: ReactNode;
}) {
  return (
    <Tag className={`section bg-${background} space-${spacing} ${className}`.trim()} {...ed(edit)}>
      <div className="container">{children}</div>
    </Tag>
  );
}

export function Image({
  image,
  sizes = '(min-width: 960px) 50vw, 100vw',
  priority = false,
  className,
  edit,
}: {
  image?: Img;
  sizes?: string;
  priority?: boolean;
  className?: string;
  edit?: Record<string, string>;
}) {
  if (!image?.src) return null;
  return (
    <img
      className={className}
      src={image.src}
      srcSet={image.srcSet}
      sizes={image.srcSet ? sizes : undefined}
      alt={image.alt ?? ''}
      width={image.width}
      height={image.height}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      {...edit}
    />
  );
}

export function RichText({ value, className = 'prose', edit }: { value?: RichTextValue; className?: string; edit?: Record<string, string> }) {
  if (!value) return null;
  if ('html' in value) {
    return <div className={className} {...edit} dangerouslySetInnerHTML={{ __html: value.html }} />;
  }
  return (
    <div className={className} {...edit}>
      {value.node}
    </div>
  );
}

/** Only allow http(s), mailto, tel and relative links from CMS content. */
export function safeHref(url?: string): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (/^(https?:|mailto:|tel:|\/|#)/i.test(trimmed)) return trimmed;
  return undefined;
}
