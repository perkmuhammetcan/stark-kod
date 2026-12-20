/**
 * LogoLoop — React Bits port'u.
 * Kaynak: https://reactbits.dev/animations/logo-loop (github.com/DavidHDev/react-bits)
 * Lisans: MIT © David Haz. rAF ölçümlü sürüm yerine CSS transform animasyonu (iki kopya, -50% kaydırma).
 *
 * Erişilebilirlik (WCAG 2.2.2 / ui-ux-pro-max: auto-rotation-controls):
 * - Görünür Durdur/Oynat düğmesi; hover ve klavye odağında da durur.
 * - reduced-motion'da hiç kaymaz, öğeler satır satır sarılır.
 * - İkinci kopya aria-hidden ve odaklanamaz.
 */
import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';

import { MotionPreferences } from '../../core/motion/motion-preferences';

export interface LoopItem {
  label: string;
  /** Logo görseli; yoksa metin gösterilir. */
  src?: string;
  href?: string;
}

@Component({
  selector: 'sk-logo-loop',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'relative block' },
  styles: `
    @keyframes sk-logo-loop {
      to {
        transform: translate3d(-50%, 0, 0);
      }
    }
    .track {
      animation: sk-logo-loop var(--loop-duration) linear infinite;
    }
    .track[data-paused='true'],
    :host(:hover) .track,
    :host(:focus-within) .track {
      animation-play-state: paused;
    }
    .fade {
      mask-image: linear-gradient(to right, transparent, #000 8%, #000 92%, transparent);
    }
  `,
  template: `
    @if (prefs.reducedMotion()) {
      <ul
        class="flex flex-wrap items-center justify-center gap-x-12 gap-y-6"
        [attr.aria-label]="label()"
      >
        @for (item of items(); track item.label) {
          <li>
            <ng-container
              [ngTemplateOutlet]="itemTpl"
              [ngTemplateOutletContext]="{ $implicit: item, focusable: true }"
            />
          </li>
        }
      </ul>
    } @else {
      <div class="fade overflow-hidden">
        <div
          class="track flex w-max"
          [attr.data-paused]="paused()"
          [style.--loop-duration.s]="durationSec()"
        >
          @for (copy of [0, 1]; track copy) {
            <ul
              class="flex shrink-0 items-center gap-16 pr-16"
              [attr.aria-label]="copy === 0 ? label() : null"
              [attr.aria-hidden]="copy === 1 ? 'true' : null"
            >
              @for (item of items(); track item.label) {
                <li class="shrink-0">
                  <ng-container
                    [ngTemplateOutlet]="itemTpl"
                    [ngTemplateOutletContext]="{ $implicit: item, focusable: copy === 0 }"
                  />
                </li>
              }
            </ul>
          }
        </div>
      </div>
      <button
        type="button"
        class="absolute -top-12 right-0 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground"
        [attr.aria-pressed]="paused()"
        (click)="paused.set(!paused())"
      >
        @if (paused()) {
          <svg aria-hidden="true" viewBox="0 0 16 16" class="size-4" fill="currentColor">
            <path d="M5 3.5v9l7-4.5-7-4.5Z" />
          </svg>
          Oynat
        } @else {
          <svg aria-hidden="true" viewBox="0 0 16 16" class="size-4" fill="currentColor">
            <path d="M4.5 3h2.5v10H4.5zM9 3h2.5v10H9z" />
          </svg>
          Durdur
        }
      </button>
    }

    <ng-template #itemTpl let-item let-focusable="focusable">
      @if (item.href) {
        <a
          [href]="item.href"
          target="_blank"
          rel="noopener noreferrer"
          [attr.tabindex]="focusable ? null : -1"
          class="flex min-h-11 items-center opacity-70 grayscale transition-[opacity,filter] hover:opacity-100 hover:grayscale-0"
        >
          <ng-container
            [ngTemplateOutlet]="content"
            [ngTemplateOutletContext]="{ $implicit: item }"
          />
        </a>
      } @else {
        <span class="flex min-h-11 items-center opacity-70">
          <ng-container
            [ngTemplateOutlet]="content"
            [ngTemplateOutletContext]="{ $implicit: item }"
          />
        </span>
      }
    </ng-template>
    <ng-template #content let-item>
      @if (item.src) {
        <img
          [src]="item.src"
          [alt]="item.label"
          class="h-(--logo-h,2rem) w-auto"
          loading="lazy"
          decoding="async"
        />
      } @else {
        <span class="font-display text-xl font-semibold whitespace-nowrap text-foreground">{{
          item.label
        }}</span>
      }
    </ng-template>
  `,
  imports: [NgTemplateOutlet],
})
export class LogoLoop {
  readonly items = input.required<LoopItem[]>();
  readonly label = input('Logolar');
  /** Öğe başına saniye: toplam süre öğe sayısıyla ölçeklenir, hız sabit kalır. */
  readonly secondsPerItem = input(3);

  protected readonly prefs = inject(MotionPreferences);
  protected readonly paused = signal(false);
  protected readonly durationSec = computed(() =>
    Math.max(8, this.items().length * this.secondsPerItem()),
  );
}
