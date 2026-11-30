/**
 * Arranque bajo demanda.
 *
 * La página llega prerenderizada: el HTML ya está completo y se ve tal cual
 * (el punto está quieto en su anclaje). Angular solo hace falta cuando la
 * persona empieza a interactuar, así que lo arrancamos (e hidratamos) con la
 * primera interacción: mover el ratón, tocar, hacer scroll o pulsar una tecla.
 *
 * Angular se importa de forma dinámica: este archivo pesa unos pocos bytes y
 * el resto (Angular, la app) se descarga y ejecuta solo al arrancar.
 *
 * Resultado: la carga inicial no ejecuta JavaScript pesado (TBT ≈ 0) y los
 * clics que lleguen antes de tiempo no se pierden, porque la reproducción de
 * eventos de Angular (withEventReplay) los guarda y los repite al hidratar.
 */
const EVENTS = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'scroll', 'keydown'] as const;

let booted = false;
const boot = () => {
  if (booted) return;
  booted = true;
  EVENTS.forEach((e) => window.removeEventListener(e, boot));
  import('./boot').then(({ boot }) => boot()).catch((err) => console.error(err));
};

if (window.scrollY > 0)
  boot(); // la página ya venía con scroll (p. ej. al volver atrás)
else EVENTS.forEach((e) => window.addEventListener(e, boot, { once: true, passive: true }));
