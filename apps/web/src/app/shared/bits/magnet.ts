/**
 * Magnet — React Bits port'u.
 * Kaynak: https://reactbits.dev/animations/magnet (github.com/DavidHDev/react-bits)
 * Lisans: MIT © David Haz. Angular'a direktif olarak uyarlandı: sarmalayıcı yerine öğenin kendisini
 * transform ile hedefe çeker; yalnızca ince imleçli (fine pointer) masaüstünde ve reduced-motion kapalıyken çalışır.
 */
import { DestroyRef, Directive, ElementRef, afterNextRender, inject, input } from '@angular/core';

import { MotionPreferences } from '../../core/motion/motion-preferences';

@Directive({ selector: '[skMagnet]' })
export class MagnetDirective {
  /** Öğenin çevresinde çekimin başladığı ek alan (px). */
  readonly magnetPadding = input(8);
  /** Büyük değer = daha zayıf çekim. */
  readonly magnetStrength = input(12);
  /** Her eksende en fazla kayma (px); hareket abartısız kalsın diye sınırlanır. */
  readonly magnetMax = input(3);

  constructor() {
    const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const prefs = inject(MotionPreferences);
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      let frame = 0;
      let active = false;

      const reset = () => {
        if (!active) return;
        active = false;
        el.style.transition = 'transform 0.5s var(--ease-out-expo)';
        el.style.transform = '';
      };

      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== 'mouse' || !prefs.allowHeavyEffects()) return reset();
        if (frame) return;
        frame = requestAnimationFrame(() => {
          frame = 0;
          const rect = el.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          const dx = e.clientX - cx;
          const dy = e.clientY - cy;
          const pad = this.magnetPadding();
          if (Math.abs(dx) < rect.width / 2 + pad && Math.abs(dy) < rect.height / 2 + pad) {
            active = true;
            const s = this.magnetStrength();
            const max = this.magnetMax();
            const clamp = (v: number) => Math.max(-max, Math.min(max, v / s));
            el.style.transition = 'transform 0.3s var(--ease-out-quart)';
            el.style.transform = `translate3d(${clamp(dx)}px, ${clamp(dy)}px, 0)`;
          } else {
            reset();
          }
        });
      };

      window.addEventListener('pointermove', onMove, { passive: true });
      destroyRef.onDestroy(() => {
        window.removeEventListener('pointermove', onMove);
        cancelAnimationFrame(frame);
      });
    });
  }
}
