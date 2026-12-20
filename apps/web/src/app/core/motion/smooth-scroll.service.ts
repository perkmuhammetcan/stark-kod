import { DestroyRef, Injectable, PLATFORM_ID, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import type Lenis from 'lenis';

import { loadGsap } from './gsap';
import { MotionPreferences } from './motion-preferences';

/** Lenis'in kapalı olduğu rotalar (spec §7.5: panelde kapalı). */
const NATIVE_SCROLL_PREFIXES = ['/panel'];

/**
 * Global akıcı kaydırma — spec §7.4, §7.5.
 *
 * - Lenis, gsap.ticker ile sürülür (lagSmoothing(0)); her kaydırmada ScrollTrigger.update.
 * - Rota değişiminde anında başa kaydırır ve ScrollTrigger'ları yeniler.
 * - /panel rotalarında ve prefers-reduced-motion'da Lenis tamamen kapalıdır (yerel kaydırma).
 * - Yalnızca tarayıcıda; App bileşeni afterNextRender içinde init() çağırır.
 */
@Injectable({ providedIn: 'root' })
export class SmoothScrollService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly router = inject(Router);
  private readonly prefs = inject(MotionPreferences);
  private readonly destroyRef = inject(DestroyRef);

  private lenis: Lenis | null = null;
  private tick: ((time: number) => void) | null = null;
  private initialized = false;
  private readonly nativeRoute = signal(false);

  /** Lenis şu an etkin mi (test ve hata ayıklama için). */
  readonly active = signal(false);

  constructor() {
    // Tercih veya rota değişince Lenis'i aç/kapat.
    effect(() => {
      const shouldRun = !this.prefs.reducedMotion() && !this.nativeRoute();
      if (!this.initialized) return;
      if (shouldRun) void this.enable();
      else this.disable();
    });
  }

  init(): void {
    if (!this.isBrowser || this.initialized) return;
    this.initialized = true;
    this.nativeRoute.set(this.isNativeRoute(this.router.url));

    const sub = this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((e) => {
        this.nativeRoute.set(this.isNativeRoute(e.urlAfterRedirects));
        this.lenis?.scrollTo(0, { immediate: true, force: true });
        // Yeni sayfanın içeriği yerleşince tetikleyici konumlarını yeniden hesapla.
        requestAnimationFrame(
          () => void loadGsap().then(({ ScrollTrigger }) => ScrollTrigger.refresh()),
        );
      });

    if (!this.prefs.reducedMotion() && !this.nativeRoute()) void this.enable();

    this.destroyRef.onDestroy(() => {
      sub.unsubscribe();
      this.disable();
    });
  }

  /** Lenis varsa onunla, yoksa yerel olarak kaydırır (ör. çapa bağlantıları). */
  scrollTo(target: string | HTMLElement | number, offset = 0): void {
    if (!this.isBrowser) return;
    if (this.lenis) {
      this.lenis.scrollTo(target, { offset });
      return;
    }
    const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
    const top =
      typeof el === 'number'
        ? el
        : el
          ? el.getBoundingClientRect().top + window.scrollY + offset
          : 0;
    window.scrollTo({ top, behavior: this.prefs.reducedMotion() ? 'auto' : 'smooth' });
  }

  /** Modal/menü açıkken arka plan kaydırmasını durdurur. */
  stop(): void {
    this.lenis?.stop();
  }

  start(): void {
    this.lenis?.start();
  }

  private async enable(): Promise<void> {
    if (this.lenis) return;
    const [{ default: LenisCtor }, { gsap, ScrollTrigger }] = await Promise.all([
      import('lenis'),
      loadGsap(),
    ]);
    // Await sırasında koşullar değişmiş olabilir.
    if (this.lenis || this.prefs.reducedMotion() || this.nativeRoute()) return;

    const lenis = new LenisCtor({
      lerp: 0.1,
      smoothWheel: true,
      anchors: true,
      allowNestedScroll: true,
    });
    lenis.on('scroll', ScrollTrigger.update);
    this.tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(this.tick);
    gsap.ticker.lagSmoothing(0);

    this.lenis = lenis;
    this.active.set(true);
  }

  private disable(): void {
    if (!this.lenis) return;
    const lenis = this.lenis;
    const tick = this.tick;
    this.lenis = null;
    this.tick = null;
    this.active.set(false);
    lenis.destroy();
    void loadGsap().then(({ gsap }) => {
      if (tick) gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33); // GSAP varsayılanı
    });
  }

  private isNativeRoute(url: string): boolean {
    return NATIVE_SCROLL_PREFIXES.some(
      (p) => url === p || url.startsWith(`${p}/`) || url.startsWith(`${p}?`),
    );
  }
}
