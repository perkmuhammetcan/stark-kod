import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Button } from '../../../shared/ui/button';
import { Container } from '../../../shared/ui/container';

/** 404 — prerender'da dist/browser/404.html olarak da yazılır (Vercel hata sayfası). */
@Component({
  selector: 'sk-not-found',
  imports: [RouterLink, Button, Container],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section skContainer class="flex flex-col items-start justify-center gap-6 py-24 sm:py-32">
      <p class="font-display text-display-2xl text-muted-foreground" aria-hidden="true">404</p>
      <h1 class="text-display-lg">Aradığınız sayfa bulunamadı</h1>
      <p class="max-w-[52ch] text-lg/relaxed text-muted-foreground">
        Bağlantı eskimiş ya da adres yanlış yazılmış olabilir. Ana sayfadan devam edebilir veya bize
        ulaşabilirsiniz.
      </p>
      <div class="flex flex-wrap gap-3">
        <a skButton routerLink="/" data-track="404-home">Ana Sayfaya Dön</a>
        <a skButton variant="outline" routerLink="/iletisim" data-track="404-contact">İletişim</a>
      </div>
    </section>
  `,
})
export class NotFoundPage {}
