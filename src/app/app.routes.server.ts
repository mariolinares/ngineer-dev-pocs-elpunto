import { RenderMode, ServerRoute } from '@angular/ssr';

/**
 * La página se prerenderiza en el build (SSG): el servidor entrega HTML
 * ya hecho, sin esperar a renderizar en cada visita. Es lo más rápido
 * para el usuario y lo mejor para los buscadores.
 */
export const serverRoutes: ServerRoute[] = [
  { path: '**', renderMode: RenderMode.Prerender },
];
