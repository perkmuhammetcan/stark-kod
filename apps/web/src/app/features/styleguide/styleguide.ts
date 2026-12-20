import { ChangeDetectionStrategy, Component } from '@angular/core';

import { RevealDirective } from '../../core/motion/reveal.directive';
import { CountUp } from '../../shared/bits/count-up';
import { LogoLoop, type LoopItem } from '../../shared/bits/logo-loop';
import { MagnetDirective } from '../../shared/bits/magnet';
import { SplitTextDirective } from '../../shared/bits/split-text';
import { SpotlightDirective } from '../../shared/bits/spotlight-card';
import { Threads } from '../../shared/bits/threads';
import { Badge } from '../../shared/ui/badge';
import { Button, type ButtonVariant } from '../../shared/ui/button';
import { Card } from '../../shared/ui/card';
import { Container } from '../../shared/ui/container';
import { Checkbox, FormField, Input, Textarea } from '../../shared/ui/form-controls';
import { FtfWordmark } from '../../shared/ui/ftf-wordmark';
import { Logo } from '../../shared/ui/logo';
import { SectionHeading } from '../../shared/ui/section-heading';

interface Scope {
  name: string;
  dark: boolean;
  brand: 'stark' | 'ftf';
}

/**
 * Geliştirme yardımcısı: tüm token, bileşen ve efektler (spec §16 Faz 1).
 * Yalnızca dev build'de vardır (bkz. dev-routes.ts); production çıktısına girmez.
 */
@Component({
  selector: 'sk-styleguide',
  imports: [
    Badge,
    Button,
    Card,
    Checkbox,
    Container,
    CountUp,
    FormField,
    FtfWordmark,
    Input,
    Logo,
    LogoLoop,
    MagnetDirective,
    RevealDirective,
    SectionHeading,
    SplitTextDirective,
    SpotlightDirective,
    Textarea,
    Threads,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div skContainer class="flex flex-col gap-20 py-16">
      <sk-section-heading
        [level]="1"
        eyebrow="Faz 1 · yalnızca geliştirme"
        title="Stark Kod tasarım sistemi"
        description="Token'lar, bileşenler ve hareket efektleri; Stark Kod ve FTF kapsamlarında, açık ve koyu yüzeylerde."
      />

      <!-- 1. Renk paletleri -->
      <section class="flex flex-col gap-8" aria-labelledby="sg-colors">
        <h2 id="sg-colors" class="text-display-sm">Renk paletleri</h2>
        @for (palette of palettes; track palette.name) {
          <div class="flex flex-col gap-3">
            <h3 class="font-sans text-sm font-semibold">{{ palette.name }}</h3>
            <ul class="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-11">
              @for (step of palette.steps; track step) {
                <li class="flex flex-col gap-1.5">
                  <span
                    class="h-14 rounded-lg ring-1 ring-foreground/10"
                    [style.background]="'var(--color-' + palette.key + '-' + step + ')'"
                  ></span>
                  <code class="text-xs text-muted-foreground">{{ step }}</code>
                </li>
              }
            </ul>
          </div>
        }
      </section>

      <!-- 2. Tipografi + Türkçe karakter kontrolü -->
      <section class="flex flex-col gap-8" aria-labelledby="sg-type">
        <h2 id="sg-type" class="text-display-sm">Tipografi</h2>
        <div class="flex flex-col gap-4">
          @for (size of displaySizes; track size.cls) {
            <p class="font-display font-bold" [class]="size.cls">
              <code class="mr-3 align-middle font-sans text-xs font-normal text-muted-foreground">{{
                size.label
              }}</code>
              Çiftçiye güç, tarıma değer
            </p>
          }
        </div>
        <div class="grid gap-8 lg:grid-cols-2">
          @for (font of fonts; track font.cls) {
            <div class="flex flex-col gap-2">
              <h3 class="font-sans text-sm font-semibold">{{ font.name }}</h3>
              @for (weight of weights; track weight) {
                <p class="text-xl" [class]="font.cls" [style.font-weight]="weight">
                  <code class="mr-2 font-sans text-xs text-muted-foreground">{{ weight }}</code>
                  ğĞ şŞ ıİ çÇ öÖ üÜ — Işık, Çağrı, Öğün, Şükür
                </p>
              }
            </div>
          }
        </div>
        <p class="max-w-[65ch] text-lg/relaxed text-muted-foreground">
          Gövde metni Inter, 18px / 1.65. Stark Kod, gerçek sektör sorunlarına kalıcı yazılımlar
          geliştirir; ilk ürünümüz Farm Technology And Finance, üreticiyi finansmana ve pazara
          bağlar.
        </p>
      </section>

      <!-- 3. Kapsamlar: bileşenler 4 yüzeyde -->
      <section class="flex flex-col gap-8" aria-labelledby="sg-scopes">
        <h2 id="sg-scopes" class="text-display-sm">Bileşenler · kapsamlar</h2>
        <div class="grid gap-6 xl:grid-cols-2">
          @for (scope of scopes; track scope.name) {
            <div
              class="flex flex-col gap-6 rounded-3xl bg-background p-6 text-foreground ring-1 ring-foreground/10 sm:p-8"
              [class.dark]="scope.dark"
              [attr.data-brand]="scope.brand === 'ftf' ? 'ftf' : null"
            >
              <div class="flex items-center justify-between gap-4">
                @if (scope.brand === 'ftf') {
                  <sk-ftf-wordmark [size]="36" />
                } @else {
                  <sk-logo variant="lockup" [tone]="scope.dark ? 'dark' : 'light'" [height]="34" />
                }
                <span skBadge variant="outline">{{ scope.name }}</span>
              </div>

              <div class="flex flex-wrap items-center gap-3">
                @for (v of variants; track v) {
                  <button skButton [variant]="v" type="button">{{ variantLabels[v] }}</button>
                }
                <button skButton type="button" disabled>Devre dışı</button>
              </div>
              <div class="flex flex-wrap items-center gap-3">
                <button skButton size="sm" type="button">Küçük</button>
                <button skButton size="md" type="button">Orta</button>
                <button skButton size="lg" variant="cta" type="button">Büyük CTA</button>
                <button skButton size="icon" variant="outline" type="button" aria-label="İleri">
                  <svg
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.75"
                    aria-hidden="true"
                  >
                    <path d="M3 8h10m-4-4 4 4-4 4" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                </button>
              </div>
              <div class="flex flex-wrap gap-2">
                <span skBadge>Marka</span>
                <span skBadge variant="neutral">Nötr</span>
                <span skBadge variant="highlight">Vurgu</span>
                <span skBadge variant="outline">Çerçeve</span>
              </div>

              <div class="grid gap-4 sm:grid-cols-2">
                <article skCard skSpotlight [interactive]="true">
                  <h3 class="text-display-sm">Kart</h3>
                  <p class="text-muted-foreground">Fareyle üzerine gelin: spotlight efekti.</p>
                </article>
                <article skCard variant="muted">
                  <p class="text-sm text-muted-foreground">Ölçek</p>
                  <p class="font-display text-display-md font-bold text-highlight">
                    <sk-count-up [to]="12500" suffix="+" />
                  </p>
                </article>
              </div>

              <form class="grid gap-4" (submit)="$event.preventDefault()">
                <sk-form-field
                  label="Ad Soyad"
                  [for]="'sg-name-' + $index"
                  [required]="true"
                  hint="Size nasıl hitap edelim?"
                >
                  <input
                    skInput
                    [id]="'sg-name-' + $index"
                    autocomplete="name"
                    [attr.aria-describedby]="'sg-name-' + $index + '-hint'"
                  />
                </sk-form-field>
                <sk-form-field
                  label="E-posta"
                  [for]="'sg-mail-' + $index"
                  error="Geçerli bir e-posta adresi girin."
                >
                  <input
                    skInput
                    type="email"
                    [id]="'sg-mail-' + $index"
                    aria-invalid="true"
                    [attr.aria-describedby]="'sg-mail-' + $index + '-error'"
                    value="ornek@"
                  />
                </sk-form-field>
                <sk-form-field label="Mesaj" [for]="'sg-msg-' + $index">
                  <textarea skTextarea [id]="'sg-msg-' + $index" rows="3"></textarea>
                </sk-form-field>
                <label class="flex items-start gap-3 text-sm">
                  <input type="checkbox" skCheckbox />
                  <span>KVKK Aydınlatma Metni'ni okudum.</span>
                </label>
              </form>
            </div>
          }
        </div>
      </section>

      <!-- 4. Logolar -->
      <section class="flex flex-col gap-8" aria-labelledby="sg-logos">
        <h2 id="sg-logos" class="text-display-sm">Logolar</h2>
        <div class="grid gap-4 md:grid-cols-2">
          <div
            class="flex flex-wrap items-end gap-8 rounded-2xl bg-card p-8 ring-1 ring-foreground/10"
          >
            <sk-logo variant="full" [height]="96" />
            <sk-logo variant="mark" [height]="56" />
            <sk-logo variant="wordmark" [height]="40" />
            <sk-logo variant="lockup" [height]="40" />
          </div>
          <div class="dark flex flex-wrap items-end gap-8 rounded-2xl bg-background p-8">
            <sk-logo variant="full" tone="dark" [height]="96" />
            <sk-logo variant="mark" tone="dark" [height]="56" />
            <sk-logo variant="wordmark" tone="dark" [height]="40" />
            <sk-logo variant="lockup" tone="dark" [height]="40" />
          </div>
        </div>
      </section>

      <!-- 5. Hareket -->
      <section class="flex flex-col gap-8" aria-labelledby="sg-motion">
        <h2 id="sg-motion" class="text-display-sm">Hareket ve efektler</h2>

        <div
          class="dark relative isolate overflow-hidden rounded-3xl bg-background px-6 py-20 text-foreground sm:px-12"
        >
          <sk-threads color="var(--color-brand-300)" [amplitude]="1.2" />
          <div class="relative flex max-w-2xl flex-col gap-6">
            <span skBadge variant="outline" class="self-start">Threads · SplitText · Magnet</span>
            <p
              skSplitText
              splitType="words"
              class="font-display text-display-xl font-bold text-balance"
            >
              Gerçek sorunlara kalıcı yazılımlar
            </p>
            <div class="flex flex-wrap gap-3">
              <a skButton skMagnet href="#sg-motion">Bize Ulaşın</a>
              <a skButton variant="outline" href="#sg-motion">Ürünlerimiz</a>
            </div>
          </div>
        </div>

        <div
          data-brand="ftf"
          class="dark relative isolate overflow-hidden rounded-3xl bg-background px-6 py-20 text-foreground sm:px-12"
        >
          <sk-threads color="var(--color-ftf-wheat-400)" [amplitude]="0.8" [distance]="0.2" />
          <div class="relative flex max-w-2xl flex-col gap-6">
            <sk-ftf-wordmark [size]="40" />
            <p skSplitText splitType="lines" class="font-display text-display-lg font-bold">
              Tarımı teknoloji ve finansla buluşturuyoruz
            </p>
            <a skButton variant="cta" skMagnet href="#sg-motion" class="self-start"
              >Ürünü keşfedin</a
            >
          </div>
        </div>

        <div class="flex flex-col gap-4 pt-12">
          <h3 class="font-sans text-sm font-semibold">LogoLoop</h3>
          <sk-logo-loop [items]="loopItems" label="Örnek iş ortakları" />
        </div>

        <ul class="grid gap-4 sm:grid-cols-3" skReveal="fade-up" revealStagger="li">
          @for (n of [1, 2, 3]; track n) {
            <li skCard variant="outline">
              <p class="font-semibold">Reveal #{{ n }}</p>
              <p class="text-sm text-muted-foreground">[skReveal] + stagger</p>
            </li>
          }
        </ul>
      </section>
    </div>
  `,
})
export class Styleguide {
  protected readonly palettes = [
    {
      name: 'Brand (#016299)',
      key: 'brand',
      steps: [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950],
    },
    {
      name: 'Navy (#1D333E)',
      key: 'navy',
      steps: [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950],
    },
    { name: 'Cream (#F8F4EB)', key: 'cream', steps: [50, 100, 200, 300] },
    {
      name: 'FTF Forest',
      key: 'ftf-forest',
      steps: [50, 100, 200, 300, 500, 600, 700, 800, 900, 950],
    },
    { name: 'FTF Wheat', key: 'ftf-wheat', steps: [300, 400, 500, 600, 700] },
  ];
  // Tam sınıf adları: Tailwind birleştirilmiş dizeleri tarayamaz.
  protected readonly displaySizes = [
    { label: '2xl', cls: 'text-display-2xl' },
    { label: 'xl', cls: 'text-display-xl' },
    { label: 'lg', cls: 'text-display-lg' },
    { label: 'md', cls: 'text-display-md' },
    { label: 'sm', cls: 'text-display-sm' },
  ];
  protected readonly fonts = [
    { name: 'Outfit Variable — başlıklar', cls: 'font-display' },
    { name: 'Inter Variable — gövde', cls: 'font-sans' },
  ];
  protected readonly weights = [300, 400, 500, 600, 700, 800];
  protected readonly scopes: Scope[] = [
    { name: 'Stark Kod · açık', dark: false, brand: 'stark' },
    { name: 'Stark Kod · koyu', dark: true, brand: 'stark' },
    { name: 'FTF · açık', dark: false, brand: 'ftf' },
    { name: 'FTF · koyu', dark: true, brand: 'ftf' },
  ];
  protected readonly variants: ButtonVariant[] = [
    'primary',
    'secondary',
    'outline',
    'ghost',
    'cta',
    'link',
  ];
  protected readonly variantLabels: Record<ButtonVariant, string> = {
    primary: 'Birincil',
    secondary: 'İkincil',
    outline: 'Çerçeve',
    ghost: 'Hayalet',
    cta: 'CTA',
    link: 'Bağlantı',
  };
  // Örnek veriler — gerçek iş ortağı logoları değildir.
  protected readonly loopItems: LoopItem[] = [
    'Teknopark İstanbul',
    'Kooperatif A',
    'Banka B',
    'Sigorta C',
    'Lojistik D',
  ].map((label) => ({ label }));
}
