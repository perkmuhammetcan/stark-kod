import { DOCUMENT } from '@angular/common';
import { DestroyRef, Injectable, inject } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

/** /api/collect'e giden olay (spec §12.1). Zaman damgası yok: sunucu kendi saatini kullanır. */
export type AnalyticsEvent =
  | {
      type: 'session_start';
      path: string;
      referrer?: string;
      utm?: { source?: string; medium?: string; campaign?: string };
      language?: string;
    }
  | { type: 'pageview'; path: string; title?: string }
  | { type: 'click'; path: string; targetId?: string; text?: string; href?: string }
  | { type: 'heartbeat'; path: string }
  | { type: 'session_end'; path: string };

export const ANALYTICS = {
  endpoint: '/api/collect',
  sessionKey: 'sk_sid',
  lastSeenKey: 'sk_seen',
  flushMs: 5_000,
  maxQueue: 10,
  maxBatch: 25,
  heartbeatMs: 15_000,
  sessionTimeoutMs: 30 * 60_000,
  maxText: 80,
} as const;

/** /panel rotaları izlenmez (spec §10.1). */
export function isTracked(path: string): boolean {
  return !/^\/panel(?:\/|$)/i.test(path);
}

/**
 * Çerezsiz ziyaret istatistikleri (spec §4.4, §10.1). Yalnızca tarayıcıda, `init()` ile başlar.
 * Oturum kimliği sessionStorage'dadır (sekme kapanınca silinir); çerez ve localStorage kullanılmaz.
 * Form alanı değeri asla okunmaz. Ağ hatası, engellenmiş istek veya beklenmeyen her hata sessizce yutulur.
 */
@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);

  private queue: AnalyticsEvent[] = [];
  private sessionId: string | null = null;
  private started = false;
  private ended = false;
  private hiddenAt: number | null = null;
  private flushTimer: ReturnType<typeof setInterval> | undefined;
  private heartbeatTimer: ReturnType<typeof setInterval> | undefined;

  init(): void {
    const win = this.document.defaultView;
    if (this.started || !win) return;
    this.started = true;
    try {
      this.restoreSession();
      // İlk gezinme init'ten önce bitmiş olabilir (init afterNextRender'da çalışır).
      if (this.router.navigated) setTimeout(() => this.pageview(this.router.url));
      const sub = this.router.events
        .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
        // Başlık SeoService tarafından aynı NavigationEnd'de yazılır; bir tur sonra okunur.
        .subscribe((e) => setTimeout(() => this.pageview(e.urlAfterRedirects)));

      const onClick = (e: MouseEvent) => this.safely(() => this.onClick(e));
      const onVisibility = () => this.safely(() => this.onVisibilityChange());
      const onPageHide = () => this.safely(() => this.end());
      this.document.addEventListener('click', onClick, { capture: true, passive: true });
      this.document.addEventListener('visibilitychange', onVisibility);
      win.addEventListener('pagehide', onPageHide);

      this.flushTimer = setInterval(() => this.flush(), ANALYTICS.flushMs);
      this.heartbeatTimer = setInterval(() => this.heartbeat(), ANALYTICS.heartbeatMs);

      this.destroyRef.onDestroy(() => {
        sub.unsubscribe();
        this.document.removeEventListener('click', onClick, { capture: true });
        this.document.removeEventListener('visibilitychange', onVisibility);
        win.removeEventListener('pagehide', onPageHide);
        clearInterval(this.flushTimer);
        clearInterval(this.heartbeatTimer);
      });
    } catch {
      /* analitik siteyi asla bozmaz */
    }
  }

  // --- Oturum -------------------------------------------------------------------------------

  /** Aynı sekmede kayıtlı oturum 30 dk'dan eskiyse yenisi açılır. */
  private restoreSession(): void {
    const storage = this.storage();
    const sid = storage?.getItem(ANALYTICS.sessionKey) ?? null;
    const seen = Number(storage?.getItem(ANALYTICS.lastSeenKey) ?? 0);
    this.sessionId = sid && Date.now() - seen < ANALYTICS.sessionTimeoutMs ? sid : null;
  }

  /** İlk izlenen sayfada oturumu başlatır (session_start ilk olay olur). */
  private ensureSession(path: string): void {
    if (this.sessionId) return;
    this.sessionId = uuid();
    this.storage()?.setItem(ANALYTICS.sessionKey, this.sessionId);
    const loc = this.document.location;
    const params = new URLSearchParams(loc.search);
    const utm = {
      source: params.get('utm_source') ?? undefined,
      medium: params.get('utm_medium') ?? undefined,
      campaign: params.get('utm_campaign') ?? undefined,
    };
    this.queue.push({
      type: 'session_start',
      path,
      referrer: this.document.referrer || undefined,
      utm: utm.source || utm.medium || utm.campaign ? utm : undefined,
      language: this.document.defaultView?.navigator.language,
    });
  }

  private onVisibilityChange(): void {
    if (this.document.visibilityState === 'hidden') {
      this.hiddenAt = Date.now();
      this.end();
      return;
    }
    // Geri dönüş: 30 dk'dan uzun gizli kaldıysa sunucu oturumu zaman aşımıyla kapatmıştır → yeni oturum.
    if (this.hiddenAt !== null && Date.now() - this.hiddenAt >= ANALYTICS.sessionTimeoutMs) {
      this.sessionId = null;
      this.pageview(this.currentPath());
    } else {
      this.heartbeat();
    }
    this.hiddenAt = null;
    this.ended = false;
  }

  /** pagehide / gizlenme: kuyruk + session_end tek sendBeacon ile gider. */
  private end(): void {
    if (this.ended || !this.sessionId) return;
    const path = this.currentPath();
    if (isTracked(path)) this.queue.push({ type: 'session_end', path });
    this.ended = true;
    this.flush(true);
  }

  // --- Olaylar ------------------------------------------------------------------------------

  private pageview(url: string): void {
    this.safely(() => {
      const path = pathOf(url);
      if (!isTracked(path)) return;
      this.ensureSession(path);
      this.ended = false;
      this.enqueue({ type: 'pageview', path, title: this.document.title || undefined });
    });
  }

  private heartbeat(): void {
    this.safely(() => {
      const path = this.currentPath();
      if (!this.sessionId || this.document.visibilityState !== 'visible' || !isTracked(path))
        return;
      this.enqueue({ type: 'heartbeat', path });
      this.flush();
    });
  }

  /** data-track taşıyan öğeler ile tüm a/button öğeleri; metin 80 karakter, form değeri asla. */
  private onClick(event: MouseEvent): void {
    const origin = event.target as Element | null;
    const el = origin?.closest?.('[data-track], a, button');
    const path = this.currentPath();
    if (!el || !this.sessionId || !isTracked(path)) return;

    const href = el instanceof HTMLAnchorElement ? el.getAttribute('href') || undefined : undefined;
    const label = el.getAttribute('aria-label') || el.textContent || '';
    this.enqueue({
      type: 'click',
      path,
      targetId: el.getAttribute('data-track') || undefined,
      text: clip(label, ANALYTICS.maxText),
      href: href?.slice(0, 500),
    });
  }

  private enqueue(event: AnalyticsEvent): void {
    this.queue.push(event);
    this.touch();
    if (this.queue.length >= ANALYTICS.maxQueue) this.flush();
  }

  // --- Gönderim -----------------------------------------------------------------------------

  private flush(useBeacon = false): void {
    this.safely(() => {
      if (!this.sessionId || this.queue.length === 0) return;
      const events = this.queue.splice(0, this.queue.length);
      for (let i = 0; i < events.length; i += ANALYTICS.maxBatch) {
        this.send(
          JSON.stringify({
            sessionId: this.sessionId,
            events: events.slice(i, i + ANALYTICS.maxBatch),
          }),
          useBeacon,
        );
      }
    });
  }

  /** text/plain: sendBeacon ile uyumlu ve ön kontrol (preflight) gerektirmez. */
  private send(body: string, useBeacon: boolean): void {
    const win = this.document.defaultView;
    if (!win) return;
    if (useBeacon && typeof win.navigator.sendBeacon === 'function') {
      const queued = win.navigator.sendBeacon(
        ANALYTICS.endpoint,
        new Blob([body], { type: 'text/plain' }),
      );
      if (queued) return;
    }
    if (typeof win.fetch !== 'function') return;
    win
      .fetch(ANALYTICS.endpoint, {
        method: 'POST',
        body,
        keepalive: true,
        credentials: 'omit',
        headers: { 'content-type': 'text/plain' },
      })
      .catch(() => undefined);
  }

  // --- Yardımcılar --------------------------------------------------------------------------

  private touch(): void {
    this.storage()?.setItem(ANALYTICS.lastSeenKey, String(Date.now()));
  }

  private currentPath(): string {
    return pathOf(this.router.url);
  }

  private storage(): Storage | null {
    try {
      return this.document.defaultView?.sessionStorage ?? null;
    } catch {
      return null; // gizli mod / engellenmiş depolama
    }
  }

  private safely(fn: () => void): void {
    try {
      fn();
    } catch {
      /* analitik siteyi asla bozmaz */
    }
  }
}

function pathOf(url: string): string {
  const path = url.split(/[?#]/)[0] || '/';
  return path.length > 1 ? path.replace(/\/+$/, '') : path;
}

function clip(value: string, max: number): string | undefined {
  const text = value.replace(/\s+/g, ' ').trim();
  return text ? text.slice(0, max) : undefined;
}

function uuid(): string {
  const c = globalThis.crypto;
  if (typeof c?.randomUUID === 'function') return c.randomUUID();
  const b = c.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
