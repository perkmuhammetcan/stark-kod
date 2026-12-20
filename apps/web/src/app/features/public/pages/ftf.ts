import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';

import { RevealDirective } from '../../../core/motion/reveal.directive';
import { MagnetDirective } from '../../../shared/bits/magnet';
import { SpotlightDirective } from '../../../shared/bits/spotlight-card';
import { Badge } from '../../../shared/ui/badge';
import { Button } from '../../../shared/ui/button';
import { Container } from '../../../shared/ui/container';
import { FtfWordmark } from '../../../shared/ui/ftf-wordmark';
import { ICONS } from '../../../shared/ui/icons';
import { SectionHeading } from '../../../shared/ui/section-heading';
import {
  FTF,
  FTF_AUDIENCES,
  FTF_DAY,
  FTF_FAQ,
  FTF_GALLERY,
  FTF_MODULES,
  FTF_PRINCIPLES,
  FTF_PROBLEMS,
} from '../content/ftf';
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
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'data-brand': 'ftf', class: 'block' },
  template: `
    <!-- 1. Ürün hero'su -->
    <section aria-labelledby="ftf-baslik" class="overflow-hidden bg-accent/60">
      <div skContainer class="grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-2 lg:gap-16">
        <div class="flex flex-col items-start gap-6">
          <nav aria-label="İçerik yolu" class="text-sm text-muted-foreground">
            <ol class="flex flex-wrap items-center gap-2">
              <li><a routerLink="/" class="hover:text-foreground hover:underline">Ana Sayfa</a></li>
              <li aria-hidden="true">/</li>
              <li>
                <a routerLink="/urunler" class="hover:text-foreground hover:underline"
                  >Ürünlerimiz</a
                >
              </li>
              <li aria-hidden="true">/</li>
              <li><span aria-current="page" class="text-foreground">FTF</span></li>
            </ol>
          </nav>
          <sk-ftf-wordmark [size]="56" />
          <h1 id="ftf-baslik" class="text-display-lg text-balance">{{ ftf.valueProp }}</h1>
          <p class="text-lg/relaxed text-muted-foreground">
            {{ ftf.intro }}
            <a
              routerLink="/hakkimizda"
              class="font-medium text-foreground underline underline-offset-4 hover:text-primary"
              >Stark Kod hakkında</a
            >
          </p>
          <div class="flex flex-col gap-3 sm:flex-row">
            <a
              skButton
              skMagnet
              variant="cta"
              size="lg"
              routerLink="/iletisim"
              [queryParams]="{ konu: 'ftf-demo' }"
              data-track="ftf-cta-demo"
            >
              Demo Talep Et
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
                Uygulamaya Giriş
                <svg [lucideIcon]="icons.external" />
                <span class="sr-only">(FTF web uygulaması, yeni sekmede açılır)</span>
              </a>
            } @else {
              <a skButton variant="outline" size="lg" href="#moduller" data-track="ftf-cta-modules">
                Özellikleri Gör
              </a>
            }
          </div>
        </div>
        <figure class="flex flex-col gap-3">
          <sk-ftf-mockup view="panel" />
          <figcaption class="text-center text-sm text-muted-foreground">Temsili arayüz.</figcaption>
        </figure>
      </div>
    </section>

    <!-- 2. Hangi problemi çözüyor? -->
    <section aria-labelledby="problem" class="py-20 sm:py-28">
      <div skContainer class="flex flex-col gap-12">
        <div skReveal class="flex max-w-3xl flex-col gap-4">
          <p class="text-sm font-semibold tracking-[0.12em] text-highlight uppercase">Problem</p>
          <h2 id="problem" class="text-display-lg text-balance">Hangi problemi çözüyor?</h2>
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
                Özellikler
              </p>
              <h2 id="moduller-baslik" class="text-display-lg">Tek kayıt, altı özellik</h2>
            </div>
            <nav aria-label="Özellikler">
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
                    FTF'nin yaklaşımı
                  </dt>
                  <dd class="text-base/relaxed">{{ m.approach }}</dd>
                </div>
                <div class="flex flex-col gap-1.5">
                  <dt class="text-xs font-semibold tracking-wide text-highlight uppercase">
                    Fayda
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
                  Örnek kullanım
                </p>
                <h2 id="bir-gun" class="text-display-lg">Çiftçinin bir günü</h2>
                <p class="text-lg/relaxed text-muted-foreground">
                  Bütün adımlarda aynı tarla kaydı kullanılır: bilgi bir kez girilir, gün içindeki
                  farklı kararlarda işe yarar.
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
                Yaklaşımımız
              </span>
              <h2 id="yaklasim" class="text-display-sm">Karar her zaman çiftçinin</h2>
              <p class="text-base/relaxed text-muted-foreground">
                Tarımda yanlış bir yönlendirmenin bedelini doğrudan çiftçi öder. Bu yüzden FTF kesin
                hüküm vermez; seçenekleri ve dayandıkları varsayımları gösterir.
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
        <section aria-label="Kimler için?" class="bg-surface py-20 sm:py-28">
          <div skContainer class="flex flex-col gap-12">
            <sk-section-heading skReveal eyebrow="Kimler için?" title="FTF'yi kimler kullanır?" />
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
        <section aria-label="Ekran görüntüleri" class="py-20 sm:py-28">
          <div skContainer class="flex flex-col gap-12">
            <sk-section-heading
              skReveal
              eyebrow="Arayüz"
              title="FTF'ye yakından bakın"
              description="Aşağıdaki görünümler temsilidir; ürün geliştikçe güncellenecektir."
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
              <p class="text-sm font-semibold tracking-[0.12em] text-highlight uppercase">SSS</p>
              <h2 id="sss" class="text-display-lg">Sık sorulan sorular</h2>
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
          title="FTF'yi sahada görün"
          text="Demo talebinizi iletin; ihtiyacınızı dinleyip size uygun bir tanıtım planlayalım."
          primaryLabel="Demo Talep Et"
          [primaryQuery]="{ konu: 'ftf-demo' }"
          track="ftf-cta-demo-bottom"
        />
      </div>
    }
  `,
})
export class FtfPage {
  protected readonly ftf = FTF;
  protected readonly problems = FTF_PROBLEMS;
  protected readonly modules = FTF_MODULES;
  protected readonly audiences = FTF_AUDIENCES;
  protected readonly gallery = FTF_GALLERY;
  protected readonly faq = FTF_FAQ;
  protected readonly day = FTF_DAY;
  protected readonly principles = FTF_PRINCIPLES;
  protected readonly icons = ICONS;
}
