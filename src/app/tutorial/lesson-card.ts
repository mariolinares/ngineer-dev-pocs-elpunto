import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Lesson, highlight, splitText } from './lessons';

/** La tarjeta de la derecha: paso, explicación y código resaltado. */
@Component({
  selector: 'app-lesson-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'lesson' },
  template: `
    <p class="lesson__step">{{ lesson().step }}</p>
    <p class="lesson__text">
      @for (part of parts(); track $index) {
        @if (part.code) {
          <code>{{ part.text }}</code>
        } @else {
          <span>{{ part.text }}</span>
        }
      }
    </p>
    <pre
      class="code"
    ><code>@for (t of tokens(); track $index) {<span [class]="t.kind ? 't-' + t.kind : null">{{ t.text }}</span>}</code></pre>
  `,
})
export class LessonCard {
  readonly lesson = input.required<Lesson>();
  protected readonly parts = computed(() => splitText(this.lesson().text));
  protected readonly tokens = computed(() => highlight(this.lesson().code));
}
