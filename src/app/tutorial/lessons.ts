/**
 * Las lecciones de la columna derecha.
 * En `text`, lo que va entre `comillas invertidas` se pinta como código.
 */
export interface Lesson {
  step: string;
  text: string;
  code: string;
}

export const LESSONS: Lesson[] = [
  {
    step: '00 · La idea',
    text: 'Un solo `<span>` viaja de sección en sección. Todo lo demás son pistas que le dicen adónde ir y con qué tamaño.',
    code: `<!-- el único punto real -->
<span data-traveller></span>

<!-- pistas: dónde debe estar -->
<span data-anchor="punto"></span>`,
  },
  {
    step: '01 · Un escenario fijo',
    text: 'ScrollTrigger fija la sección (`pin`) y convierte el scroll en el tiempo de una línea de tiempo (`scrub`). Los capítulos van apilados dentro con `position: absolute`.',
    code: `ScrollTrigger.create({
  trigger: stage,
  pin: true,   // la pantalla se queda quieta
  scrub: 0.8,  // el scroll mueve la animación
  animation: tl,
});`,
  },
  {
    step: '02 · Anclajes',
    text: 'Cada capítulo marca con `data-anchor` el sitio y el tamaño que quiere para el punto. El anclaje no se ve: solo ocupa espacio en el maquetado.',
    code: `<h1>Todo empieza con un punto
  <span data-anchor="punto"></span>
</h1>

/* el tamaño del anclaje = el del punto */
.anchor--period { width: 0.2em; height: 0.2em; }`,
  },
  {
    step: '03 · Medir',
    text: '`offsetLeft` y `offsetTop` ignoran los transforms: la medida no cambia mientras las secciones se mueven. Y se vuelve a medir en cada `refresh` (al cambiar el tamaño de la ventana).',
    code: `const measure = () => anchors.forEach(el => {
  let x = 0, y = 0, n = el;
  while (n !== stage) {
    x += n.offsetLeft; y += n.offsetTop;
    n = n.offsetParent;
  }
  box[el.dataset.anchor] = { x, y,
    w: el.offsetWidth, h: el.offsetHeight };
});
ScrollTrigger.addEventListener('refreshInit', measure);`,
  },
  {
    step: '04 · Viajar',
    text: 'Cada viaje es un `fromTo` entre dos anclajes. Los valores son funciones: con `invalidateOnRefresh`, GSAP los vuelve a leer si algo cambia. Los píxeles salen del propio punto.',
    code: `const at = (name) => ({
  x:      () => box[name].x,
  y:      () => box[name].y,
  width:  () => box[name].w,
  height: () => box[name].h,
});

tl.fromTo(dot, at('regla'), at('pixel'));`,
  },
  {
    step: 'Extra · La estela y los rayos X',
    text: 'En cada fotograma, cada copia de la estela persigue a la anterior un poco más despacio. Lo hace `gsap.ticker`, el mismo reloj que mueve todo lo demás.',
    code: `gsap.ticker.add(() => {
  let target = read(dot);
  trail.forEach((t, i) => {
    t.x += (target.x - t.x) * ease[i];
    t.y += (target.y - t.y) * ease[i];
    target = t;  // la siguiente sigue a esta
  });
});`,
  },
];

/** Un trozo de texto: plano o código. */
export interface TextPart {
  text: string;
  code: boolean;
}

/** Parte el texto de una lección en trozos planos y trozos de código. */
export function splitText(text: string): TextPart[] {
  return text.split('`').map((t, i) => ({ text: t, code: i % 2 === 1 }));
}

/** Un token de código con su clase de color. */
export interface Token {
  text: string;
  kind: '' | 'k' | 'a' | 's' | 'n' | 'c';
}

/**
 * Resaltado de sintaxis mínimo (sin dependencias y sin innerHTML).
 * Suficiente para los fragmentos de este tutorial.
 */
const TOKEN_RE = new RegExp(
  [
    '(\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/|<!--[\\s\\S]*?-->)', // 1 comentarios
    '(\'[^\'\\n]*\'|"[^"\\n]*")', // 2 cadenas
    '(\\b\\d+(?:\\.\\d+)?(?:em|px)?\\b)', // 3 números
    '(\\b(?:const|let|while|true|false|return)\\b|\\bScrollTrigger\\b|<\\/?[a-z0-9]+|\\/?>)', // 4 palabras clave y etiquetas
    '([a-z-]+(?==))', // 5 atributos
  ].join('|'),
  'g',
);

export function highlight(code: string): Token[] {
  const out: Token[] = [];
  let last = 0;
  for (const m of code.matchAll(TOKEN_RE)) {
    const i = m.index ?? 0;
    if (i > last) out.push({ text: code.slice(last, i), kind: '' });
    const kind: Token['kind'] = m[1] ? 'c' : m[2] ? 's' : m[3] ? 'n' : m[4] ? 'k' : 'a';
    out.push({ text: m[0], kind });
    last = i + m[0].length;
  }
  if (last < code.length) out.push({ text: code.slice(last), kind: '' });
  return out;
}
