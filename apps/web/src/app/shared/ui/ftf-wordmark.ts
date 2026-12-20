import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * FTF ürün wordmark'ı — GEÇİCİ, tipografik.
 * TODO(STARK): FTF ürün logosu teslim edilince public/brand/ftf/ altındaki SVG ile değiştir.
 *
 * Renkler içinde bulunduğu kapsamdan gelir (data-brand="ftf" → orman yeşili + buğday).
 * "Bir Stark Kod ürünü" ifadesi (spec §7.1) `byline` ile gösterilir.
 */
@Component({
  selector: 'sk-ftf-wordmark',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'inline-flex items-center gap-3',
    role: 'img',
    '[attr.aria-label]':
      "byline() ? 'Farm Technology And Finance — bir Stark Kod ürünü' : 'Farm Technology And Finance'",
  },
  template: `
    <span
      aria-hidden="true"
      class="grid place-items-center rounded-md bg-primary font-display leading-none font-extrabold tracking-tight text-primary-foreground"
      [style.width.px]="size()"
      [style.height.px]="size()"
      [style.font-size.px]="size() * 0.4"
    >
      <span class="whitespace-nowrap">F<span class="text-cta">T</span>F</span>
    </span>
    <span aria-hidden="true" class="flex flex-col leading-tight">
      <span
        class="font-display font-bold tracking-tight text-foreground"
        [style.font-size.px]="size() * 0.36"
      >
        Farm Technology And Finance
      </span>
      @if (byline()) {
        <span class="text-xs font-medium text-muted-foreground">Bir Stark Kod ürünü</span>
      }
    </span>
  `,
})
export class FtfWordmark {
  readonly size = input(44);
  readonly byline = input(true);
}
