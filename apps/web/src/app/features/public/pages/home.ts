import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';

import { RevealDirective } from '../../../core/motion/reveal.directive';
import { CountUp } from '../../../shared/bits/count-up';
import { MagnetDirective } from '../../../shared/bits/magnet';
import { SplitTextDirective } from '../../../shared/bits/split-text';
import { SpotlightDirective } from '../../../shared/bits/spotlight-card';
import { Threads } from '../../../shared/bits/threads';
import { Badge } from '../../../shared/ui/badge';
import { Button } from '../../../shared/ui/button';
import { Container } from '../../../shared/ui/container';
import { FtfWordmark } from '../../../shared/ui/ftf-wordmark';
import { ICONS } from '../../../shared/ui/icons';
import { SectionHeading } from '../../../shared/ui/section-heading';
import { FTF, FTF_MODULES } from '../content/ftf';
import {
  HOME_ABOUT,
  HOME_CTA,
  HOME_HERO,
  HOME_METRICS,
  HOME_METRICS_READY,
  HOME_PRINCIPLES,
} from '../content/home';
import { CtaBand } from '../ui/cta-band';
import { FtfFlow } from '../ui/ftf-flow';
import { FtfMockup } from '../ui/ftf-mockup';
import { LocationCard } from '../ui/location-card';

/**
 * Ana sayfa — spec §8.1 (header ve footer PageShell'de).
 * Site Stark Kod'undur; FTF bölümleri data-brand="ftf" kapsamındadır ve "Bir Stark Kod ürünü" olarak sunulur.
 *
 * Referanslar (yapı alındı, görünüm proje token'larıyla):
 * - Hero: Effect (21st.dev/community/sites?site=effect.website&section=02-section) — koyu, ortalanmış
 *   başlık + altta güven şeridi; arka plan çizgileri Depot hero'sundaki gibi Threads (React Bits) ile.
 * - FTF vitrini: CodeRabbit (…site=www.coderabbit.ai&section=02-section) — solda metin, sağda ürün önizlemesi.
 */
@Component({
  selector: 'sk-home',
  imports: [
    RouterLink,
    LucideDynamicIcon,
    RevealDirective,
    CountUp,
    MagnetDirective,
    SplitTextDirective,
    SpotlightDirective,
    Threads,
    Badge,
    Button,
    Container,
    FtfWordmark,
    SectionHeading,
    CtaBand,
    FtfFlow,
    FtfMockup,
    LocationCard,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- 2. Hero (Stark Kod) — header şeffaf ve açık renkli üstünde durur (headerTone: dark) -->
    <section
      aria-labelledby="hero-baslik"
      class="dark relative isolate -mt-(--spacing-header) flex min-h-svh flex-col overflow-hidden bg-background pt-(--spacing-header) text-foreground"
    >
      @defer (on idle) {
        <sk-threads class="-z-10 opacity-70" [amplitude]="1.2" [distance]="0.1" />
      }
      <div
        aria-hidden="true"
        class="absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-linear-to-t from-background to-transparent"
      ></div>

      <div
        skContainer
        class="flex flex-1 flex-col items-center justify-center gap-8 py-20 text-center"
      >
        <span skBadge variant="outline" class="border-foreground/25 bg-background/40 backdrop-blur">
          <svg [lucideIcon]="icons.mapPin" />
          {{ hero.eyebrow }}
        </span>
        <h1
          id="hero-baslik"
          skSplitText
          splitType="lines"
          [splitImmediate]="true"
          class="max-w-[18ch] text-display-2xl text-balance"
        >
          {{ hero.title }}
        </h1>
        <p class="max-w-[58ch] text-lg/relaxed text-muted-foreground sm:text-xl/relaxed">
          {{ hero.text }}
        </p>
        <div class="flex flex-col gap-3 sm:flex-row">
          <a
            skButton
            skMagnet
            variant="cta"
            size="lg"
            routerLink="/urunler/farm-technology-and-finance"
            data-track="hero-cta-explore-ftf"
          >
            FTF'yi Keşfedin
            <svg [lucideIcon]="icons.arrowRight" />
          </a>
          <a
            skButton
            variant="outline"
            size="lg"
            routerLink="/iletisim"
            data-track="hero-cta-contact"
          >
            İletişime Geçin
          </a>
        </div>
      </div>

      <a
        href="#biz-kimiz"
        data-track="hero-scroll-hint"
        class="mx-auto mb-8 flex flex-col items-center gap-2 rounded-md p-2 text-xs font-medium tracking-[0.12em] text-muted-foreground uppercase hover:text-foreground"
      >
        Kaydırın
        <svg [lucideIcon]="icons.chevronDown" class="size-5 motion-safe:animate-bounce" />
      </a>
    </section>

    <!-- 3. Güven bandı -->
    <section aria-label="Konum ve ekosistem" class="border-b border-border bg-surface">
      <div
        skContainer
        class="flex flex-col items-center justify-between gap-4 py-6 text-center sm:flex-row sm:text-left"
      >
        <span skBadge variant="brand">
          <svg [lucideIcon]="icons.building" />
          Teknopark İstanbul'da
        </span>
        <p class="text-sm text-muted-foreground">
          Ürünlerimizi Teknopark İstanbul Ar-Ge ekosisteminde geliştiriyoruz.
        </p>
        <!-- TODO(STARK): destekçi / iş ortağı logoları gelince burada <sk-logo-loop> gösterilecek. -->
      </div>
    </section>

    @defer (on immediate; hydrate on idle) {
      <div>
        <!-- 4. Biz kimiz -->
        <section id="biz-kimiz" aria-labelledby="biz-kimiz-baslik" class="py-20 sm:py-28">
          <div skContainer class="grid gap-10 lg:grid-cols-12 lg:items-end">
            <div skReveal class="flex flex-col gap-4 lg:col-span-7">
              <p class="text-sm font-semibold tracking-[0.12em] text-highlight uppercase">
                {{ about.eyebrow }}
              </p>
              <h2 id="biz-kimiz-baslik" class="text-display-lg text-balance">{{ about.title }}</h2>
            </div>
            <div skReveal [revealDelay]="0.1" class="flex flex-col items-start gap-6 lg:col-span-5">
              <p class="text-lg/relaxed text-muted-foreground">{{ about.text }}</p>
              <a skButton variant="link" routerLink="/hakkimizda" data-track="home-about-more">
                Hakkımızda
                <svg [lucideIcon]="icons.arrowRight" />
              </a>
            </div>
          </div>
        </section>

        <!-- 5–6. FTF vitrini + modüller (ürün kapsamı) -->
        <div data-brand="ftf" class="bg-accent/50">
          <section aria-labelledby="ftf-vitrin-baslik" class="py-20 sm:py-28">
            <div skContainer class="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
              <div skReveal class="flex flex-col items-start gap-6">
                <span skBadge variant="brand">Amiral ürünümüz</span>
                <sk-ftf-wordmark [size]="52" />
                <h2 id="ftf-vitrin-baslik" class="text-display-md text-balance">
                  {{ ftf.valueProp }}
                </h2>
                <p class="text-lg/relaxed text-muted-foreground">{{ ftf.intro }}</p>
                <a
                  skButton
                  size="lg"
                  routerLink="/urunler/farm-technology-and-finance"
                  data-track="home-ftf-explore"
                >
                  Ürünü İncele
                  <svg [lucideIcon]="icons.arrowRight" />
                </a>
              </div>
              <figure skReveal="fade-left" class="flex flex-col gap-3">
                <sk-ftf-mockup view="panel" />
                <figcaption class="text-center text-sm text-muted-foreground">
                  FTF tarla ekranının temsili görünümü.
                </figcaption>
              </figure>
            </div>
          </section>

          <section aria-label="FTF özellikleri" class="pb-20 sm:pb-28">
            <div skContainer class="flex flex-col gap-12">
              <sk-section-heading
                skReveal
                eyebrow="FTF özellikleri"
                title="Tek uygulama, altı temel özellik"
                description="Hepsi aynı tarla kaydını kullanır: bilgi bir kez girilir, her kararda işe yarar."
              />
              <ul
                skReveal
                revealStagger=":scope > li"
                class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
              >
                @for (m of modules; track m.id) {
                  <li
                    skSpotlight
                    class="flex flex-col gap-4 overflow-hidden rounded-2xl bg-card p-6 text-card-foreground shadow-sm ring-1 ring-foreground/[0.06] sm:p-8"
                  >
                    <span
                      class="grid size-12 place-items-center rounded-xl bg-accent text-accent-foreground"
                    >
                      <svg [lucideIcon]="icons[m.icon]" class="size-6" />
                    </span>
                    <h3 class="text-display-sm">{{ m.title }}</h3>
                    <p class="text-base/relaxed text-muted-foreground">{{ m.summary }}</p>
                    <a
                      [routerLink]="'/urunler/farm-technology-and-finance'"
                      [fragment]="m.id"
                      [attr.data-track]="'home-module-' + m.id"
                      class="mt-auto inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                    >
                      Ayrıntılar <span class="sr-only">: {{ m.title }}</span>
                      <svg [lucideIcon]="icons.arrowRight" class="size-4" />
                    </a>
                  </li>
                }
              </ul>
            </div>
          </section>
        </div>
      </div>
    }

    @defer (on immediate; hydrate on idle) {
      <div>
        <!-- 7. Nasıl çalışır? -->
        <sk-ftf-flow />

        <!-- 8. Neden Stark Kod? -->
        <section aria-label="Neden Stark Kod?" class="py-20 sm:py-28">
          <div skContainer class="flex flex-col gap-12">
            <sk-section-heading
              skReveal
              eyebrow="Neden Stark Kod?"
              title="Uzun ömürlü yazılım, sahada doğrulanmış ürün"
            />
            <ul
              skReveal
              revealStagger=":scope > li"
              class="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4"
            >
              @for (p of principles; track p.title) {
                <li class="flex flex-col gap-3 border-t border-border pt-6">
                  <svg [lucideIcon]="icons[p.icon]" class="size-6 text-primary" />
                  <h3 class="text-display-sm">{{ p.title }}</h3>
                  <p class="text-base/relaxed text-muted-foreground">{{ p.text }}</p>
                </li>
              }
            </ul>
            @if (metricsReady) {
              <dl class="grid gap-6 rounded-2xl bg-surface p-8 sm:grid-cols-3">
                @for (m of metrics; track m.label) {
                  <div class="flex flex-col-reverse gap-1">
                    <dt class="text-sm text-muted-foreground">{{ m.label }}</dt>
                    <dd class="font-display text-display-lg text-foreground">
                      <sk-count-up [to]="m.value" [suffix]="m.suffix ?? ''" />
                    </dd>
                  </div>
                }
              </dl>
            }
          </div>
        </section>

        <!-- 9. Konum önizlemesi -->
        <section aria-labelledby="konum" class="pb-4">
          <div skContainer>
            <sk-location-card skReveal />
          </div>
        </section>

        <!-- 10. CTA bandı -->
        <div data-brand="ftf">
          <sk-cta-band
            [title]="cta.title"
            [text]="cta.text"
            primaryLabel="Görüşme Talep Edin"
            [primaryQuery]="{ konu: 'ftf-demo' }"
            track="home-cta-band"
          />
        </div>
      </div>
    }
  `,
})
export class HomePage {
  protected readonly hero = HOME_HERO;
  protected readonly about = HOME_ABOUT;
  protected readonly ftf = FTF;
  protected readonly modules = FTF_MODULES;
  protected readonly principles = HOME_PRINCIPLES;
  protected readonly metrics = HOME_METRICS;
  protected readonly metricsReady = HOME_METRICS_READY;
  protected readonly cta = HOME_CTA;
  protected readonly icons = ICONS;
}
