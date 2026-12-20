/**
 * SplitText — React Bits port'u.
 * Kaynak: https://reactbits.dev/text-animations/split-text (github.com/DavidHDev/react-bits)
 * Lisans: MIT © David Haz. GSAP SplitText + ScrollTrigger ile; Angular direktifi olarak uyarlandı.
 *
 * Kullanım: <h1 skSplitText splitType="words">Başlık</h1>
 * - Metin sunucuda düz olarak render edilir (SEO, prerender); bölme yalnızca tarayıcıda.
 * - GSAP SplitText ekran okuyucular için aria-label ekler (aria: 'auto').
 * - Yalnızca masaüstü + hassas işaretçide çalışır (MEDIA.heavy): mobilde başlık prerender
 *   edildiği hâliyle kalır — bölme/yerleşim maliyeti ve LCP gecikmesi olmaz.
 * - reduced-motion'da hiçbir şey yapılmaz; destroy'da bölme geri alınır.
 */
import { DestroyRef, Directive, ElementRef, afterNextRender, inject, input } from '@angular/core';

import { MEDIA, MOTION, loadGsap } from '../../core/motion/gsap';

@Directive({ selector: '[skSplitText]' })
export class SplitTextDirective {
  readonly splitType = input<'chars' | 'words' | 'lines'>('words');
  /** Parça başına gecikme (sn). */
  readonly splitStagger = input<number>();
  readonly splitDelay = input(0);
  /** true: sayfa açılır açılmaz; false: görünür alana girince. */
  readonly splitImmediate = input(false);

  constructor() {
    const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    let revert: (() => void) | null = null;
    let destroyed = false;
    destroyRef.onDestroy(() => {
      destroyed = true;
      revert?.();
    });

    afterNextRender(async () => {
      const { gsap, SplitText } = await loadGsap();
      if (destroyed) return;
      await document.fonts.ready; // satır bölme yazı tipine bağlı
      if (destroyed) return;

      const mm = gsap.matchMedia();
      mm.add(MEDIA.heavy, () => {
        const type = this.splitType();
        const split = SplitText.create(el, {
          type: type === 'lines' ? 'lines' : type === 'chars' ? 'words,chars' : 'words',
          mask: type === 'lines' ? 'lines' : undefined,
          aria: 'auto',
        });
        const targets = split[type];
        const stagger =
          this.splitStagger() ??
          (type === 'chars' ? 0.025 : type === 'words' ? MOTION.stagger : 0.1);

        gsap.from(targets, {
          yPercent: type === 'lines' ? 100 : 40,
          autoAlpha: 0,
          duration: MOTION.duration.base,
          ease: MOTION.ease.out,
          stagger,
          delay: this.splitDelay(),
          scrollTrigger: this.splitImmediate()
            ? undefined
            : { trigger: el, start: 'top 85%', once: true },
          onComplete: () => split.revert(),
        });
        return () => split.revert();
      });
      revert = () => mm.revert();
    });
  }
}
