# El punto · Angular 22 + SSR

**Un tutorial interactivo que se explica a sí mismo mientras haces scroll.**

Un único elemento viaja por la página. Es el punto final de un titular, el cursor que escribe una línea de código, una regla que se mide sola y el píxel del que sale una «n». Al lado, cada paso explica cómo está hecho y enseña el código.

Es la técnica que usamos en la web de [ngineer.dev](https://ngineer.dev), montada sobre **Angular 22 con SSR y prerenderizado**, y optimizada para sacar **100 en las cuatro categorías de Lighthouse**, tanto en móvil como en escritorio.

| Lighthouse | Móvil | Escritorio |
| --- | --- | --- |
| Rendimiento | 100 | 100 |
| Accesibilidad | 100 | 100 |
| Prácticas recomendadas | 100 | 100 |
| SEO | 100 | 100 |

Medido con Lighthouse 13 sobre el build de producción servido por el propio servidor SSR. Los informes completos están en `docs/`.

## Empezar

```bash
npm install
npm start            # desarrollo en http://localhost:4200
npm run build        # build de producción (prerenderiza la página)
npm run serve:ssr    # sirve el build en http://localhost:4000
npm test             # tests unitarios (Vitest)
```

Antes de publicar, cambia tu dominio y tu repositorio en:

- `src/app/site.ts`: URL canónica, Open Graph, datos estructurados y enlaces.
- `public/robots.txt`, `public/sitemap.xml` y `public/llms.txt`.
- `angular.json`, en `security.allowedHosts`: los dominios desde los que el servidor SSR acepta peticiones.

## Cómo funciona la animación

1. **Escenario fijo.** Un contenedor alto (`.scroller`) con una pantalla `position: sticky` dentro. ScrollTrigger traduce el recorrido del scroll a tiempo de una línea de tiempo (`scrub`). Es CSS puro, así que funciona igual antes de que llegue el JavaScript.
2. **Anclajes.** Cada capítulo marca con `data-anchor="nombre"` dónde y con qué tamaño debe estar el punto.
3. **Medir.** Cada anclaje se mide respecto al escenario con `offsetLeft`/`offsetTop`, que ignoran los transforms. Se vuelve a medir en cada `refreshInit`.
4. **Viajar.** Un único elemento (`data-traveller`) va de anclaje en anclaje con `fromTo`. Los valores son funciones e `invalidateOnRefresh` está activo, así que todo se recalcula al cambiar la ventana.

Todo el código de la animación está en `src/app/tutorial/punto-animation.ts`, comentado paso a paso.

## Cómo se consigue el 100

**Rendimiento**
- **Prerenderizado (SSG).** `RenderMode.Prerender` genera el HTML en el build, y el servidor lo entrega ya hecho.
- **Arranque con la primera interacción.** `main.ts` pesa 317 bytes. Angular (`boot.ts`) se descarga, arranca e hidrata cuando la persona mueve el ratón, toca la pantalla, hace scroll o pulsa una tecla. Hasta entonces la página ya se ve completa. Los clics tempranos no se pierden gracias a `withEventReplay()`.
- **Hidratación incremental.** Los capítulos y el pie van en `@defer (hydrate never)`: son HTML estático que Angular no procesa en el navegador.
- **GSAP y Lenis bajo demanda.** Se cargan con `import()` dinámico al arrancar la animación y no forman parte del JavaScript inicial.
- **CLS = 0.** El HTML prerenderizado ya tiene la forma final (escenario sticky, capítulos apilados), así que nada salta al llegar el JS.
- **`content-visibility`.** Los capítulos ocultos no se maquetan hasta que hacen falta.
- **Fuentes autoalojadas.** Son woff2, solo del subconjunto latino y con `font-display: swap`. Las dos del titular, que es el elemento LCP, se precargan.
- **CSS crítico en línea** (lo hace Angular), **compresión** en el servidor y **caché de un año** para los archivos con hash.

**SEO**
- Título, descripción, URL canónica, `robots`, Open Graph y Twitter Card, todo escrito en el HTML estático (`src/app/seo.ts`).
- Datos estructurados JSON-LD: `TechArticle`, `SoftwareSourceCode` y `Organization`.
- `robots.txt`, `sitemap.xml` y `llms.txt` para buscadores con IA.
- `lang="es"`, un solo `h1` y jerarquía de encabezados correcta.

**Accesibilidad**
- Contraste de al menos 4,5:1 en todo el texto, incluidos los comentarios del código.
- Botones reales con nombre accesible y zonas táctiles de 24 px como mínimo.
- Con `prefers-reduced-motion` no hay animación y la página se lee como un documento normal.
- Los elementos decorativos (el punto, la estela, la mira) llevan `aria-hidden`, y el texto que se «escribe» tiene una copia accesible.

## Estructura

```
src/
  main.ts                    arranque bajo demanda (317 bytes)
  boot.ts                    bootstrapApplication
  server.ts                  Express: compresión, caché y SSR
  styles.css                 fuentes, diseño, anclajes y rayos X
  app/
    site.ts                  dominio, repositorio y textos para SEO
    seo.ts                   metas, Open Graph y JSON-LD
    app.ts                   componente raíz
    app.routes.server.ts     prerenderizado
    tutorial/
      tutorial.ts|html       la página y sus capítulos
      lesson-card.ts         tarjeta de lección con resaltado de código
      lessons.ts             textos y código de cada lección
      punto-animation.ts     la animación (GSAP + ScrollTrigger + Lenis)
public/
  fonts/                     fuentes woff2 autoalojadas
  og-image.png               imagen para redes sociales (1200×630)
  robots.txt · sitemap.xml · llms.txt
docs/                        informes de Lighthouse
```

## Licencias

El código se publica bajo licencia [MIT](LICENSE). GSAP tiene su propia [licencia estándar gratuita](https://gsap.com/standard-license) y Lenis, licencia MIT. Las fuentes Instrument Serif, Inter Tight y JetBrains Mono se distribuyen con licencia SIL Open Font License 1.1 (ver `fonts-licenses/`).

Si haces algo con él, enséñanoslo: hola@ngineer.dev
