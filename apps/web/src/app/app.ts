import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  afterNextRender,
  inject,
} from '@angular/core';
import { ViewportScroller } from '@angular/common';
import { RouterLink, RouterOutlet } from '@angular/router';

import { AnalyticsService } from './core/analytics/analytics.service';
import { SmoothScrollService } from './core/motion/smooth-scroll.service';
import { SeoService } from './core/seo/seo';
import { Footer } from './layout/footer';
import { Header } from './layout/header';

/**
 * Sayfa iskeleti (PageShell): "İçeriğe atla" bağlantısı + header + içerik + footer.
 * SEO etiketleri rota `data.seo` ile SeoService tarafından yazılır. Panel rotaları Faz 4'te kendi düzenini alacak.
 */
@Component({
  selector: 'sk-root',
  imports: [RouterOutlet, RouterLink, Header, Footer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-h-dvh flex-col' },
  template: `
    <a
      href="#icerik"
      class="fixed top-3 left-3 z-60 -translate-y-24 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground shadow-lg transition-transform focus-visible:translate-y-0"
    >
      İçeriğe atla
    </a>
    <sk-header />
    <main id="icerik" tabindex="-1" class="flex-1 pt-(--spacing-header) outline-none">
      <router-outlet />
    </main>
    <!-- KVKK bilgilendirme bandı (spec §4.4, §14.2): çerez yok, kapatma durumu saklanmaz. -->
    <aside
      aria-label="Gizlilik bilgilendirmesi"
      class="dark border-b border-border bg-background text-sm text-muted-foreground"
    >
      <p class="mx-auto max-w-(--container-page) px-5 py-3 sm:px-8 lg:px-10">
        Bu site çerez kullanmaz; anonim ziyaret istatistikleri tutar.
        <a
          routerLink="/gizlilik"
          data-track="notice-privacy"
          class="font-medium text-foreground underline underline-offset-4 hover:text-primary"
          >Ayrıntılar</a
        >
      </p>
    </aside>
    <sk-footer />
  `,
})
export class App {
  constructor() {
    inject(SeoService).watchRouter(inject(DestroyRef));
    const smoothScroll = inject(SmoothScrollService);
    const viewportScroller = inject(ViewportScroller);
    const analytics = inject(AnalyticsService);
    afterNextRender(() => {
      smoothScroll.init();
      analytics.init();
      // Router çapa kaydırması (window.scrollTo) CSS scroll-margin'i dikkate almaz:
      // hedef, sabit header'ın altında 1rem boşlukla dursun.
      const header = document.querySelector('sk-header');
      viewportScroller.setOffset(() => [0, (header?.getBoundingClientRect().bottom ?? 72) + 16]);
    });
  }
}
