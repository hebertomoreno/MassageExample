import type {
  Block,
  ContactBlock as ContactBlockData,
  CtaBannerBlock,
  FaqBlock,
  HeroBlock,
  ServicesGridBlock,
  TestimonialsBlock,
  TextSectionBlock,
} from '../types';
import { ed } from '../theme';
import { Image, RichText, Section, safeHref } from './primitives';

export function Hero({ block }: { block: HeroBlock }) {
  const e = block.edit;
  return (
    <section className={`hero bg-${block.background ?? 'sand'}`} {...ed(e)}>
      <Image image={block.image} className="hero-image" sizes="100vw" priority edit={ed(e, 'image')} />
      <div className="hero-overlay" />
      <div className="container hero-content">
        <h1 {...ed(e, 'heading')}>{block.heading}</h1>
        {block.subheading && (
          <p className="lead" {...ed(e, 'subheading')}>
            {block.subheading}
          </p>
        )}
        {block.ctaLabel && (
          <a className="button" href={safeHref(block.ctaLink) ?? '#'} {...ed(e, 'ctaLabel')}>
            {block.ctaLabel}
          </a>
        )}
      </div>
    </section>
  );
}

export function TextSection({ block }: { block: TextSectionBlock }) {
  const e = block.edit;
  const hasImage = Boolean(block.image?.src);
  return (
    <Section background={block.background} spacing={block.spacing} edit={e}>
      <div className={`split ${hasImage ? '' : 'split--single'} ${block.imageSide === 'left' ? 'split--image-left' : ''}`}>
        <div className="split-text">
          {block.heading && <h2 {...ed(e, 'heading')}>{block.heading}</h2>}
          <RichText value={block.body} edit={ed(e, 'body')} />
        </div>
        {hasImage && (
          <div className="split-media">
            <Image image={block.image} className="rounded" edit={ed(e, 'image')} />
          </div>
        )}
      </div>
    </Section>
  );
}

export function ServicesGrid({ block }: { block: ServicesGridBlock }) {
  const e = block.edit;
  return (
    <Section background={block.background} spacing={block.spacing} edit={e}>
      <header className="section-header">
        {block.heading && <h2 {...ed(e, 'heading')}>{block.heading}</h2>}
        {block.intro && <p {...ed(e, 'intro')}>{block.intro}</p>}
      </header>
      <div className="card-grid" {...ed(e, 'items')}>
        {block.items.map((item) => (
          <article className="card" key={item.id} {...ed(item.edit)}>
            <Image image={item.image} className="card-image" sizes="(min-width: 960px) 33vw, 100vw" edit={ed(item.edit, 'image')} />
            <div className="card-body">
              <h3 {...ed(item.edit, 'name')}>{item.name}</h3>
              {item.description && <p {...ed(item.edit, 'description')}>{item.description}</p>}
              <p className="card-meta">
                {item.duration && <span {...ed(item.edit, 'duration')}>{item.duration}</span>}
                {item.price && (
                  <span className="price" {...ed(item.edit, 'price')}>
                    {item.price}
                  </span>
                )}
              </p>
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}

export function Testimonials({ block }: { block: TestimonialsBlock }) {
  const e = block.edit;
  return (
    <Section background={block.background} spacing={block.spacing} edit={e}>
      {block.heading && (
        <h2 className="section-header" {...ed(e, 'heading')}>
          {block.heading}
        </h2>
      )}
      <div className="quote-grid" {...ed(e, 'items')}>
        {block.items.map((t) => (
          <figure className="quote" key={t.id} {...ed(t.edit)}>
            <blockquote {...ed(t.edit, 'quote')}>“{t.quote}”</blockquote>
            <figcaption {...ed(t.edit, 'author')}>{t.author}</figcaption>
          </figure>
        ))}
      </div>
    </Section>
  );
}

export function CtaBanner({ block }: { block: CtaBannerBlock }) {
  const e = block.edit;
  return (
    <Section background={block.background ?? 'sage'} spacing={block.spacing} edit={e} className="cta">
      <h2 {...ed(e, 'heading')}>{block.heading}</h2>
      {block.text && <p {...ed(e, 'text')}>{block.text}</p>}
      {block.buttonLabel && (
        <a className="button button--light" href={safeHref(block.buttonLink) ?? '#'} {...ed(e, 'buttonLabel')}>
          {block.buttonLabel}
        </a>
      )}
    </Section>
  );
}

export function Contact({ block }: { block: ContactBlockData }) {
  const e = block.edit;
  return (
    <Section background={block.background} spacing={block.spacing} edit={e}>
      {block.heading && (
        <h2 className="section-header" {...ed(e, 'heading')}>
          {block.heading}
        </h2>
      )}
      <div className="contact">
        <div className="contact-details">
          {block.address && (
            <p {...ed(e, 'address')}>
              <strong>Address</strong>
              <br />
              {block.address}
            </p>
          )}
          {block.phone && (
            <p {...ed(e, 'phone')}>
              <strong>Phone</strong>
              <br />
              <a href={`tel:${block.phone.replace(/[^\d+]/g, '')}`}>{block.phone}</a>
            </p>
          )}
          {block.email && (
            <p {...ed(e, 'email')}>
              <strong>Email</strong>
              <br />
              <a href={`mailto:${block.email}`}>{block.email}</a>
            </p>
          )}
          {block.hours && (
            <div>
              <strong>Hours</strong>
              <RichText value={block.hours} className="prose hours" edit={ed(e, 'hours')} />
            </div>
          )}
          {block.bookingUrl && (
            <a className="button" href={safeHref(block.bookingUrl) ?? '#'} {...ed(e, 'bookingUrl')}>
              Book online
            </a>
          )}
        </div>
        <form className="contact-form" method="POST" action={safeHref(block.formAction) ?? '#'} {...ed(e, 'formAction')}>
          <label>
            Name
            <input name="name" autoComplete="name" required />
          </label>
          <label>
            Email
            <input name="email" type="email" autoComplete="email" required />
          </label>
          <label>
            Message
            <textarea name="message" rows={5} required />
          </label>
          <button className="button" type="submit">
            Send message
          </button>
        </form>
      </div>
      {block.mapEmbedUrl && safeHref(block.mapEmbedUrl) && (
        <iframe className="map" title="Map" src={block.mapEmbedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" {...ed(e, 'mapEmbedUrl')} />
      )}
    </Section>
  );
}

export function Faq({ block }: { block: FaqBlock }) {
  const e = block.edit;
  return (
    <Section background={block.background} spacing={block.spacing} edit={e}>
      {block.heading && (
        <h2 className="section-header" {...ed(e, 'heading')}>
          {block.heading}
        </h2>
      )}
      <div className="faq" {...ed(e, 'items')}>
        {block.items.map((item) => (
          <details key={item.id} {...ed(item.edit)}>
            <summary {...ed(item.edit, 'question')}>{item.question}</summary>
            <p {...ed(item.edit, 'answer')}>{item.answer}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}

/** Renders a page's list of blocks. Unknown block types are skipped. */
export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((block) => {
        switch (block.type) {
          case 'hero':
            return <Hero key={block.id} block={block} />;
          case 'textSection':
            return <TextSection key={block.id} block={block} />;
          case 'servicesGrid':
            return <ServicesGrid key={block.id} block={block} />;
          case 'testimonials':
            return <Testimonials key={block.id} block={block} />;
          case 'ctaBanner':
            return <CtaBanner key={block.id} block={block} />;
          case 'contact':
            return <Contact key={block.id} block={block} />;
          case 'faq':
            return <Faq key={block.id} block={block} />;
          default:
            return null;
        }
      })}
    </>
  );
}
