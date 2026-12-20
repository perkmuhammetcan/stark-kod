import { ChangeDetectionStrategy, Component, afterNextRender, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { SmoothScrollService } from './core/motion/smooth-scroll.service';
import { Footer } from './layout/footer';
import { Header } from './layout/header';

/**
 * Sayfa iskeleti (PageShell): "İçeriğe atla" bağlantısı + header + içerik + footer.
 * Panel rotaları Faz 4'te kendi düzenini alacak.
 */
@Component({
  selector: 'sk-root',
  imports: [RouterOutlet, Header, Footer],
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
    <sk-footer />
  `,
})
export class App {
  constructor() {
    const smoothScroll = inject(SmoothScrollService);
    afterNextRender(() => smoothScroll.init());
  }
}
