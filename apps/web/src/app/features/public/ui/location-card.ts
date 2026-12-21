import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';

import { LangService } from '../../../core/i18n/i18n';
import { ICONS } from '../../../shared/ui/icons';
import { COMPANY, DIRECTIONS_URL } from '../content/company';

/**
 * Statik konum görseli + adres + yol tarifi. Ana sayfadaki konum önizlemesi (spec §8.1 madde 9)
 * ve harita yüklenmeden önceki / API anahtarı yokken gösterilen yer tutucu (spec §9) olarak kullanılır.
 * Görsel bir harita değil, stilize bir çizimdir (dekoratif); bilgi metinde verilir.
 * Konumlandırma (relative / absolute) kullanan yerde verilir.
 */
@Component({
  selector: 'sk-location-art',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block overflow-hidden bg-muted', 'aria-hidden': 'true' },
  template: `
    <svg
      viewBox="0 0 400 240"
      preserveAspectRatio="xMidYMid slice"
      class="absolute inset-0 size-full"
    >
      <defs>
        <pattern id="sk-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path
            d="M24 0H0V24"
            fill="none"
            stroke="currentColor"
            stroke-width="0.6"
            class="text-foreground/10"
          />
        </pattern>
      </defs>
      <rect width="400" height="240" fill="url(#sk-grid)" />
      <path
        d="M-10 170 C80 150 140 190 220 150 S340 70 420 90"
        fill="none"
        stroke="currentColor"
        stroke-width="10"
        class="text-card"
      />
      <path
        d="M120 -10 C130 60 160 120 150 250"
        fill="none"
        stroke="currentColor"
        stroke-width="7"
        class="text-card"
      />
      <path
        d="M260 -10 L300 250"
        fill="none"
        stroke="currentColor"
        stroke-width="5"
        class="text-card"
      />
      <rect
        x="170"
        y="70"
        width="70"
        height="44"
        rx="6"
        fill="currentColor"
        class="text-primary/10"
      />
      <rect
        x="290"
        y="150"
        width="60"
        height="40"
        rx="6"
        fill="currentColor"
        class="text-primary/10"
      />
    </svg>
    <span class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-full">
      <span
        class="grid size-14 place-items-center rounded-full bg-cream-50 shadow-lg ring-4 ring-primary/25"
      >
        <img src="/brand/stark-kod/stark-kod-mark.svg" alt="" width="34" height="32" />
      </span>
    </span>
  `,
})
export class LocationArt {}

/** Konum kartı: çizim + adres + "Yol tarifi al". */
@Component({
  selector: 'sk-location-card',
  imports: [LocationArt, LucideDynamicIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class:
      'grid overflow-hidden rounded-2xl bg-card text-card-foreground shadow-sm ring-1 ring-foreground/[0.06] md:grid-cols-2',
  },
  template: `
    <sk-location-art class="relative min-h-56 md:min-h-72" />
    <div class="flex flex-col justify-center gap-5 p-6 sm:p-10">
      <p class="text-sm font-semibold tracking-[0.12em] text-highlight uppercase">
        {{ i18n.t('Konum', 'Location') }}
      </p>
      <h2 [id]="headingId()" class="text-display-md">{{ company.location }}</h2>
      <address class="flex items-start gap-3 text-base/relaxed text-muted-foreground not-italic">
        <svg [lucideIcon]="icons.mapPin" class="mt-1 size-5 shrink-0 text-primary" />
        <span>{{ company.address.full }}</span>
      </address>
      <a
        [href]="directions"
        target="_blank"
        rel="noopener"
        data-track="map-directions"
        class="inline-flex h-11 items-center gap-2 self-start rounded-lg bg-primary px-5 text-nav font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <svg [lucideIcon]="icons.navigation" class="size-4" />
        {{ i18n.t('Yol tarifi al', 'Get directions') }}
        <span class="sr-only">{{
          i18n.t('(Google Haritalar, yeni sekmede açılır)', '(Google Maps, opens in a new tab)')
        }}</span>
      </a>
    </div>
  `,
})
export class LocationCard {
  readonly headingId = input('konum');
  protected readonly i18n = inject(LangService);
  protected readonly company = COMPANY;
  protected readonly icons = ICONS;
  protected readonly directions = DIRECTIONS_URL;
}
