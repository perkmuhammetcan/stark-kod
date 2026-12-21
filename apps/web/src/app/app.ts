import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  afterNextRender,
  inject,
} from '@angular/core';
import { ViewportScroller } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';

import { AnalyticsService } from './core/analytics/analytics.service';
import { LangService } from './core/i18n/i18n';
import { SmoothScrollService } from './core/motion/smooth-scroll.service';
import { SeoService } from './core/seo/seo';
import { Footer } from './layout/footer';
import { Header } from './layout/header';

/**
 * Sayfa iskeleti (PageShell): "İçeriğe atla" bağlantısı + header + içerik + footer.
 * SEO etiketleri rota `data.seo` ile SeoService tarafından yazılır. /panel rotaları kendi düzenini kullanır
 * (PanelShell); orada kamuya açık header, footer ve KVKK bandı gösterilmez.
 */
@Component({
  selector: 'sk-root',
  imports: [RouterOutlet, RouterLink, Header, Footer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-h-dvh flex-col' },
  template: `
    @if (isPanel()) {
      <router-outlet />
    } @else {
      <a
        href="#icerik"
        class="fixed top-3 left-3 z-60 -translate-y-24 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground shadow-lg transition-transform focus-visible:translate-y-0"
      >
        {{ i18n.t('İçeriğe atla', 'Skip to content') }}
      </a>
      <sk-header />
      <main id="icerik" tabindex="-1" class="flex-1 pt-(--spacing-header) outline-none">
        <router-outlet />
      </main>
      <!-- KVKK bilgilendirme bandı (spec §4.4, §14.2): çerez yok, kapatma durumu saklanmaz. -->
      <aside
        [attr.aria-label]="i18n.t('Gizlilik bilgilendirmesi', 'Privacy notice')"
        class="dark border-b border-border bg-background text-sm text-muted-foreground"
      >
        <p class="mx-auto max-w-(--container-page) px-5 py-3 sm:px-8 lg:px-10">
          {{
            i18n.t(
              'Bu site çerez kullanmaz; anonim ziyaret istatistikleri tutar.',
              'This site uses no cookies; it keeps anonymous visit statistics.'
            )
          }}
          <a
            routerLink="/gizlilik"
            data-track="notice-privacy"
            class="font-medium text-foreground underline underline-offset-4 hover:text-primary"
            >{{ i18n.t('Ayrıntılar', 'Details (in Turkish)') }}</a
          >
        </p>
      </aside>
      <sk-footer />
    }
  `,
})
export class App {
  protected readonly i18n = inject(LangService);
  /** /panel ve alt yolları (panel yalnızca istemcide render edilir; ilk değer adres çubuğundan). */
  protected readonly isPanel = toSignal(
    inject(Router).events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map((e) => isPanelPath(e.urlAfterRedirects)),
    ),
    { initialValue: isPanelPath(inject(DOCUMENT).location?.pathname ?? '') },
  );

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

function isPanelPath(url: string): boolean {
  return /^\/panel(?:[/?#]|$)/.test(url);
}
