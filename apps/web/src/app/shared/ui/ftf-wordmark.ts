import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';

import { LangService } from '../../core/i18n/i18n';

/**
 * FTF ürün logosu: işaret (SVG) + "Farm Technology And Finance" yazısı.
 * İşaret, kullanıcının verdiği logodan (public/brand/ftf/ftf-logo-original.jpg) yeniden çizildi;
 * dosya hâli public/brand/ftf/ftf-mark.svg. Renkler --ftf-logo-* token'larından gelir: açık yüzeyde
 * logonun kendi lacivert/yeşil/altın tonları, koyu yüzeyde okunur tonlar.
 * "Bir Stark Kod ürünü" ifadesi (spec §7.1) `byline` ile gösterilir.
 */
@Component({
  selector: 'sk-ftf-wordmark',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'inline-flex items-center gap-3',
    role: 'img',
    '[attr.aria-label]':
      "byline() ? 'Farm Technology And Finance — ' + bylineText : 'Farm Technology And Finance'",
  },
  template: `
    <svg
      aria-hidden="true"
      viewBox="140 225 760 490"
      class="shrink-0"
      [style.height.px]="size()"
      [style.width.px]="size() * 1.55"
    >
      <!-- Tarla ve T -->
      <g class="fill-(--ftf-logo-leaf)">
        <path
          d="M520 562 Q344 571 200 705 H252 Q373 571 520 562 Z M520 562 Q399 571 300 705 H362 Q433 571 520 562 Z M520 562 Q447 571 388 705 H442 Q477 571 520 562 Z M520 562 Q501 571 486 705 H548 Q535 571 520 562 Z M520 562 Q563 571 598 705 H652 Q593 571 520 562 Z M520 562 Q612 571 688 705 H746 Q644 571 520 562 Z M520 562 Q664 571 782 705 H836 Q694 571 520 562 Z"
        />
        <path d="M305 237 H735 L700 275 H548 V550 L520 562 L492 550 V275 H340 Z" />
      </g>
      <!-- F · F ve dijital kareler -->
      <g class="fill-(--ftf-logo-ink)">
        <path
          d="M160 277 H318 L334 297 H448 L430 328 H277 V412 H420 L392 455 H277 V492 H222 V328 H214 Z"
        />
        <path d="M700 277 H882 L830 328 H632 V412 H800 L772 455 H632 V548 L584 572 V297 H688 Z" />
        <path d="M246 613 H275 L246 636 Z" />
        @for (s of squares; track $index) {
          <rect [attr.x]="s[0]" [attr.y]="s[1]" [attr.width]="s[2]" [attr.height]="s[2]" rx="1.5" />
        }
        <path
          d="M182 482 H224 V499 M193 523 H209 M193 558 H209 M158 575 L174 597 M275 512 H287 M307 540 H320 M275 574 H366 M237 602 H246 M266 602 H287"
          class="fill-none stroke-(--ftf-logo-ink)"
          stroke-width="3"
        />
      </g>
      <!-- Yükselen ok ve devre noktaları -->
      <g class="fill-(--ftf-logo-gold)">
        <path
          d="M598 580 L682 503 L726 530 L850 400"
          class="fill-none stroke-(--ftf-logo-gold)"
          stroke-width="14"
        />
        <path d="M886 370 L840 384 L872 416 Z" />
        @for (d of dots; track $index) {
          <circle [attr.cx]="d[0]" [attr.cy]="d[1]" r="6" />
        }
      </g>
    </svg>
    <span aria-hidden="true" class="flex flex-col leading-tight">
      <span class="font-display font-bold tracking-tight" [style.font-size.px]="size() * 0.36">
        <span class="text-(--ftf-logo-ink)">Farm </span>
        <span class="text-(--ftf-logo-leaf)">Technology </span>
        <span class="text-(--ftf-logo-gold)">And </span>
        <span class="text-(--ftf-logo-ink)">Finance</span>
      </span>
      @if (byline()) {
        <span class="text-xs font-medium text-muted-foreground">{{ bylineText }}</span>
      }
    </span>
  `,
})
export class FtfWordmark {
  readonly size = input(44);
  readonly byline = input(true);
  protected readonly bylineText = inject(LangService).t(
    'Bir Stark Kod ürünü',
    'A Stark Kod product',
  );

  /** [x, y, kenar] — orijinal logodaki dijital kareler. */
  protected readonly squares: readonly (readonly [number, number, number])[] = [
    [163, 473, 18],
    [209, 499, 28],
    [246, 499, 29],
    [287, 499, 20],
    [175, 516, 17],
    [209, 531, 28],
    [246, 531, 29],
    [286, 530, 21],
    [320, 529, 19],
    [356, 529, 18],
    [176, 552, 17],
    [143, 566, 20],
    [209, 563, 28],
    [246, 563, 29],
    [286, 563, 21],
    [318, 563, 22],
    [174, 590, 25],
    [209, 585, 28],
    [246, 592, 20],
    [287, 592, 19],
    [209, 613, 28],
    [148, 627, 17],
  ];
  protected readonly dots: readonly (readonly [number, number])[] = [
    [180, 482],
    [224, 482],
    [185, 523],
    [191, 559],
    [158, 575],
    [223, 599],
    [369, 574],
  ];
}
