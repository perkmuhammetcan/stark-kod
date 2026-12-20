/**
 * SpotlightCard — React Bits port'u.
 * Kaynak: https://reactbits.dev/components/spotlight-card (github.com/DavidHDev/react-bits)
 * Lisans: MIT © David Haz. Fareyi izleyen radyal ışık; konum CSS değişkenleriyle aktarılır,
 * ışık katmanı yalnızca opacity ile görünür olur. Dokunmatikte ve reduced-motion'da kapalı.
 *
 * Kullanım: <article skCard skSpotlight>...</article>
 */
import {
  DestroyRef,
  Directive,
  ElementRef,
  Renderer2,
  afterNextRender,
  inject,
  input,
} from '@angular/core';

import { MotionPreferences } from '../../core/motion/motion-preferences';

@Directive({
  selector: '[skSpotlight]',
  host: { class: 'relative isolate' },
})
export class SpotlightDirective {
  /** CSS renk değeri (token önerilir). */
  readonly spotlightColor = input('color-mix(in oklab, var(--primary) 18%, transparent)');

  constructor() {
    const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const renderer = inject(Renderer2);
    const prefs = inject(MotionPreferences);
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const glow = renderer.createElement('span') as HTMLSpanElement;
      glow.setAttribute('aria-hidden', 'true');
      glow.className =
        'pointer-events-none absolute inset-0 -z-10 rounded-[inherit] opacity-0 transition-opacity duration-500';
      renderer.appendChild(el, glow);

      const paint = () =>
        (glow.style.background = `radial-gradient(28rem circle at var(--spot-x, 50%) var(--spot-y, 50%), ${this.spotlightColor()}, transparent 70%)`);
      paint();

      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== 'mouse' || !prefs.allowHeavyEffects()) return;
        const rect = el.getBoundingClientRect();
        el.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
        el.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
        glow.style.opacity = '1';
      };
      const onLeave = () => (glow.style.opacity = '0');

      el.addEventListener('pointermove', onMove, { passive: true });
      el.addEventListener('pointerleave', onLeave);
      destroyRef.onDestroy(() => {
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerleave', onLeave);
        glow.remove();
      });
    });
  }
}
