import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';

import { LangService } from '../../../core/i18n/i18n';
import { ICONS } from '../../../shared/ui/icons';
import { COMPANY, DIRECTIONS_URL } from '../content/company';
import { LocationArt } from './location-card';

/**
 * İletişim sayfası tam genişlik konum bandı (spec §9, karar 0004).
 * Gömülü Google haritası yok: dekoratif konum çizimi + Teknopark İstanbul adresi +
 * Google Haritalar yol tarifi bağlantısı. Üçüncü taraf script ve çerez yüklenmez.
 */
@Component({
  selector: 'sk-office-map',
  imports: [LocationArt, LucideDynamicIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <sk-location-art class="relative block h-72 sm:h-96" />
    <div
      class="mx-auto flex max-w-(--container-page) flex-col gap-4 px-5 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10"
    >
      <p class="flex items-start gap-2 text-muted-foreground">
        <svg [lucideIcon]="icons.mapPin" class="mt-0.5 size-5 shrink-0 text-primary" />
        {{ company.location }} — {{ company.address.full }}
      </p>
      <a
        [href]="directions"
        target="_blank"
        rel="noopener"
        data-track="map-directions"
        class="inline-flex h-11 items-center gap-2 self-start rounded-lg bg-primary px-5 text-nav font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:self-auto"
      >
        <svg [lucideIcon]="icons.navigation" class="size-4" />
        {{ label }}
        <span class="sr-only">{{ i18n.t('(yeni sekmede açılır)', '(opens in a new tab)') }}</span>
      </a>
    </div>
  `,
})
export class OfficeMap {
  protected readonly i18n = inject(LangService);
  protected readonly label = this.i18n.t(
    "Google Haritalar'da yol tarifi al",
    'Get directions on Google Maps',
  );
  protected readonly company = COMPANY;
  protected readonly icons = ICONS;
  protected readonly directions = DIRECTIONS_URL;
}
