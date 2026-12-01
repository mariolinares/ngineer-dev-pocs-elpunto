/**
 * Datos del sitio. Cambia SITE_URL y REPO_URL por los tuyos antes de publicar:
 * se usan en la URL canónica, Open Graph, los datos estructurados y los enlaces.
 * (Recuerda cambiarlos también en public/robots.txt y public/sitemap.xml).
 */
export const SITE = {
  url: 'https://ngineer-dev-pocs-elpunto.mariolinaresparra720.workers.dev',
  repoUrl: 'https://github.com/mariolinares/ngineer-dev-pocs-elpunto',
  name: 'El punto',
  title: 'El punto · Tutorial de animación con scroll en GSAP y Angular',
  description:
    'Tutorial interactivo y open source de ngineer.dev: cómo hacer que un único elemento viaje entre secciones con el scroll usando GSAP, ScrollTrigger y Angular.',
  image: '/og-image.png',
  imageAlt: 'El punto: un tutorial interactivo de ngineer.dev',
  author: 'ngineer.dev',
  locale: 'es_ES',
  published: '2026-11-19',
} as const;
