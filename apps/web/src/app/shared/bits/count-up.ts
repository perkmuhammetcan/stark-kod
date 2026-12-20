/**
 * CountUp — React Bits port'u.
 * Kaynak: https://reactbits.dev/text-animations/count-up (github.com/DavidHDev/react-bits)
 * Lisans: MIT © David Haz. Orijinaldeki yay (spring) yerine easeOutExpo ile rAF sayacı.
 *
 * - Sunucu çıktısı ve reduced-motion: doğrudan son değer (SEO + erişilebilirlik).
 * - İlk render'da zaten görünürse animasyon atlanır (içerik zıplamaz).
 * - Ekran okuyucu her ara değeri duymasın diye görünen sayı aria-hidden, son değer sr-only.
 */
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';

import { MotionPreferences } from '../../core/motion/motion-preferences';

const easeOutExpo = (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

@Component({
  selector: 'sk-count-up',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'tabular-nums' },
  template: `<span aria-hidden="true">{{ display() }}</span
    ><span class="sr-only">{{ finalText() }}</span>`,
})
export class CountUp {
  readonly to = input.required<number>();
  readonly from = input(0);
  /** Saniye. */
  readonly duration = input(2);
  readonly decimals = input(0);
  readonly prefix = input('');
  readonly suffix = input('');

  private readonly current = signal<number | null>(null);
  private readonly format = computed(
    () =>
      new Intl.NumberFormat('tr-TR', {
        minimumFractionDigits: this.decimals(),
        maximumFractionDigits: this.decimals(),
      }),
  );
  protected readonly finalText = computed(
    () => this.prefix() + this.format().format(this.to()) + this.suffix(),
  );
  protected readonly display = computed(() => {
    const v = this.current();
    return v === null ? this.finalText() : this.prefix() + this.format().format(v) + this.suffix();
  });

  constructor() {
    const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const prefs = inject(MotionPreferences);
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      if (prefs.reducedMotion()) return;
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) return;

      this.current.set(this.from());
      let raf = 0;
      const io = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          io.disconnect();
          const start = performance.now();
          const from = this.from();
          const to = this.to();
          const ms = this.duration() * 1000;
          const tick = (now: number) => {
            const t = Math.min(1, (now - start) / ms);
            this.current.set(from + (to - from) * easeOutExpo(t));
            if (t < 1) raf = requestAnimationFrame(tick);
            else this.current.set(null);
          };
          raf = requestAnimationFrame(tick);
        },
        { threshold: 0.4 },
      );
      io.observe(el);
      destroyRef.onDestroy(() => {
        io.disconnect();
        cancelAnimationFrame(raf);
      });
    });
  }
}
