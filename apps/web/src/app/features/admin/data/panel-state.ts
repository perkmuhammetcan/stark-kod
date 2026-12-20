import { HttpErrorResponse, httpResource, HttpResourceRef } from '@angular/common/http';
import {
  DOCUMENT,
  Injectable,
  PLATFORM_ID,
  Signal,
  computed,
  effect,
  inject,
  linkedSignal,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

import { DateRangeValue, PresetId, presetRange } from './date-range';

export type Theme = 'light' | 'dark';
const THEME_KEY = 'sk-panel-theme';

/**
 * Panelin ortak durumu (rota düzeyinde sağlanır): tarih aralığı, yenileme sayacı ve tema.
 * Tüm kartlar ve grafikler aynı aralığı okur; böylece sayılar her zaman birbiriyle tutarlıdır.
 */
@Injectable()
export class PanelState {
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly document = inject(DOCUMENT);

  readonly range = signal<DateRangeValue>(presetRange('last7'));
  /** Yenile düğmesi: her artış tüm sorguları yeniden çalıştırır. */
  readonly refreshTick = signal(0);
  readonly theme = signal<Theme>(this.initialTheme());

  /** Ortak sorgu parametreleri. */
  readonly params = computed(() => {
    this.refreshTick();
    const r = this.range();
    return { from: r.from, to: r.to };
  });

  constructor() {
    effect(() => {
      const theme = this.theme();
      if (this.browser) {
        try {
          localStorage.setItem(THEME_KEY, theme);
        } catch {
          /* depolama kapalıysa tercih yalnızca bu oturumda geçerli */
        }
      }
    });
  }

  setPreset(id: Exclude<PresetId, 'custom'>): void {
    this.range.set(presetRange(id));
  }

  setCustom(from: string, to: string): void {
    this.range.set({ preset: 'custom', from, to });
  }

  refresh(): void {
    // "Bugün" gibi göreli aralıklar gece yarısını geçtiyse kaydırılır.
    const r = this.range();
    if (r.preset !== 'custom') this.range.set(presetRange(r.preset));
    this.refreshTick.update((n) => n + 1);
  }

  toggleTheme(): void {
    this.theme.update((t) => (t === 'dark' ? 'light' : 'dark'));
  }

  private initialTheme(): Theme {
    if (!this.browser) return 'light';
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      /* yok say */
    }
    return this.document.defaultView?.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }
}

/**
 * Bir panel sorgusunun görünüm durumu. Yeniden yüklenirken önceki veri korunur
 * (dataviz: "refetch keeps the frame" — iskelet yalnızca ilk yüklemede).
 */
export interface Query<T> {
  readonly value: Signal<T | undefined>;
  readonly initialLoading: Signal<boolean>;
  readonly refreshing: Signal<boolean>;
  readonly error: Signal<'forbidden' | 'failed' | null>;
  reload(): void;
}

export function query<T>(
  request: () => { url: string; params?: Record<string, string | number | boolean> } | undefined,
): Query<T> {
  const ref: HttpResourceRef<T | undefined> = httpResource<T>(request);
  const value = linkedSignal<T | undefined, T | undefined>({
    source: () => (ref.hasValue() ? ref.value() : undefined),
    computation: (next, previous) => next ?? previous?.value,
  });
  return {
    value,
    initialLoading: computed(() => ref.isLoading() && value() === undefined),
    refreshing: computed(() => ref.isLoading() && value() !== undefined),
    error: computed(() => {
      const e = ref.error();
      if (!e) return null;
      return e instanceof HttpErrorResponse && e.status === 403 ? 'forbidden' : 'failed';
    }),
    reload: () => ref.reload(),
  };
}
