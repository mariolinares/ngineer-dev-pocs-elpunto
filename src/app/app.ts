import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Tutorial } from './tutorial/tutorial';

/**
 * Una sola página: no hace falta el router (y así el JavaScript inicial
 * es más pequeño y arranca antes).
 */
@Component({
  selector: 'app-root',
  imports: [Tutorial],
  template: '<app-tutorial />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {}
