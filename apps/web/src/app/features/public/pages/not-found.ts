import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { LangService, LocalizePipe } from '../../../core/i18n/i18n';
import { Button } from '../../../shared/ui/button';
import { Container } from '../../../shared/ui/container';

/** 404 — prerender'da dist/browser/404.html olarak da yazılır (Vercel hata sayfası). */
@Component({
  selector: 'sk-not-found',
  imports: [RouterLink, Button, Container, LocalizePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section skContainer class="flex flex-col items-start justify-center gap-6 py-24 sm:py-32">
      <p class="font-display text-display-2xl text-muted-foreground" aria-hidden="true">404</p>
      <h1 class="text-display-lg">
        {{ t('Aradığınız sayfa bulunamadı', 'The page you are looking for was not found') }}
      </h1>
      <p class="max-w-[52ch] text-lg/relaxed text-muted-foreground">
        {{
          t(
            'Bağlantı eskimiş ya da adres yanlış yazılmış olabilir. Ana sayfadan devam edebilir veya bize ulaşabilirsiniz.',
            'The link may be out of date or the address may be mistyped. You can continue from the home page or get in touch with us.'
          )
        }}
      </p>
      <div class="flex flex-wrap gap-3">
        <a skButton [routerLink]="'/' | loc" data-track="404-home">{{
          t('Ana Sayfaya Dön', 'Back to Home')
        }}</a>
        <a skButton variant="outline" [routerLink]="'/iletisim' | loc" data-track="404-contact">{{
          t('İletişim', 'Contact')
        }}</a>
      </div>
    </section>
  `,
})
export class NotFoundPage {
  private readonly i18n = inject(LangService);
  protected readonly t = (tr: string, en: string) => this.i18n.t(tr, en);
}
