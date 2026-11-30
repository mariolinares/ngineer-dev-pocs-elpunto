import { DOCUMENT, Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { SITE } from './site';

/**
 * Metadatos para buscadores y redes sociales.
 * Se ejecuta durante el prerenderizado: todo queda escrito en el HTML estático,
 * así que Google y LinkedIn lo leen sin ejecutar JavaScript.
 */
@Injectable({ providedIn: 'root' })
export class Seo {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly doc = inject(DOCUMENT);

  apply(): void {
    const url = SITE.url + '/';
    const image = SITE.url + SITE.image;

    this.title.setTitle(SITE.title);
    this.meta.addTags([
      { name: 'description', content: SITE.description },
      { name: 'author', content: SITE.author },
      { name: 'robots', content: 'index, follow, max-image-preview:large' },
      { name: 'theme-color', content: '#0C0C0E' },

      // Open Graph (LinkedIn, Facebook, WhatsApp…)
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: SITE.author },
      { property: 'og:locale', content: SITE.locale },
      { property: 'og:url', content: url },
      { property: 'og:title', content: SITE.title },
      { property: 'og:description', content: SITE.description },
      { property: 'og:image', content: image },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { property: 'og:image:alt', content: SITE.imageAlt },

      // X / Twitter
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: SITE.title },
      { name: 'twitter:description', content: SITE.description },
      { name: 'twitter:image', content: image },
      { name: 'twitter:image:alt', content: SITE.imageAlt },
    ]);

    this.link('canonical', url);
    this.jsonLd({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'TechArticle',
          '@id': url + '#articulo',
          headline: SITE.title,
          description: SITE.description,
          inLanguage: 'es',
          url,
          image,
          datePublished: SITE.published,
          proficiencyLevel: 'Intermediate',
          author: { '@id': 'https://ngineer.dev/#organizacion' },
          publisher: { '@id': 'https://ngineer.dev/#organizacion' },
          about: ['GSAP', 'ScrollTrigger', 'Angular', 'Animación web'],
        },
        {
          '@type': 'SoftwareSourceCode',
          name: SITE.name,
          description: SITE.description,
          codeRepository: SITE.repoUrl,
          programmingLanguage: ['TypeScript', 'HTML', 'CSS'],
          runtimePlatform: 'Angular',
          license: 'https://opensource.org/licenses/MIT',
          author: { '@id': 'https://ngineer.dev/#organizacion' },
        },
        {
          '@type': 'Organization',
          '@id': 'https://ngineer.dev/#organizacion',
          name: 'ngineer.dev',
          url: 'https://ngineer.dev',
          email: 'hola@ngineer.dev',
        },
      ],
    });
  }

  private link(rel: string, href: string): void {
    let el = this.doc.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
    if (!el) {
      el = this.doc.createElement('link');
      el.rel = rel;
      this.doc.head.appendChild(el);
    }
    el.href = href;
  }

  private jsonLd(data: object): void {
    if (this.doc.head.querySelector('script[type="application/ld+json"]')) return;
    const script = this.doc.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(data);
    this.doc.head.appendChild(script);
  }
}
