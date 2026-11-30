/* ─────────────────────────────────────────────────────────────
   El punto · la animación
   Solo se ejecuta en el navegador (nunca en el servidor) y se carga
   bajo demanda: GSAP y Lenis no entran en el JavaScript inicial.

   La técnica, en cuatro ideas:
   1. ESCENARIO FIJO: una pantalla que ScrollTrigger fija mientras haces scroll.
   2. ANCLAJES: elementos invisibles (data-anchor="nombre") que marcan dónde
      y con qué tamaño debe estar el punto.
   3. MEDIR: se mide cada anclaje respecto al escenario y se vuelve a medir
      en cada refresco (por ejemplo, al cambiar el tamaño de la ventana).
   4. VIAJAR: un único elemento (data-traveller) va de anclaje en anclaje.
   ───────────────────────────────────────────────────────────── */

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Arranca la animación dentro de `root`. Devuelve una función para desmontarla. */
export async function startPunto(root: HTMLElement): Promise<() => void> {
  const [{ gsap }, { ScrollTrigger }, { default: Lenis }] = await Promise.all([
    import('gsap'),
    import('gsap/ScrollTrigger'),
    import('lenis'),
  ]);
  gsap.registerPlugin(ScrollTrigger);

  const html = document.documentElement;
  html.classList.add('is-animated');

  // ── Scroll suave con Lenis ───────────────────────────────────
  const lenis = new Lenis({ lerp: 0.09 });
  lenis.on('scroll', ScrollTrigger.update);
  const raf = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);

  const $ = <T extends Element = HTMLElement>(s: string) => root.querySelector(s) as T;
  const $$ = <T extends Element = HTMLElement>(s: string) =>
    Array.from(root.querySelectorAll<T & Element>(s)) as T[];

  const scroller = $('[data-scroller]');
  const stage = $('[data-stage]');
  const C = $$('[data-chapter]');
  const dot = $('[data-traveller]');
  const anchors = $$('[data-anchor]');
  const chars = $$('[data-type] > span');
  const pixels = $$('[data-pixel]');

  const ctx = gsap.context(() => {
    // ── 3. Medir ───────────────────────────────────────────────
    // offsetLeft/offsetTop ignoran los transforms: la medida no cambia
    // mientras los capítulos entran y salen con un desplazamiento.
    const box: Record<string, Box> = {};
    const offsetIn = (el: HTMLElement): Box => {
      let x = 0,
        y = 0;
      let n: HTMLElement | null = el;
      while (n && n !== stage) {
        x += n.offsetLeft;
        y += n.offsetTop;
        n = n.offsetParent as HTMLElement | null;
      }
      return { x, y, w: el.offsetWidth, h: el.offsetHeight };
    };

    // Para que los píxeles «salgan» del punto: distancia de cada píxel al punto.
    let burst: { x: number; y: number }[] = [];
    const measure = () => {
      anchors.forEach((el) => {
        box[el.dataset['anchor']!] = offsetIn(el);
      });
      const p = box['pixel'];
      burst = pixels.map((el) => {
        const b = offsetIn(el);
        return { x: p.x + p.w / 2 - (b.x + b.w / 2), y: p.y + p.h / 2 - (b.y + b.h / 2) };
      });
    };
    measure();
    ScrollTrigger.addEventListener('refreshInit', measure);

    // Destinos en forma de función: GSAP los vuelve a leer en cada refresco.
    const at = (name: string) => ({
      x: () => box[name].x,
      y: () => box[name].y,
      width: () => box[name].w,
      height: () => box[name].h,
    });

    // ── Estado inicial ─────────────────────────────────────────
    gsap.set(C.slice(1), { autoAlpha: 0 });
    gsap.set([...chars, ...pixels], { autoAlpha: 0 });

    // ── 4. La línea de tiempo ──────────────────────────────────
    const tl = gsap.timeline({ defaults: { ease: 'power3.inOut' } });
    tl.set(dot, at('punto'));

    // Cambio de capítulo: sale el anterior, entra el nuevo.
    const swap = (from: number, to: number, pos: string) => {
      tl.to(C[from], { autoAlpha: 0, y: -50, duration: 0.5, ease: 'power2.in' }, pos);
      tl.fromTo(
        C[to],
        { autoAlpha: 0, y: 50 },
        { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power2.out', immediateRender: false },
        pos + '+=0.35',
      );
    };
    // Viaje del punto entre dos anclajes.
    const travel = (a: string, b: string, pos: string, vars: gsap.TweenVars = {}) => {
      tl.fromTo(dot, at(a), { ...at(b), duration: 1, immediateRender: false, ...vars }, pos);
    };

    const steps = ['inicio']; // etiqueta de cada capítulo
    const settle = [0]; // momento en que el punto queda quieto en cada capítulo
    tl.addLabel('inicio', 0);
    const step = (name: string) => {
      tl.addLabel(name, '+=0.6');
      steps.push(name);
    };
    const settled = () => settle.push(tl.duration());

    // Paso 1 · el punto se convierte en cursor y «escribe» el código
    step('paso1');
    swap(0, 1, 'paso1');
    travel('punto', 'cursor', 'paso1');
    const each = 0.035;
    tl.to(chars, { autoAlpha: 1, duration: 0.001, stagger: each, ease: 'none' }, 'paso1+=1.15');
    travel('cursor', 'cursor-fin', 'paso1+=1.115', {
      duration: chars.length * each,
      ease: `steps(${chars.length})`, // salta letra a letra, como un cursor de verdad
    });
    settled();

    // Paso 2 · el punto visita tres anclajes de tamaños distintos
    step('paso2');
    swap(1, 2, 'paso2');
    travel('cursor-fin', 'a', 'paso2', { ease: 'expo.inOut' });
    travel('a', 'b', 'paso2+=1.3', { duration: 0.8, ease: 'back.inOut(1.7)' });
    travel('b', 'c', 'paso2+=2.3', { duration: 0.8, ease: 'back.inOut(1.7)' });
    settled();

    // Paso 3 · el punto se estira y se convierte en una regla
    step('paso3');
    swap(2, 3, 'paso3');
    travel('c', 'regla', 'paso3', { duration: 1.2, ease: 'expo.inOut' });
    settled();

    // Paso 4 · el punto se encoge y de él salen los píxeles de una «n»
    step('paso4');
    swap(3, 4, 'paso4');
    travel('regla', 'pixel', 'paso4', { ease: 'expo.inOut' });
    tl.fromTo(
      pixels,
      { x: (i: number) => burst[i].x, y: (i: number) => burst[i].y, scale: 0.2, autoAlpha: 0 },
      {
        x: 0,
        y: 0,
        scale: 1,
        autoAlpha: 1,
        duration: 0.9,
        ease: 'expo.out',
        stagger: { each: 0.035, from: 'end' },
        immediateRender: false,
      },
      'paso4+=1',
    );
    settled();

    // Paso 5 · los píxeles vuelven al punto y el punto va a la llamada a la acción
    step('paso5');
    tl.to(
      pixels,
      {
        x: (i: number) => burst[i].x,
        y: (i: number) => burst[i].y,
        scale: 0.2,
        autoAlpha: 0,
        duration: 0.5,
        ease: 'expo.in',
        stagger: { each: 0.02, from: 'start' },
      },
      'paso5',
    );
    swap(4, 5, 'paso5+=0.5');
    travel('pixel', 'cta', 'paso5+=0.5', { ease: 'expo.inOut' });
    settled();
    tl.to({}, { duration: 0.5 }); // pausa final

    // ── 1. El escenario fijo, ligado al scroll ─────────────────
    // El escenario ya es «sticky» por CSS dentro de un contenedor alto
    // (.scroller). ScrollTrigger solo traduce ese recorrido a tiempo:
    // de arriba del contenedor (0 %) a su final (100 %).
    // Alternativa clásica: pin: true sobre el escenario (ver README).
    const st = ScrollTrigger.create({
      trigger: scroller,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.8,
      animation: tl,
      invalidateOnRefresh: true,
    });

    // ── Extras: contador, parpadeo y línea de tiempo ───────────
    const count = $('[data-count]');
    const fill = $('[data-fill]');
    const ticks = $$('[data-tick]');
    const BLINK = [1, 5]; // capítulos en los que el punto parpadea cuando está quieto
    const labelAt = (i: number) => tl.labels[steps[i]];

    ticks.forEach((b, i) =>
      b.addEventListener('click', () => {
        // de tiempo de la animación a posición de scroll
        const y = st.start + (st.end - st.start) * (settle[i] / tl.duration());
        lenis.scrollTo(y, { duration: 1.6 });
      }),
    );

    tl.eventCallback('onUpdate', () => {
      const t = tl.time();
      let current = 0;
      steps.forEach((_, i) => {
        if (t >= labelAt(i) + 0.5) current = i;
      });
      count.textContent = String(current).padStart(2, '0');

      // La barra avanza tramo a tramo: cada marca está a la misma distancia.
      let seg = 0;
      while (seg < steps.length - 1 && t >= labelAt(seg + 1)) seg++;
      const a = labelAt(seg);
      const b = seg < steps.length - 1 ? labelAt(seg + 1) : tl.duration();
      const frac = Math.min(1, Math.max(0, (t - a) / Math.max(0.001, b - a)));
      fill.style.transform = `scaleX(${Math.min(1, (seg + frac) / (steps.length - 1))})`;
      ticks.forEach((tick, i) => tick.classList.toggle('is-done', i <= current));

      const next = current + 1 < steps.length ? labelAt(current + 1) : Infinity;
      const still = t >= settle[current] && t < next;
      dot.classList.toggle('blink', still && BLINK.includes(current));
    });
  }, root);

  // ── Extras: estela, lectura en vivo y mira de rayos X (en cada fotograma) ──
  const trail = $$('[data-trail]').map((el, i) => ({
    el,
    x: 0,
    y: 0,
    w: 0,
    h: 0,
    ease: [0.34, 0.26, 0.2, 0.15][i],
  }));
  trail.forEach((t, i) => {
    t.el.style.opacity = String([0.45, 0.28, 0.16, 0.08][i]);
  });

  const xv = $('[data-xh="v"]');
  const xh = $('[data-xh="h"]');
  const readout = $('[data-readout]');
  const live = $$('[data-live]');
  let first = true;

  const frame = () => {
    const d = {
      x: Number(gsap.getProperty(dot, 'x')),
      y: Number(gsap.getProperty(dot, 'y')),
      w: dot.offsetWidth,
      h: dot.offsetHeight,
    };

    // Estela: cada copia persigue a la anterior un poco más despacio.
    let target: Box = d;
    trail.forEach((t) => {
      if (first) Object.assign(t, target);
      t.x += (target.x - t.x) * t.ease;
      t.y += (target.y - t.y) * t.ease;
      t.w += (target.w - t.w) * t.ease;
      t.h += (target.h - t.h) * t.ease;
      t.el.style.transform = `translate(${t.x}px, ${t.y}px)`;
      t.el.style.width = t.w + 'px';
      t.el.style.height = t.h + 'px';
      target = t;
    });
    first = false;

    // Lectura en vivo
    const r: Record<string, number> = {
      x: Math.round(d.x),
      y: Math.round(d.y),
      w: Math.round(d.w),
      h: Math.round(d.h),
    };
    readout.textContent = `x ${r['x']} · y ${r['y']} · w ${r['w']} · h ${r['h']}`;
    live.forEach((el) => {
      el.textContent = String(r[el.dataset['live']!]);
    });

    // Mira de los rayos X: cruza el centro del punto
    xv.style.transform = `translateX(${d.x + d.w / 2}px)`;
    xh.style.transform = `translateY(${d.y + d.h / 2}px)`;
  };
  gsap.ticker.add(frame);

  // Las fuentes cambian las medidas: volvemos a medir cuando cargan.
  document.fonts?.ready.then(() => ScrollTrigger.refresh());

  // Desmontar todo (al destruir el componente)
  return () => {
    gsap.ticker.remove(frame);
    gsap.ticker.remove(raf);
    ctx.revert();
    lenis.destroy();
    html.classList.remove('is-animated');
  };
}
