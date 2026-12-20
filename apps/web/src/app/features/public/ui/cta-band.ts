import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { RevealDirective } from '../../../core/motion/reveal.directive';
import { MagnetDirective } from '../../../shared/bits/magnet';
import { Button } from '../../../shared/ui/button';
import { Container } from '../../../shared/ui/container';

/**
 * Sayfa sonu CTA bandı. Koyu panel, başlık + metin + tek ana eylem (+ isteğe bağlı ikinci).
 * Referans: Optimizely "Let's grow" (21st.dev/community/sites?site=www.optimizely.com&section=10-section)
 * — koyu, yuvarlatılmış tam genişlik panel yapısı alındı; renkler proje token'larından.
 */
@Component({
  selector: 'sk-cta-band',
  imports: [RouterLink, RevealDirective, MagnetDirective, Button, Container],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block py-16 sm:py-24' },
  template: `
    <div skContainer>
      <div
        skReveal
        class="dark relative isolate overflow-hidden rounded-3xl bg-background px-6 py-14 text-foreground sm:px-12 sm:py-20"
      >
        <!-- dekoratif ışık -->
        <div
          aria-hidden="true"
          class="absolute -top-1/2 right-0 -z-10 size-144 rounded-full bg-primary/20 blur-3xl"
        ></div>
        <div class="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div class="flex max-w-2xl flex-col gap-4">
            <h2 class="text-display-lg text-balance">{{ title() }}</h2>
            <p class="text-lg/relaxed text-muted-foreground">{{ text() }}</p>
          </div>
          <div class="flex flex-wrap gap-3">
            <a
              skButton
              skMagnet
              variant="cta"
              size="lg"
              [routerLink]="primaryPath()"
              [queryParams]="primaryQuery()"
              [attr.data-track]="track()"
              >{{ primaryLabel() }}</a
            >
          </div>
        </div>
      </div>
    </div>
  `,
})
export class CtaBand {
  readonly title = input.required<string>();
  readonly text = input.required<string>();
  readonly primaryLabel = input('Bize Ulaşın');
  readonly primaryPath = input('/iletisim');
  readonly primaryQuery = input<Record<string, string> | null>(null);
  readonly track = input('cta-band-contact');
}
