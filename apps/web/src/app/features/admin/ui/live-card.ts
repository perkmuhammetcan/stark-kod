import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';

import type { Live } from '../data/admin-api';
import { query } from '../data/panel-state';
import { fmt } from './format';

const POLL_MS = 15_000;

/**
 * Canlı kart (spec §13.2.2): "Şu an sitede: N kişi". 15 sn'de bir yenilenir; sekme gizliyken
 * (document.hidden) durur, görünür olunca hemen yenilenir. Nabız animasyonu reduced-motion'da kapalı.
 */
@Component({
  selector: 'sk-live-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class:
      'flex flex-col gap-4 rounded-xl bg-card p-4 text-card-foreground ring-1 ring-foreground/[0.08] sm:p-5',
  },
  template: `
    <div class="flex items-center justify-between gap-3">
      <h2 class="flex items-center gap-2 font-sans text-sm font-medium text-muted-foreground">
        <span class="relative flex size-2.5" aria-hidden="true">
          <span
            class="absolute inline-flex size-full rounded-full bg-success opacity-60 motion-safe:animate-ping"
          ></span>
          <span class="relative inline-flex size-2.5 rounded-full bg-success"></span>
        </span>
        Canlı
      </h2>
      <span class="text-xs text-muted-foreground">15 sn'de bir yenilenir</span>
    </div>

    <p class="text-sm text-muted-foreground" aria-live="polite" aria-atomic="true">
      Şu an sitede:
      @if (live.value(); as v) {
        <strong class="font-display text-3xl font-semibold text-foreground tabular-nums">{{
          fmt.int(v.activeNow)
        }}</strong>
        kişi
      } @else if (live.error()) {
        <span class="text-destructive">alınamadı</span>
      } @else {
        <span
          class="inline-block h-7 w-10 rounded bg-foreground/[0.07] align-middle motion-safe:animate-pulse"
        ></span>
      }
    </p>

    @if (pages().length) {
      <ul class="flex flex-col gap-1.5 text-sm" aria-label="Aktif sayfalar">
        @for (p of pages(); track p.path) {
          <li class="flex items-center justify-between gap-3">
            <span class="truncate" [title]="p.path">{{ p.path }}</span>
            <span class="font-medium tabular-nums">{{ fmt.int(p.count) }}</span>
          </li>
        }
      </ul>
    } @else if (live.value()) {
      <p class="text-sm text-muted-foreground">Şu anda aktif ziyaretçi yok.</p>
    }
  `,
})
export class LiveCard {
  private readonly tick = signal(0);
  protected readonly fmt = fmt;
  protected readonly live = query<Live>(() => {
    this.tick();
    return { url: '/api/admin/live' };
  });
  protected readonly pages = computed(() =>
    (this.live.value()?.activePages ?? [])
      .slice(0, 3)
      .map((p) => ({ path: p.path ?? '/', count: p.count })),
  );

  constructor() {
    const doc = inject(DOCUMENT);
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      let timer: ReturnType<typeof setInterval> | undefined;
      const start = () => {
        stop();
        timer = setInterval(() => this.tick.update((n) => n + 1), POLL_MS);
      };
      const stop = () => {
        if (timer) clearInterval(timer);
        timer = undefined;
      };
      const onVisibility = () => {
        if (doc.hidden) {
          stop();
        } else {
          this.tick.update((n) => n + 1);
          start();
        }
      };
      if (!doc.hidden) start();
      doc.addEventListener('visibilitychange', onVisibility);
      destroyRef.onDestroy(() => {
        stop();
        doc.removeEventListener('visibilitychange', onVisibility);
      });
    });
  }
}
