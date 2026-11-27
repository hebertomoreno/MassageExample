import type { ReactNode } from 'react';
import type { Page, SiteSettings } from '../types';
import { ed, themeStyle } from '../theme';
import { Blocks } from './blocks';
import { Image, safeHref } from './primitives';

export function SiteHeader({ settings, currentSlug }: { settings: SiteSettings; currentSlug?: string }) {
  const e = settings.edit;
  return (
    <header className="site-header">
      <div className="container header-inner">
        <a className="brand" href="/" {...ed(e, 'siteName')}>
          {settings.logo?.src ? <Image image={settings.logo} className="logo" priority edit={ed(e, 'logo')} /> : null}
          <span>{settings.siteName}</span>
        </a>
        <nav aria-label="Main" {...ed(e, 'navLinks')}>
          <ul className="nav">
            {settings.navLinks.map((link) => {
              const href = safeHref(link.url) ?? '#';
              const active = currentSlug !== undefined && href === (currentSlug === 'home' ? '/' : `/${currentSlug}`);
              return (
                <li key={`${link.label}-${link.url}`} {...ed(link.edit)}>
                  <a href={href} aria-current={active ? 'page' : undefined}>
                    {link.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
        {settings.bookingUrl && (
          <a className="button button--small" href={safeHref(settings.bookingUrl) ?? '#'} {...ed(e, 'bookingUrl')}>
            {settings.bookingLabel || 'Book now'}
          </a>
        )}
      </div>
    </header>
  );
}

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const e = settings.edit;
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <p {...ed(e, 'footerText')}>{settings.footerText}</p>
        {settings.socialLinks.length > 0 && (
          <ul className="social" {...ed(e, 'socialLinks')}>
            {settings.socialLinks.map((link) => (
              <li key={`${link.label}-${link.url}`} {...ed(link.edit)}>
                <a href={safeHref(link.url) ?? '#'} rel="noopener noreferrer">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </footer>
  );
}

/** Theme wrapper: sets CSS variables from settings. Put inside <body>. */
export function ThemeRoot({ settings, children }: { settings: SiteSettings; children: ReactNode }) {
  return (
    <div className="site" style={themeStyle(settings)}>
      {children}
    </div>
  );
}

/** A full page: header, the page's blocks and footer. */
export function SitePage({ page, settings }: { page: Page; settings: SiteSettings }) {
  return (
    <ThemeRoot settings={settings}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SiteHeader settings={settings} currentSlug={page.slug} />
      <main id="main">
        <Blocks blocks={page.blocks} />
      </main>
      <SiteFooter settings={settings} />
    </ThemeRoot>
  );
}
