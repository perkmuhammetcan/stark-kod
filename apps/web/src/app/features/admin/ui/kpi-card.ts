import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';

import { MotionPreferences } from '../../../core/motion/motion-preferences';
import { PANEL_ICONS, fmt } from './format';

export type KpiFormat = 'int' | 'duration' | 'rate';

const easeOutExpo = (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

/**
 * KPI kartı (spec §13.2.3): büyük sayı (tabular-nums), önceki döneme göre % fark (ok + metin,
 * yalnızca renk değil) ve mini sparkline. Referans: 21st.dev "Stat Card" (chatcn) — yerleşim alındı,
 * renkler proje token'larından. Sayı değişince kısa CountUp (reduced-motion'da yok).
 */
@Component({
  selector: 'sk-kpi-card',
  imports: [LucideDynamicIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class:
      'flex min-w-0 flex-col gap-3 rounded-xl bg-card p-4 text-card-foreground ring-1 ring-foreground/[0.08] sm:p-5 motion-safe:animate-fade-in',
  },
  template: `
    <div class="flex items-start justify-between gap-2">
      <h3 class="font-sans text-sm font-medium text-muted-foreground">{{ label() }}</h3>
      @if (hint()) {
        <span class="sr-only">{{ hint() }}</span>
      }
    </div>

    <div class="flex items-end justify-between gap-2 sm:gap-3">
      @if (value() === undefined) {
        <div
          class="h-8 w-24 rounded-md bg-foreground/[0.07] motion-safe:animate-pulse"
          aria-hidden="true"
        ></div>
        <span class="sr-only">Yükleniyor</span>
      } @else {
        <p
          class="shrink-0 font-display text-xl font-semibold tracking-tight whitespace-nowrap tabular-nums sm:text-2xl xl:text-3xl"
        >
          <span aria-hidden="true">{{ shown() }}</span><span class="sr-only">{{
            finalText()
          }}</span>
        </p>
      }

      @if (spark(); as s) {
        <svg
          viewBox="0 0 96 32"
          preserveAspectRatio="none"
          class="h-8 w-full max-w-24 min-w-8 shrink overflow-visible"
          aria-hidden="true"
        >
          <path [attr.d]="s.area" class="fill-chart-1/10" />
          <path
            [attr.d]="s.line"
            class="fill-none stroke-chart-1"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            vector-effect="non-scaling-stroke"
          />
        </svg>
      }
    </div>

    <p class="flex min-h-5 flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-muted-foreground">
      @if (value() !== undefined) {
        @if (delta() === null || delta() === undefined) {
          <span>Önceki dönemle karşılaştırılamıyor</span>
        } @else {
          <span
            class="inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 font-medium tabular-nums"
            [class]="toneClass()"
          >
            <svg [lucideIcon]="deltaIcon()" class="size-3.5" />
            {{ deltaText() }}
          </span>
          <span class="whitespace-nowrap">önceki döneme göre</span>
        }
      }
    </p>
  `,
})
export class KpiCard {
  readonly label = input.required<string>();
  readonly value = input<number | undefined>(undefined);
  readonly format = input<KpiFormat>('int');
  readonly delta = input<number | null | undefined>(undefined);
  /** Artışın kötü olduğu metrikler (Hemen Çıkma Oranı). */
  readonly invert = input(false);
  readonly series = input<number[] | undefined>(undefined);
  readonly hint = input('');

  private readonly animated = signal<number | null>(null);
  private readonly prefs = inject(MotionPreferences);

  protected readonly icons = PANEL_ICONS;

  protected readonly finalText = computed(() => this.render(this.value() ?? 0));
  protected readonly shown = computed(() => {
    const a = this.animated();
    return a === null ? this.finalText() : this.render(a);
  });

  protected readonly deltaText = computed(() => fmt.delta(this.delta() ?? 0));
  protected readonly deltaIcon = computed(() => {
    const d = this.delta() ?? 0;
    return d > 0 ? this.icons.up : d < 0 ? this.icons.down : this.icons.flat;
  });
  protected readonly toneClass = computed(() => {
    const d = this.delta() ?? 0;
    if (d === 0) return 'bg-foreground/[0.06] text-foreground';
    const good = this.invert() ? d < 0 : d > 0;
    return good ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive';
  });

  /** Sparkline yolu: 96×32 alanında, 2px kenar payıyla. */
  protected readonly spark = computed(() => {
    const s = this.series();
    if (!s || s.length < 2) return null;
    const max = Math.max(...s);
    const min = Math.min(0, ...s);
    const span = max - min || 1;
    const step = 96 / (s.length - 1);
    const pts = s.map((v, i) => [i * step, 30 - ((v - min) / span) * 28] as const);
    const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('');
    return { line, area: `${line}L96,32L0,32Z` };
  });

  constructor() {
    let raf = 0;
    let from = 0;
    inject(DestroyRef).onDestroy(() => cancelAnimationFrame(raf));

    effect(() => {
      const to = this.value();
      if (to === undefined || typeof requestAnimationFrame === 'undefined') return;
      untracked(() => {
        cancelAnimationFrame(raf);
        if (this.prefs.reducedMotion() || from === to) {
          from = to;
          this.animated.set(null);
          return;
        }
        const start = performance.now();
        const begin = from;
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / 700);
          this.animated.set(begin + (to - begin) * easeOutExpo(t));
          if (t < 1) raf = requestAnimationFrame(tick);
          else this.animated.set(null);
        };
        from = to;
        raf = requestAnimationFrame(tick);
      });
    });
  }

  private render(v: number): string {
    switch (this.format()) {
      case 'duration':
        return fmt.duration(v);
      case 'rate':
        return fmt.rate(v);
      default:
        return fmt.int(v);
    }
  }
}
