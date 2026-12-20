import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';

import { RevealDirective } from '../../../core/motion/reveal.directive';
import { SpotlightDirective } from '../../../shared/bits/spotlight-card';
import { Badge } from '../../../shared/ui/badge';
import { Container } from '../../../shared/ui/container';
import { FtfWordmark } from '../../../shared/ui/ftf-wordmark';
import { ICONS } from '../../../shared/ui/icons';
import { PRODUCTS, STATUS_LABEL } from '../content/products';
import { CtaBand } from '../ui/cta-band';
import { FtfMockup } from '../ui/ftf-mockup';
import { PageHeader } from '../ui/page-header';

/**
 * Ürünlerimiz — spec §8.2. Ürünler products.ts'ten gelir; yeni ürün = tek kayıt.
 * Öne çıkan (featured) ürün büyük kart olarak; diğerleri ızgarada. Tek ürün varken boş görünmesin diye
 * "Yakında yeni ürünler" kartı eklenir.
 */
@Component({
  selector: 'sk-products',
  imports: [
    RouterLink,
    LucideDynamicIcon,
    RevealDirective,
    SpotlightDirective,
    Badge,
    Container,
    FtfWordmark,
    CtaBand,
    FtfMockup,
    PageHeader,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sk-page-header
      eyebrow="Ürünlerimiz"
      title="Stark Kod ürünleri"
      lead="Sektörlerin gerçek ihtiyaçlarından doğan yazılımlar geliştiriyoruz. İlk ürünümüz tarım ve finansı buluşturuyor."
      [crumbs]="[{ label: 'Ürünlerimiz' }]"
    />

    <section aria-label="Ürün listesi" class="py-16 sm:py-24">
      <div skContainer class="flex flex-col gap-6">
        @for (p of featured; track p.slug) {
          <article
            skReveal
            skSpotlight
            [attr.data-brand]="p.brand"
            class="grid overflow-hidden rounded-3xl bg-accent/60 ring-1 ring-foreground/[0.06] lg:grid-cols-2"
          >
            <div class="flex flex-col items-start gap-6 p-8 sm:p-12">
              <div class="flex flex-wrap gap-2">
                <span skBadge variant="brand">Öne çıkan ürün</span>
                <span skBadge variant="outline">{{ statusLabel[p.status] }}</span>
                @if (p.statusNote) {
                  <span skBadge variant="outline">{{ p.statusNote }}</span>
                }
              </div>
              @if (p.brand === 'ftf') {
                <sk-ftf-wordmark [size]="48" />
              }
              <h2 class="text-display-md text-balance">
                <a
                  [routerLink]="p.path"
                  [attr.data-track]="'products-card-' + p.slug"
                  class="after:absolute after:inset-0 hover:underline focus-visible:outline-none"
                  >{{ p.name }}</a
                >
              </h2>
              <p class="text-lg/relaxed text-muted-foreground">{{ p.summary }}</p>
              <ul class="grid gap-2 sm:grid-cols-2">
                @for (h of p.highlights; track h) {
                  <li class="flex items-start gap-2 text-sm text-foreground">
                    <svg [lucideIcon]="icons.check" class="mt-0.5 size-4 shrink-0 text-primary" />
                    {{ h }}
                  </li>
                }
              </ul>
              <span
                aria-hidden="true"
                class="inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-5 text-nav font-medium text-primary-foreground"
              >
                Ürünü İncele <svg [lucideIcon]="icons.arrowRight" class="size-4" />
              </span>
            </div>
            <div class="flex items-center p-6 sm:p-10 lg:pl-0">
              <sk-ftf-mockup class="w-full" view="skor" />
            </div>
          </article>
        }

        <div class="grid gap-6 md:grid-cols-2">
          @for (p of others; track p.slug) {
            <article
              [attr.data-brand]="p.brand"
              class="relative flex flex-col gap-4 rounded-2xl bg-card p-8 shadow-sm ring-1 ring-foreground/[0.06]"
            >
              <span skBadge variant="outline" class="self-start">{{ statusLabel[p.status] }}</span>
              <h2 class="text-display-sm">
                <a [routerLink]="p.path" class="after:absolute after:inset-0 hover:underline">{{
                  p.name
                }}</a>
              </h2>
              <p class="text-muted-foreground">{{ p.tagline }}</p>
            </article>
          }
          <aside
            skReveal
            aria-label="Yakında"
            class="flex flex-col gap-3 rounded-2xl border border-dashed border-foreground/20 p-8 md:col-span-2 md:flex-row md:items-center md:justify-between"
          >
            <div class="flex flex-col gap-2">
              <p class="font-display text-display-sm">Yakında yeni ürünler</p>
              <p class="text-muted-foreground">
                FTF'den öğrendiklerimizle başka sektörlere yönelik ürünler üzerinde çalışıyoruz.
              </p>
            </div>
            <a
              routerLink="/iletisim"
              [queryParams]="{ konu: 'is-birligi' }"
              data-track="products-soon-contact"
              class="inline-flex items-center gap-1.5 self-start font-semibold text-primary hover:underline md:self-center"
            >
              Fikrinizi paylaşın <svg [lucideIcon]="icons.arrowRight" class="size-4" />
            </a>
          </aside>
        </div>
      </div>
    </section>

    @defer (on immediate; hydrate on idle) {
      <div>
        <sk-cta-band
          title="Sizin sektörünüz için ne geliştirebiliriz?"
          text="Sahada çözülmeyi bekleyen bir sorun varsa konuşalım."
          track="products-cta-band"
        />
      </div>
    }
  `,
})
export class ProductsPage {
  protected readonly featured = PRODUCTS.filter((p) => p.featured);
  protected readonly others = PRODUCTS.filter((p) => !p.featured);
  protected readonly statusLabel = STATUS_LABEL;
  protected readonly icons = ICONS;
}
