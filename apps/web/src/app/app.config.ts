import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideHttpClient, withFetch } from '@angular/common/http';
import {
  provideClientHydration,
  withEventReplay,
  withIncrementalHydration,
} from '@angular/platform-browser';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling } from '@angular/router';

import { routes } from './app.routes';
import { LangService } from './core/i18n/i18n';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withComponentInputBinding(),
      // Lenis etkinken başa kaydırmayı SmoothScrollService yapar; kapalıyken (reduced-motion, /panel) router.
      withInMemoryScrolling({ scrollPositionRestoration: 'top', anchorScrolling: 'enabled' }),
    ),
    // Dil servisi ilk gezinmeden önce kurulsun ki ilk rotanın dilini kaçırmasın (karar 0013).
    provideAppInitializer(() => void inject(LangService)),
    provideHttpClient(withFetch()),
    // Uzun sayfaların ekran altı bölümleri @defer (hydrate on viewport) ile görünür olunca hidrate edilir.
    provideClientHydration(withEventReplay(), withIncrementalHydration()),
  ],
};
