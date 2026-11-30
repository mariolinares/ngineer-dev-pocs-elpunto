import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import {
  provideClientHydration,
  withEventReplay,
  withIncrementalHydration,
} from '@angular/platform-browser';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Hidratación incremental: los bloques @defer (hydrate never) se quedan
    // como HTML estático y Angular no los procesa en el navegador.
    provideClientHydration(withEventReplay(), withIncrementalHydration()),
  ],
};
