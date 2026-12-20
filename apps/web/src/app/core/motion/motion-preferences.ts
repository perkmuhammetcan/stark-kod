import { DestroyRef, Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

/**
 * Kullanıcının hareket ve cihaz tercihleri (yalnızca tarayıcıda gerçek değer alır).
 * Sunucuda (prerender) en güvenli varsayılanlar döner: hareket yok, ağır efekt yok.
 */
@Injectable({ providedIn: 'root' })
export class MotionPreferences {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  /** prefers-reduced-motion: reduce */
  readonly reducedMotion = signal(true);
  /** ≥768px ve ince işaretçi (fare) */
  readonly isDesktop = signal(false);
  /** Veri tasarrufu modu (navigator.connection.saveData) */
  readonly saveData = signal(false);

  /** WebGL arka planlar gibi ağır efektler (spec §7.4: mobilde ve reduced-motion'da kapalı). */
  readonly allowHeavyEffects = computed(
    () => !this.reducedMotion() && this.isDesktop() && !this.saveData(),
  );

  constructor() {
    if (!this.isBrowser) return;

    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const desktop = matchMedia('(min-width: 768px) and (pointer: fine)');
    const update = () => {
      this.reducedMotion.set(reduced.matches);
      this.isDesktop.set(desktop.matches);
    };
    update();
    reduced.addEventListener('change', update);
    desktop.addEventListener('change', update);

    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } })
      .connection;
    this.saveData.set(connection?.saveData === true);

    inject(DestroyRef).onDestroy(() => {
      reduced.removeEventListener('change', update);
      desktop.removeEventListener('change', update);
    });
  }
}
