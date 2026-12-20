import { ChangeDetectionStrategy, Component, DOCUMENT, inject, input } from '@angular/core';
import { GoogleMap, MapAdvancedMarker, MapInfoWindow } from '@angular/google-maps';

import { COMPANY } from '../content/company';

/**
 * Canlı Google Haritası (spec §9). Bu dosya yalnızca OfficeMap içindeki @defer bloğundan yüklenir;
 * @angular/google-maps kodu ilk yüke girmez. Advanced Marker için Map ID zorunludur.
 */
@Component({
  selector: 'sk-office-map-live',
  imports: [GoogleMap, MapAdvancedMarker, MapInfoWindow],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block size-full' },
  template: `
    <google-map
      height="100%"
      width="100%"
      [center]="position()"
      [zoom]="15"
      [mapId]="mapId()"
      [options]="options"
    >
      <map-advanced-marker
        #marker="mapAdvancedMarker"
        [position]="position()"
        [content]="pin"
        [title]="company.name"
        (mapClick)="info.open(marker)"
      />
      <map-info-window #info="mapInfoWindow">
        <div class="flex max-w-64 flex-col gap-1.5 p-1 font-sans text-navy-800">
          <strong class="font-display text-base">{{ company.name }}</strong>
          <span class="text-sm">{{ company.address.full }}</span>
          <a
            [href]="directionsUrl()"
            target="_blank"
            rel="noopener"
            data-track="map-directions"
            class="text-sm font-semibold text-brand-700 underline"
            >Yol tarifi al</a
          >
        </div>
      </map-info-window>
    </google-map>
  `,
})
export class OfficeMapLive {
  readonly position = input.required<google.maps.LatLngLiteral>();
  readonly mapId = input.required<string>();
  readonly directionsUrl = input.required<string>();

  protected readonly company = COMPANY;
  protected readonly options: google.maps.MapOptions = {
    gestureHandling: 'cooperative',
    mapTypeControl: false,
    streetViewControl: false,
    clickableIcons: false,
  };

  /** Özel işaretçi: krem daire içinde mavi kurt amblemi (spec §9). */
  protected readonly pin: HTMLElement = (() => {
    const doc = inject(DOCUMENT);
    const wrap = doc.createElement('div');
    wrap.className =
      'grid size-14 place-items-center rounded-full bg-cream-50 shadow-lg ring-4 ring-brand-600/30';
    const img = doc.createElement('img');
    img.src = '/brand/stark-kod/stark-kod-mark.svg';
    img.alt = '';
    img.width = 34;
    img.height = 32;
    wrap.appendChild(img);
    return wrap;
  })();
}
