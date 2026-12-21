import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';

import { LangService, LocalizePipe } from '../../../core/i18n/i18n';
import { RevealDirective } from '../../../core/motion/reveal.directive';
import { MagnetDirective } from '../../../shared/bits/magnet';
import { SpotlightDirective } from '../../../shared/bits/spotlight-card';
import { Badge } from '../../../shared/ui/badge';
import { Button } from '../../../shared/ui/button';
import { Container } from '../../../shared/ui/container';
import { FtfWordmark } from '../../../shared/ui/ftf-wordmark';
import { ICONS } from '../../../shared/ui/icons';
import { SectionHeading } from '../../../shared/ui/section-heading';
import { FTF, FTF_CONTENT } from '../content/ftf';
import { CtaBand } from '../ui/cta-band';
import { FtfFlow } from '../ui/ftf-flow';
import { FtfMockup } from '../ui/ftf-mockup';

/**
 * FTF ürün sayfası — spec §8.2; içerik iş fikri belgesinden (karar 0008). Tüm sayfa data-brand="ftf" kapsamındadır.
 * FTF bir şirket değil, Stark Kod'un ürünüdür: hero'da "Bir Stark Kod ürünü" ve şirket bağlantısı yer alır.
 * SSS yerel <details> ile: JS'siz çalışır, klavye ve ekran okuyucu desteği tarayıcıdan gelir.
 */
@Component({
  selector: 'sk-ftf-page',
  imports: [
    RouterLink,
    LucideDynamicIcon,
    RevealDirective,
    MagnetDirective,
    SpotlightDirective,
    Badge,
    Button,
    Container,
    FtfWordmark,
    SectionHeading,
    CtaBand,
    FtfFlow,
    FtfMockup,
    LocalizePipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'data-brand': 'ftf', class: 'block' },
  template: `
    <!-- 1. Ürün hero'su -->
    <section aria-labelledby="ftf-baslik" class="overflow-hidden bg-accent/60">
      <div skContainer class="grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-2 lg:gap-16">
        <div class="flex flex-col items-start gap-6">
          <nav
            [attr.aria-label]="t('İçerik yolu', 'Breadcrumb')"
            class="text-sm text-muted-foreground"
          >
            <ol class="flex flex-wrap items-center gap-2">
              <li>
                <a [routerLink]="'/' | loc" class="hover:text-foreground hover:underline">{{
                  t('Ana Sayfa', 'Home')
                }}</a>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <a [routerLink]="'/urunler' | loc" class="hover:text-foreground hover:underline">{{
                  t('Ürünlerimiz', 'Products')
                }}</a>
              </li>
              <li aria-hidden="true">/</li>
              <li><span aria-current="page" class="text-foreground">FTF</span></li>
            </ol>
          </nav>
          <sk-ftf-wordmark [size]="56" />
          <h1 id="ftf-baslik" class="text-display-lg text-balance">{{ text.valueProp }}</h1>
          <p class="text-lg/relaxed text-muted-foreground">
            {{ text.intro }}
            <a
              [routerLink]="'/hakkimizda' | loc"
              class="font-medium text-foreground underline underline-offset-4 hover:text-primary"
              >{{ t('Stark Kod hakkında', 'About Stark Kod') }}</a
            >
          </p>
          <div class="flex flex-col gap-3 sm:flex-row">
            <a
              skButton
              skMagnet
              variant="cta"
              size="lg"
              [routerLink]="'/iletisim' | loc"
              [queryParams]="{ konu: 'ftf-demo' }"
              data-track="ftf-cta-demo"
            >
              {{ t('Demo Talep Et', 'Request a Demo') }}
              <svg [lucideIcon]="icons.arrowRight" />
            </a>
            @if (ftf.appUrl) {
              <a
                skButton
                variant="outline"
                size="lg"
                [href]="ftf.appUrl"
                target="_blank"
                rel="noopener"
                data-track="ftf-cta-app"
              >
                {{ t('Uygulamaya Giriş', 'Open the App') }}
                <svg [lucideIcon]="icons.external" />
                <span class="sr-only">{{
                  t(
                    '(FTF web uygulaması, yeni sekmede açılır)',
                    '(FTF web app in Turkish, opens in a new tab)'
                  )
                }}</span>
              </a>
            } @else {
              <a skButton variant="outline" size="lg" href="#moduller" data-track="ftf-cta-modules">
                {{ t('Özellikleri Gör', 'See the Features') }}
              </a>
            }
          </div>
        </div>
        <figure class="flex flex-col gap-3">
          <sk-ftf-mockup view="panel" />
          <figcaption class="text-center text-sm text-muted-foreground">
            {{ t('Temsili arayüz.', 'Illustrative interface (the app is in Turkish).') }}
          </figcaption>
        </figure>
      </div>
    </section>

    <!-- 2. Hangi problemi çözüyor? -->
    <section aria-labelledby="problem" class="py-20 sm:py-28">
      <div skContainer class="flex flex-col gap-12">
        <div skReveal class="mx-auto flex max-w-3xl flex-col items-center gap-4 text-center">
          <p class="text-sm font-semibold tracking-[0.12em] text-highlight uppercase">Problem</p>
          <h2 id="problem" class="text-display-lg text-balance">
            {{ t('Hangi problemi çözüyor?', 'What problem does it solve?') }}
          </h2>
        </div>
        <div class="grid gap-6 md:grid-cols-2">
          @for (p of problems; track p.label; let i = $index) {
            <article
              skReveal
              [revealDelay]="i * 0.1"
              class="flex flex-col gap-5 rounded-2xl bg-card p-8 shadow-sm ring-1 ring-foreground/[0.06] sm:p-10"
            >
              <span skBadge variant="brand" class="self-start">
                <svg [lucideIcon]="icons[p.icon]" />
                {{ p.label }}
              </span>
              <h3 class="text-display-sm">{{ p.title }}</h3>
              <ul class="flex flex-col gap-3">
                @for (point of p.points; track point) {
                  <li class="flex items-start gap-3 text-base/relaxed text-muted-foreground">
                    <span
                      aria-hidden="true"
                      class="mt-2.5 size-1.5 shrink-0 rounded-full bg-cta"
                    ></span>
                    {{ point }}
                  </li>
                }
              </ul>
            </article>
          }
        </div>
      </div>
    </section>

    <!-- 3. Özellikler (çapa menüsü) -->
    <section id="moduller" aria-labelledby="moduller-baslik" class="bg-surface py-20 sm:py-28">
      <div skContainer class="grid gap-12 lg:grid-cols-12">
        <div class="lg:col-span-4">
          <div class="flex flex-col gap-6 lg:sticky lg:top-[calc(var(--spacing-header)+2rem)]">
            <div class="flex flex-col gap-4">
              <p class="text-sm font-semibold tracking-[0.12em] text-highlight uppercase">
                {{ t('Özellikler', 'Features') }}
              </p>
              <h2 id="moduller-baslik" class="text-display-lg">
                {{ t('Tek kayıt, altı özellik', 'One record, six features') }}
              </h2>
            </div>
            <nav [attr.aria-label]="t('Özellikler', 'Features')">
              <ul class="flex flex-col gap-1 border-l border-border">
                @for (m of modules; track m.id) {
                  <li>
                    <a
                      [href]="'#' + m.id"
                      [attr.data-track]="'ftf-anchor-' + m.id"
                      class="-ml-px block border-l-2 border-transparent py-2 pl-4 text-sm font-medium text-muted-foreground hover:border-primary hover:text-foreground"
                      >{{ m.title }}</a
                    >
                  </li>
                }
              </ul>
            </nav>
          </div>
        </div>
        <div class="flex flex-col gap-6 lg:col-span-8">
          @for (m of modules; track m.id) {
            <article
              [id]="m.id"
              skReveal
              skSpotlight
              class="overflow-hidden rounded-2xl bg-card p-8 shadow-sm ring-1 ring-foreground/[0.06] sm:p-10"
            >
              <div class="mb-6 flex items-center gap-4">
                <span
                  class="grid size-12 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground"
                >
                  <svg [lucideIcon]="icons[m.icon]" class="size-6" />
                </span>
                <h3 class="text-display-sm">{{ m.title }}</h3>
              </div>
              <dl class="grid gap-5 sm:grid-cols-3">
                <div class="flex flex-col gap-1.5">
                  <dt class="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Problem
                  </dt>
                  <dd class="text-base/relaxed">{{ m.problem }}</dd>
                </div>
                <div class="flex flex-col gap-1.5">
                  <dt class="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    {{ approachLabel }}
                  </dt>
                  <dd class="text-base/relaxed">{{ m.approach }}</dd>
                </div>
                <div class="flex flex-col gap-1.5">
                  <dt class="text-xs font-semibold tracking-wide text-highlight uppercase">
                    {{ t('Fayda', 'Benefit') }}
                  </dt>
                  <dd class="text-base/relaxed">{{ m.benefit }}</dd>
                </div>
              </dl>
            </article>
          }
        </div>
      </div>
    </section>

    @defer (on immediate; hydrate on idle) {
      <div>
        <!-- 4. Nasıl çalışır? -->
        <sk-ftf-flow headingId="ftf-akis" />

        <!-- 5. Çiftçinin bir günü + yaklaşımımız -->
        <section aria-labelledby="bir-gun" class="py-20 sm:py-28">
          <div skContainer class="grid gap-12 lg:grid-cols-12">
            <div class="flex flex-col gap-8 lg:col-span-7">
              <div skReveal class="flex flex-col gap-4">
                <p class="text-sm font-semibold tracking-[0.12em] text-highlight uppercase">
                  {{ t('Örnek kullanım', 'Example use') }}
                </p>
                <h2 id="bir-gun" class="text-display-lg">
                  {{ t('Çiftçinin bir günü', "A farmer's day") }}
                </h2>
                <p class="text-lg/relaxed text-muted-foreground">
                  {{
                    t(
                      'Bütün adımlarda aynı tarla kaydı kullanılır: bilgi bir kez girilir, gün içindeki farklı kararlarda işe yarar.',
                      'Every step uses the same field record: information is entered once and helps with different decisions throughout the day.'
                    )
                  }}
                </p>
              </div>
              <ol skReveal revealStagger=":scope > li" class="flex flex-col gap-4">
                @for (d of day; track d.time) {
                  <li class="flex items-start gap-4 rounded-2xl bg-accent/60 p-5 sm:p-6">
                    <span
                      class="grid size-11 shrink-0 place-items-center rounded-xl bg-card text-primary"
                    >
                      <svg [lucideIcon]="icons[d.icon]" class="size-5" />
                    </span>
                    <div class="flex flex-col gap-1">
                      <h3 class="font-display text-lg font-bold">{{ d.time }}</h3>
                      <p class="text-base/relaxed text-muted-foreground">{{ d.text }}</p>
                    </div>
                  </li>
                }
              </ol>
            </div>
            <aside
              skReveal
              aria-labelledby="yaklasim"
              class="flex flex-col gap-6 self-start rounded-2xl bg-card p-8 shadow-sm ring-1 ring-foreground/[0.06] sm:p-10 lg:col-span-5"
            >
              <span skBadge variant="brand" class="self-start">
                <svg [lucideIcon]="icons.shield" />
                {{ t('Yaklaşımımız', 'Our approach') }}
              </span>
              <h2 id="yaklasim" class="text-display-sm">
                {{ t('Karar her zaman çiftçinin', 'The farmer always decides') }}
              </h2>
              <p class="text-base/relaxed text-muted-foreground">
                {{
                  t(
                    'Tarımda yanlış bir yönlendirmenin bedelini doğrudan çiftçi öder. Bu yüzden FTF kesin hüküm vermez; seçenekleri ve dayandıkları varsayımları gösterir.',
                    'In farming, the farmer pays directly for bad guidance. That is why FTF does not hand down verdicts; it shows the options and the assumptions behind them.'
                  )
                }}
              </p>
              <ul class="flex flex-col gap-3">
                @for (p of principles; track p) {
                  <li class="flex items-start gap-3 text-base/relaxed">
                    <svg [lucideIcon]="icons.check" class="mt-1 size-5 shrink-0 text-primary" />
                    {{ p }}
                  </li>
                }
              </ul>
            </aside>
          </div>
        </section>

        <!-- 6. Kimler için? -->
        <section
          [attr.aria-label]="t('Kimler için?', 'Who is it for?')"
          class="bg-surface py-20 sm:py-28"
        >
          <div skContainer class="flex flex-col gap-12">
            <sk-section-heading
              skReveal
              align="center"
              [eyebrow]="t('Kimler için?', 'Who is it for?')"
              [title]="audienceTitle"
            />
            <ul skReveal revealStagger=":scope > li" class="grid gap-4 sm:grid-cols-2">
              @for (a of audiences; track a.title) {
                <li class="flex flex-col gap-3 rounded-2xl bg-accent/60 p-6">
                  <svg [lucideIcon]="icons[a.icon]" class="size-7 text-primary" />
                  <h3 class="text-display-sm">{{ a.title }}</h3>
                  <p class="text-base/relaxed text-muted-foreground">{{ a.text }}</p>
                </li>
              }
            </ul>
          </div>
        </section>

        <!-- 7. Galeri -->
        <section [attr.aria-label]="t('Ekran görüntüleri', 'Screens')" class="py-20 sm:py-28">
          <div skContainer class="flex flex-col gap-12">
            <sk-section-heading
              skReveal
              align="center"
              [eyebrow]="t('Arayüz', 'Interface')"
              [title]="galleryTitle"
              [description]="
                t(
                  'Aşağıdaki görünümler temsilidir; ürün geliştikçe güncellenecektir.',
                  'The views below are illustrative and shown in Turkish, the language of the app; they will be updated as the product evolves.'
                )
              "
            />
            <ul skReveal revealStagger=":scope > li" class="grid gap-6 md:grid-cols-3">
              @for (g of gallery; track g.id) {
                <li>
                  <figure class="flex flex-col gap-3">
                    <sk-ftf-mockup [view]="g.id" />
                    <figcaption class="flex flex-col gap-0.5">
                      <span class="font-semibold">{{ g.title }}</span>
                      <span class="text-sm text-muted-foreground">{{ g.caption }}</span>
                    </figcaption>
                  </figure>
                </li>
              }
            </ul>
          </div>
        </section>

        <!-- 8. SSS -->
        <section aria-labelledby="sss" class="bg-surface py-20 sm:py-28">
          <div skContainer class="grid gap-12 lg:grid-cols-12">
            <div skReveal class="flex flex-col gap-4 lg:col-span-4">
              <p class="text-sm font-semibold tracking-[0.12em] text-highlight uppercase">
                {{ t('SSS', 'FAQ') }}
              </p>
              <h2 id="sss" class="text-display-lg">
                {{ t('Sık sorulan sorular', 'Frequently asked questions') }}
              </h2>
            </div>
            <div class="flex flex-col divide-y divide-border border-y border-border lg:col-span-8">
              @for (f of faq; track f.q) {
                <details class="group py-2">
                  <summary
                    class="flex cursor-pointer list-none items-center justify-between gap-4 rounded-md py-4 text-lg font-semibold focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden"
                  >
                    {{ f.q }}
                    <svg
                      [lucideIcon]="icons.chevronDown"
                      class="size-5 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180"
                    />
                  </summary>
                  <p class="pb-5 text-base/relaxed text-muted-foreground">{{ f.a }}</p>
                </details>
              }
            </div>
          </div>
        </section>

        <!-- 9. Demo talebi -->
        <sk-cta-band
          [title]="ctaTitle"
          [text]="
            t(
              'Demo talebinizi iletin; ihtiyacınızı dinleyip size uygun bir tanıtım planlayalım.',
              'Send us your demo request; we will listen to your needs and plan a demo that suits you.'
            )
          "
          [primaryLabel]="t('Demo Talep Et', 'Request a Demo')"
          [primaryQuery]="{ konu: 'ftf-demo' }"
          track="ftf-cta-demo-bottom"
        />
      </div>
    }
  `,
})
export class FtfPage {
  private readonly i18n = inject(LangService);
  private readonly c = this.i18n.pick(FTF_CONTENT);
  /** Dilden bağımsız alanlar (appUrl vb.). */
  protected readonly ftf = FTF;
  protected readonly text = this.c.text;
  protected readonly problems = this.c.problems;
  protected readonly modules = this.c.modules;
  protected readonly audiences = this.c.audiences;
  protected readonly gallery = this.c.gallery;
  protected readonly faq = this.c.faq;
  protected readonly day = this.c.day;
  protected readonly principles = this.c.principles;
  protected readonly t = (tr: string, en: string) => this.i18n.t(tr, en);
  // Kesme işareti içeren metinler şablon özniteliğine değil buraya yazılır.
  protected readonly approachLabel = this.t("FTF'nin yaklaşımı", "FTF's approach");
  protected readonly audienceTitle = this.t("FTF'yi kimler kullanır?", 'Who uses FTF?');
  protected readonly ctaTitle = this.t("FTF'yi sahada görün", 'See FTF in the field');
  protected readonly galleryTitle = this.t("FTF'ye yakından bakın", 'A closer look at FTF');
  protected readonly icons = ICONS;
}
