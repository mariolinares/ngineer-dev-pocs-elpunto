import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  signal,
} from '@angular/core';
import { LessonCard } from './lesson-card';
import { LESSONS } from './lessons';
import { SITE } from '../site';
import { Seo } from '../seo';

/** La «n» de píxeles del paso 4. 1 = píxel encendido, 2 = el punto (anclaje). */
const N_PATTERN = '111100' + '100010' + '100010' + '100010' + '100012';

@Component({
  selector: 'app-tutorial',
  imports: [LessonCard],
  templateUrl: './tutorial.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(window:keydown)': 'onKey($event)' },
})
export class Tutorial {
  protected readonly lessons = LESSONS;
  protected readonly repoUrl = SITE.repoUrl;
  protected readonly typed = 'ScrollTrigger.create({ pin: true, scrub: 1 })';
  protected readonly typedChars = this.typed.split('');
  protected readonly pixels = N_PATTERN.split('').map(Number);
  protected readonly stepNames = [
    'el inicio',
    'el paso 1',
    'el paso 2',
    'el paso 3',
    'el paso 4',
    'el paso 5',
  ];
  protected readonly xray = signal(false);

  constructor() {
    inject(Seo).apply();

    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);

    // Solo en el navegador. Angular arranca con la primera interacción
    // (ver main.ts), así que aquí ya podemos cargar GSAP y empezar.
    afterNextRender(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      let stop: (() => void) | undefined;
      let destroyed = false;
      destroyRef.onDestroy(() => {
        destroyed = true;
        stop?.();
      });
      import('./punto-animation')
        .then(({ startPunto }) => startPunto(host))
        .then((cleanup) => {
          if (destroyed) cleanup();
          else stop = cleanup;
        });
    });
  }

  protected toggleXray(): void {
    this.xray.update((on) => !on);
  }

  protected onKey(e: KeyboardEvent): void {
    if ((e.key === 'x' || e.key === 'X') && !e.metaKey && !e.ctrlKey && !e.altKey)
      this.toggleXray();
  }
}
