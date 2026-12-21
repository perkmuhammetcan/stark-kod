/**
 * Tarayıcı hata takibi — Sentry (karar 0014).
 *
 * - Yalnızca tarayıcıda ve SENTRY_DSN_WEB doluysa çalışır; SSR/prerender'da hiçbir şey yapmaz.
 * - SDK ilk paket dışında tutulur: sayfa boşta kalınca dinamik import ile yüklenir. O ana kadar
 *   yakalanan hatalar kuyrukta bekler, SDK gelince gönderilir.
 * - Kişisel veri gönderilmez: dataCollection ile toplama kapalı; kullanıcı/IP/çerez/başlık alanları ve
 *   adres satırındaki sorgu dizesi (ör. ?konu=) olaydan silinir. Oturum kaydı ve performans izleme yok.
 */
import {
  EnvironmentProviders,
  ErrorHandler,
  Injectable,
  PLATFORM_ID,
  inject,
  makeEnvironmentProviders,
  provideAppInitializer,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import type { ErrorEvent as SentryEvent } from '@sentry/angular';
import { environment } from '../../../environments/environment';

type SentryModule = typeof import('./sentry-client');

const MAX_QUEUE = 10;

/** Adresten sorgu dizesini ve parçayı atar (form ön seçimleri, takip parametreleri vb.). */
function stripQuery(url: string | undefined): string | undefined {
  return url?.split(/[?#]/)[0];
}

/** Gönderilmeden önce olayı temizler (karar 0014 §3). */
export function scrubEvent<T extends SentryEvent>(event: T): T {
  delete event.user;
  if (event.request) {
    event.request.url = stripQuery(event.request.url);
    delete event.request.cookies;
    delete event.request.headers;
    delete event.request.query_string;
    delete event.request.data;
  }
  for (const crumb of event.breadcrumbs ?? []) {
    if (crumb.data?.['url']) crumb.data['url'] = stripQuery(String(crumb.data['url']));
    if (crumb.data?.['from']) crumb.data['from'] = stripQuery(String(crumb.data['from']));
    if (crumb.data?.['to']) crumb.data['to'] = stripQuery(String(crumb.data['to']));
  }
  return event;
}

@Injectable()
export class MonitoringErrorHandler implements ErrorHandler {
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private sentry: SentryModule | null = null;
  private readonly queue: unknown[] = [];

  handleError(error: unknown): void {
    console.error(error);
    if (!this.browser || !environment.sentryDsn) return;
    if (this.sentry) this.sentry.captureException(error);
    else if (this.queue.length < MAX_QUEUE) this.queue.push(error);
  }

  /** SDK'yı yükleyip başlatır, kuyruktaki hataları gönderir. */
  async load(): Promise<void> {
    const sentry = await import('./sentry-client');
    sentry.init({
      dsn: environment.sentryDsn,
      environment: environment.sentryEnvironment,
      release: environment.release || undefined,
      // Kişisel veri toplama kapalı (SDK 11: sendDefaultPii yerine dataCollection).
      dataCollection: {
        userInfo: false,
        cookies: false,
        httpHeaders: false,
        httpBodies: [],
        urlQueryParams: false,
        stackFrameVariables: false,
      },
      // Performans izleme ve oturum kaydı kapalı: yalnızca hata.
      tracesSampleRate: 0,
      beforeSend: (event) => scrubEvent(event),
      // Tarayıcı eklentilerinden gelen gürültü.
      denyUrls: [/^chrome-extension:\/\//, /^moz-extension:\/\//, /^safari-extension:\/\//],
    });
    this.sentry = sentry;
    for (const error of this.queue.splice(0)) sentry.captureException(error);
  }
}

function whenIdle(run: () => void): void {
  if ('requestIdleCallback' in window) requestIdleCallback(run, { timeout: 4000 });
  else setTimeout(run, 2000);
}

/** ErrorHandler'ı değiştirir ve DSN varsa SDK'yı boşta yükler. */
export function provideErrorMonitoring(): EnvironmentProviders {
  return makeEnvironmentProviders([
    MonitoringErrorHandler,
    { provide: ErrorHandler, useExisting: MonitoringErrorHandler },
    provideAppInitializer(() => {
      const handler = inject(MonitoringErrorHandler);
      if (!isPlatformBrowser(inject(PLATFORM_ID)) || !environment.sentryDsn) return;
      whenIdle(() => {
        handler.load().catch(() => {
          // SDK yüklenemezse (reklam engelleyici, ağ) site etkilenmez.
        });
      });
    }),
  ]);
}
