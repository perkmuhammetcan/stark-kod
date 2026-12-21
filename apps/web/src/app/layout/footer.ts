import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { LangService, LocalizePipe } from '../core/i18n/i18n';
import { COMPANY, COMPANY_TEXT } from '../features/public/content/company';
import { Container } from '../shared/ui/container';
import { Logo } from '../shared/ui/logo';
import { legalNav, mainNav } from './navigation';

/**
 * Site footer — spec §8.1 (1).
 * Port: "Agency Footer" (shadcnspace.com, 21st.dev/@shadcnspace/components/footer-01, MIT)
 * — marka sütunu + site haritası / ürünler / iletişim sütunları + alt telif satırı yapısı alındı;
 * görünüm koyu (navy) zemine ve proje token'larına uyarlandı. Bilinmeyen iletişim bilgileri gösterilmez.
 */
@Component({
  selector: 'sk-footer',
  imports: [RouterLink, Container, Logo, LocalizePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'dark block bg-background text-foreground' },
  template: `
    <div skContainer class="grid gap-12 py-16 md:grid-cols-12 md:gap-8 lg:py-20">
      <div class="flex flex-col gap-5 md:col-span-5">
        <a
          [routerLink]="'/' | loc"
          class="-m-1 self-start rounded-md p-1"
          [attr.aria-label]="i18n.t('Stark Kod — ana sayfa', 'Stark Kod — home')"
          data-track="footer-logo"
        >
          <sk-logo variant="lockup" tone="dark" [height]="40" label="" />
        </a>
        <p class="max-w-sm text-sm/relaxed text-muted-foreground">
          {{ i18n.pick(companyText).shortDescription }}
        </p>
      </div>

      <nav [attr.aria-label]="i18n.t('Site haritası', 'Sitemap')" class="md:col-span-2">
        <h2 class="mb-4 font-sans text-sm font-semibold text-foreground">
          {{ i18n.t('Site haritası', 'Sitemap') }}
        </h2>
        <ul class="flex flex-col gap-1">
          @for (item of siteLinks(); track item.path) {
            <li>
              <a
                [routerLink]="item.path"
                [attr.data-track]="'footer-' + item.track"
                [class]="linkClass"
                >{{ item.label }}</a
              >
            </li>
          }
        </ul>
      </nav>

      <nav [attr.aria-label]="i18n.t('Ürünler', 'Products')" class="md:col-span-2">
        <h2 class="mb-4 font-sans text-sm font-semibold text-foreground">
          {{ i18n.t('Ürünler', 'Products') }}
        </h2>
        <ul class="flex flex-col gap-1">
          @for (item of productLinks(); track item.path + item.label) {
            <li>
              <a
                [routerLink]="item.path"
                [attr.data-track]="'footer-' + item.track"
                [class]="linkClass"
                >{{ item.label }}</a
              >
            </li>
          }
        </ul>
      </nav>

      <div class="md:col-span-3">
        <h2 class="mb-4 font-sans text-sm font-semibold text-foreground">
          {{ i18n.t('İletişim', 'Contact') }}
        </h2>
        <address class="flex flex-col gap-2 text-sm/relaxed text-muted-foreground not-italic">
          <span>{{ company.address.full }}</span>
          @if (company.email) {
            <a [href]="'mailto:' + company.email" [class]="linkClass" data-track="footer-email">{{
              company.email
            }}</a>
          }
          @if (company.phone) {
            <a [href]="'tel:' + company.phone" [class]="linkClass" data-track="footer-phone">{{
              company.phone
            }}</a>
          }
          @for (s of company.socials; track s.href) {
            <a
              [href]="s.href"
              target="_blank"
              rel="noopener me"
              [class]="linkClass"
              [attr.data-track]="'footer-social-' + s.label.toLowerCase()"
              >{{ s.label
              }}<span class="sr-only">
                {{ i18n.t('(yeni sekmede açılır)', '(opens in a new tab)') }}</span
              ></a
            >
          }
          <a
            [routerLink]="'/iletisim' | loc"
            [class]="linkClass + ' font-medium text-primary'"
            data-track="footer-contact"
          >
            {{ i18n.t('İletişim formu', 'Contact form') }} →
          </a>
        </address>
      </div>
    </div>

    <div class="border-t border-border">
      <div
        skContainer
        class="flex flex-col gap-4 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between"
      >
        <p>
          © {{ year }} {{ company.legalName ?? company.name }}.
          {{ i18n.t('Tüm hakları saklıdır.', 'All rights reserved.') }}
        </p>
        <ul class="flex flex-wrap gap-x-6">
          @for (link of legal(); track link.path) {
            <li>
              <a [routerLink]="link.path" [attr.data-track]="link.track" [class]="linkClass">{{
                link.label
              }}</a>
            </li>
          }
        </ul>
      </div>
    </div>
  `,
})
export class Footer {
  protected readonly i18n = inject(LangService);
  protected readonly company = COMPANY;
  protected readonly companyText = COMPANY_TEXT;
  protected readonly legal = computed(() => legalNav(this.i18n.lang()));
  protected readonly year = new Date().getFullYear();
  protected readonly siteLinks = computed(() =>
    mainNav(this.i18n.lang()).filter((n) => !n.children),
  );
  protected readonly productLinks = computed(
    () => mainNav(this.i18n.lang()).find((n) => n.children)?.children ?? [],
  );
  // min-h-11: dokunma hedefi ≥ 44px
  protected readonly linkClass =
    'inline-flex min-h-11 items-center text-sm text-muted-foreground transition-colors hover:text-foreground md:min-h-9';
}
