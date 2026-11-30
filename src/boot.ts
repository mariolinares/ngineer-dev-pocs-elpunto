import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

/** Arranca Angular e hidrata el HTML prerenderizado. */
export function boot() {
  return bootstrapApplication(App, appConfig);
}
