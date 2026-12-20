import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';

import { RevealDirective } from '../../../core/motion/reveal.directive';
import { Container } from '../../../shared/ui/container';
import { ICONS } from '../../../shared/ui/icons';
import { SectionHeading } from '../../../shared/ui/section-heading';
import { ABOUT, ABOUT_TEKNOPARK, ABOUT_TIMELINE, ABOUT_VALUES } from '../content/about';
import { CtaBand } from '../ui/cta-band';
import { LocationCard } from '../ui/location-card';
import { PageHeader } from '../ui/page-header';

/**
 * Hakkımızda (Stark Kod) — spec §8.2. FTF burada şirketin ürettiği ilk ürün olarak, zaman çizelgesinin
 * bir adımı olarak geçer. Ekip bölümü isteğe bağlı: TODO(STARK) — kurucu bilgileri gelince eklenecek.
 * Zaman çizelgesi referansı: "Steps" (21st.dev/@adit-firdaus/components/steps) — dikey, açıklamalı adımlar.
 */
@Component({
  selector: 'sk-about',
  imports: [
    RouterLink,
    LucideDynamicIcon,
    RevealDirective,
    Container,
    SectionHeading,
    CtaBand,
    LocationCard,
    PageHeader,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sk-page-header
      eyebrow="Hakkımızda"
      title="Stark Kod'u tanıyın"
      [lead]="about.lead"
      [crumbs]="[{ label: 'Hakkımızda' }]"
    />

    <!-- Hikâye -->
    <section aria-labelledby="hikaye" class="py-20 sm:py-28">
      <div skContainer class="grid gap-10 lg:grid-cols-12">
        <h2 id="hikaye" skReveal class="text-display-lg lg:col-span-4">Hikâyemiz</h2>
        <div skReveal [revealDelay]="0.1" class="flex flex-col gap-5 lg:col-span-7 lg:col-start-6">
          @for (p of about.story; track $index) {
            <p class="text-lg/relaxed text-muted-foreground first:text-foreground">{{ p }}</p>
          }
          <a
            routerLink="/urunler/farm-technology-and-finance"
            data-track="about-ftf-link"
            class="inline-flex items-center gap-1.5 self-start font-semibold text-primary hover:underline"
          >
            FTF'yi inceleyin
            <svg [lucideIcon]="icons.arrowRight" class="size-4" />
          </a>
        </div>
      </div>
    </section>

    @defer (on immediate; hydrate on idle) {
      <div>
        <!-- Misyon / vizyon -->
        <section
          aria-label="Misyon ve vizyon"
          class="dark bg-background py-20 text-foreground sm:py-28"
        >
          <div skContainer class="grid gap-6 md:grid-cols-2">
            <div skReveal class="flex flex-col gap-4 rounded-2xl bg-surface p-8 sm:p-10">
              <h2 class="text-sm font-semibold tracking-[0.12em] text-highlight uppercase">
                Misyon
              </h2>
              <p class="text-display-sm text-balance">{{ about.mission }}</p>
            </div>
            <div
              skReveal
              [revealDelay]="0.1"
              class="flex flex-col gap-4 rounded-2xl bg-surface p-8 sm:p-10"
            >
              <h2 class="text-sm font-semibold tracking-[0.12em] text-highlight uppercase">
                Vizyon
              </h2>
              <p class="text-display-sm text-balance">{{ about.vision }}</p>
            </div>
          </div>
        </section>

        <!-- Değerler -->
        <section aria-label="Değerlerimiz" class="py-20 sm:py-28">
          <div skContainer class="flex flex-col gap-12">
            <sk-section-heading skReveal eyebrow="Değerlerimiz" title="Nasıl çalışıyoruz?" />
            <ul skReveal revealStagger=":scope > li" class="grid gap-4 md:grid-cols-3">
              @for (v of values; track v.title) {
                <li
                  class="flex flex-col gap-4 rounded-2xl bg-card p-6 text-card-foreground shadow-sm ring-1 ring-foreground/[0.06] sm:p-8"
                >
                  <span
                    class="grid size-12 place-items-center rounded-xl bg-accent text-accent-foreground"
                  >
                    <svg [lucideIcon]="icons[v.icon]" class="size-6" />
                  </span>
                  <h3 class="text-display-sm">{{ v.title }}</h3>
                  <p class="text-base/relaxed text-muted-foreground">{{ v.text }}</p>
                </li>
              }
            </ul>
          </div>
        </section>

        <!-- Zaman çizelgesi -->
        <section aria-labelledby="yolculuk" class="bg-surface py-20 sm:py-28">
          <div skContainer class="grid gap-12 lg:grid-cols-12">
            <div skReveal class="flex flex-col gap-4 lg:col-span-4">
              <p class="text-sm font-semibold tracking-[0.12em] text-highlight uppercase">
                Yolculuğumuz
              </p>
              <h2 id="yolculuk" class="text-display-lg">Kuruluştan bugüne</h2>
            </div>
            <ol
              skReveal
              revealStagger=":scope > li"
              class="relative flex flex-col gap-10 lg:col-span-7 lg:col-start-6"
            >
              <span
                aria-hidden="true"
                class="absolute top-2 bottom-2 left-2.75 w-px bg-border"
              ></span>
              @for (item of timeline; track item.title; let last = $last) {
                <li class="relative grid grid-cols-[auto_1fr] gap-5">
                  <span
                    aria-hidden="true"
                    class="mt-1 size-6 rounded-full border-4 border-surface"
                    [class]="last ? 'bg-foreground/25' : 'bg-primary'"
                  ></span>
                  <div class="flex flex-col gap-1.5">
                    <span class="text-sm font-semibold tracking-wide text-highlight uppercase">{{
                      item.when
                    }}</span>
                    <h3 class="text-display-sm">{{ item.title }}</h3>
                    <p class="text-base/relaxed text-muted-foreground">{{ item.text }}</p>
                  </div>
                </li>
              }
            </ol>
          </div>
        </section>

        <!-- Teknopark -->
        <section aria-labelledby="konum" class="py-20 sm:py-28">
          <div skContainer class="flex flex-col gap-10">
            <div skReveal class="flex max-w-3xl flex-col gap-4">
              <h2 class="text-display-lg">{{ teknopark.title }}</h2>
              <p class="text-lg/relaxed text-muted-foreground">{{ teknopark.text }}</p>
            </div>
            <sk-location-card skReveal />
          </div>
        </section>

        <sk-cta-band
          title="Birlikte çalışalım"
          text="İş birliği, yatırım ya da kariyer için bize yazın; en kısa sürede dönüş yapalım."
          track="about-cta-band"
        />
      </div>
    }
  `,
})
export class AboutPage {
  protected readonly about = ABOUT;
  protected readonly values = ABOUT_VALUES;
  protected readonly timeline = ABOUT_TIMELINE;
  protected readonly teknopark = ABOUT_TEKNOPARK;
  protected readonly icons = ICONS;
}
