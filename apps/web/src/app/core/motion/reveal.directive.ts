import { DestroyRef, Directive, ElementRef, afterNextRender, inject, input } from '@angular/core';

import { MEDIA, MOTION, loadGsap } from './gsap';

export type RevealEffect = 'fade-up' | 'fade' | 'fade-left' | 'fade-right' | 'scale';

const FROM: Record<RevealEffect, gsap.TweenVars> = {
  'fade-up': { autoAlpha: 0, y: 28 },
  fade: { autoAlpha: 0 },
  'fade-left': { autoAlpha: 0, x: -32 },
  'fade-right': { autoAlpha: 0, x: 32 },
  scale: { autoAlpha: 0, scale: 0.96 },
};

/**
 * Kaydırınca giriş animasyonu — spec §7.4.
 *
 *   <section skReveal>                                  → bölümün kendisi
 *   <ul skReveal="fade" revealStagger=":scope > li">    → çocuklar sırayla
 *
 * - Yalnızca transform + opacity anime edilir.
 * - reduced-motion'da hiçbir şey yapılmaz: içerik prerender edildiği hâliyle görünür.
 * - İlk render anında zaten görünür alandaki öğeler gizlenmez (LCP ve titreme olmaz).
 * - URL çapasının hedefi (veya onu içeren öğe) anime edilmez: router hedefi dönüşümlü
 *   konumundan ölçer; başlangıçtaki y kayması hedefi header'ın altına iterdi.
 * - Tüm tween ve ScrollTrigger'lar gsap.matchMedia ile kurulur, DestroyRef'te revert edilir.
 */
@Directive({ selector: '[skReveal]' })
export class RevealDirective {
  readonly skReveal = input<RevealEffect | ''>('fade-up');
  /** Verilirse öğenin kendisi yerine bu seçiciyle bulunan çocuklar anime edilir. */
  readonly revealStagger = input<string | undefined>();
  readonly revealDelay = input(0);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    const destroyRef = inject(DestroyRef);
    let destroyed = false;
    let revert: (() => void) | undefined;
    destroyRef.onDestroy(() => {
      destroyed = true;
      revert?.();
    });

    afterNextRender(() => {
      const el = this.host.nativeElement;
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) return; // zaten görünür
      const anchor = decodeURIComponent(location.hash.slice(1));
      const target = anchor ? document.getElementById(anchor) : null;
      if (target && (el === target || el.contains(target))) return; // çapa hedefi

      void loadGsap().then(({ gsap }) => {
        if (destroyed) return;
        const mm = gsap.matchMedia();
        mm.add(MEDIA.motionOk, () => {
          const selector = this.revealStagger();
          const targets = selector ? el.querySelectorAll(selector) : el;
          gsap.from(targets, {
            ...FROM[this.skReveal() || 'fade-up'],
            duration: MOTION.duration.slow,
            ease: MOTION.ease.expo,
            delay: this.revealDelay(),
            stagger: selector ? MOTION.stagger : 0,
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: { trigger: el, start: 'top 85%', once: true },
          });
        });
        revert = () => mm.revert();
      });
    });
  }
}
