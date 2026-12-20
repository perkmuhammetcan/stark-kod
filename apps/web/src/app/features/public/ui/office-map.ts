import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  signal,
} from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';

import { environment } from '../../../../environments/environment';
import { ICONS } from '../../../shared/ui/icons';
import { COMPANY, directionsUrl } from '../content/company';
import { LocationArt } from './location-card';
import { loadGoogleMaps } from './maps-loader';
import { OfficeMapLive } from './office-map-live';

/**
 * İletişim sayfası tam genişlik harita (spec §9).
 * - Önce statik yer tutucu (LCP/CLS dostu, JS'siz de anlamlı).
 * - Harita kutusu görünüme yaklaşınca (IntersectionObserver) Maps API ve @angular/google-maps yüklenir.
 * - API anahtarı / Map ID / koordinat yoksa (TODO(STARK)) yer tutucu kalıcıdır; yol tarifi adresle çalışır.
 * - data-lenis-prevent: harita içindeki tekerlek/dokunma hareketini Lenis yutmaz.
 */
@Component({
  selector: 'sk-office-map',
  imports: [LocationArt, LucideDynamicIcon, OfficeMapLive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <div
      data-lenis-prevent
      role="region"
      aria-label="Stark Kod ofis konumu haritası"
      class="relative h-112 overflow-hidden bg-muted sm:h-128"
    >
      @if (status() === 'ready') {
        @defer (when status() === 'ready') {
          <sk-office-map-live [position]="position!" [mapId]="mapId" [directionsUrl]="directions" />
        }
      } @else {
        <sk-location-art class="absolute inset-0" />
        <p
          class="absolute inset-x-0 bottom-4 text-center text-sm text-muted-foreground"
          aria-live="polite"
        >
          @switch (status()) {
            @case ('loading') {
              Harita yükleniyor…
            }
            @case ('error') {
              Harita şu an yüklenemedi. Yol tarifi bağlantısını kullanabilirsiniz.
            }
          }
        </p>
      }
    </div>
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
        Google Maps'te yol tarifi al
        <span class="sr-only">(yeni sekmede açılır)</span>
      </a>
    </div>
  `,
})
export class OfficeMap {
  protected readonly company = COMPANY;
  protected readonly icons = ICONS;
  protected readonly directions = directionsUrl(environment.companyLat, environment.companyLng);
  protected readonly mapId = environment.googleMapsMapId;
  protected readonly position: google.maps.LatLngLiteral | null =
    environment.companyLat !== null && environment.companyLng !== null
      ? { lat: environment.companyLat, lng: environment.companyLng }
      : null;

  /** idle: yer tutucu · loading: script yükleniyor · ready: canlı harita · error: yüklenemedi */
  protected readonly status = signal<'idle' | 'loading' | 'ready' | 'error'>('idle');

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    const configured = !!(environment.googleMapsApiKey && this.mapId && this.position);

    afterNextRender(() => {
      if (!configured) return; // TODO(STARK): GOOGLE_MAPS_API_KEY, GOOGLE_MAPS_MAP_ID, COMPANY_LAT/LNG
      const io = new IntersectionObserver(
        (entries) => {
          if (!entries.some((e) => e.isIntersecting)) return;
          io.disconnect();
          this.status.set('loading');
          loadGoogleMaps(environment.googleMapsApiKey).then(
            () => this.status.set('ready'),
            () => this.status.set('error'),
          );
        },
        { rootMargin: '200px' },
      );
      io.observe(host);
      destroyRef.onDestroy(() => io.disconnect());
    });
  }
}
