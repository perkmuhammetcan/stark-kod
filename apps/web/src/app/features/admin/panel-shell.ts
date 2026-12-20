import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { filter, map } from 'rxjs';

import { AuthService } from '../../core/auth/auth.service';
import { Logo } from '../../shared/ui/logo';
import { PanelState } from './data/panel-state';
import { DateRangePicker } from './ui/date-range-picker';
import { PANEL_ICONS } from './ui/format';

const NAV = [
  { path: '/panel', label: 'Genel Bakış', icon: PANEL_ICONS.overview, exact: true },
  { path: '/panel/sayfalar', label: 'Sayfalar', icon: PANEL_ICONS.pages, exact: false },
  { path: '/panel/tiklamalar', label: 'Tıklamalar', icon: PANEL_ICONS.clicks, exact: false },
  { path: '/panel/mesajlar', label: 'Mesajlar', icon: PANEL_ICONS.mail, exact: false },
];

/**
 * Panel düzeni (spec §13): üst bar (gezinme, tema, çıkış) + tek satırlık filtre çubuğu
 * (tarih aralığı + yenile; dataviz: filtreler içeriğin üstünde tek satır). Sakin, yoğun bilgi odaklı.
 * Açık/koyu tema `.dark` sınıfıyla yalnızca panel kapsamına uygulanır.
 * API 403 dönerse içerik yerine "Yetkiniz yok" ekranı gösterilir.
 */
@Component({
  selector: 'sk-panel-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, LucideDynamicIcon, Logo, DateRangePicker],
  providers: [PanelState],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'flex min-h-dvh flex-col bg-background text-foreground',
    '[class.dark]': "state.theme() === 'dark'",
  },
  template: `
    <a
      href="#panel-icerik"
      class="fixed top-3 left-3 z-60 -translate-y-24 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground shadow-lg transition-transform focus-visible:translate-y-0"
      >İçeriğe atla</a
    >

    <header class="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
      <div class="mx-auto flex h-14 max-w-(--container-page) items-center gap-3 px-4 sm:px-6">
        <a
          routerLink="/panel"
          class="flex shrink-0 items-center gap-2.5"
          aria-label="Stark Kod paneli, genel bakış"
        >
          <sk-logo
            variant="mark"
            [tone]="state.theme() === 'dark' ? 'dark' : 'light'"
            [height]="28"
            label=""
          />
          <span class="hidden font-display text-base font-semibold sm:inline">Panel</span>
        </a>

        @if (!auth.forbidden()) {
          <nav aria-label="Panel" class="-mb-px ml-2 flex min-w-0 flex-1 overflow-x-auto">
            <ul class="flex items-stretch gap-1">
              @for (item of nav; track item.path) {
                <li>
                  <a
                    [routerLink]="item.path"
                    routerLinkActive="border-primary text-foreground"
                    [routerLinkActiveOptions]="{ exact: item.exact }"
                    ariaCurrentWhenActive="page"
                    class="flex h-14 items-center gap-2 border-b-2 border-transparent px-2.5 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <svg [lucideIcon]="item.icon" class="size-4" />
                    <span class="hidden md:inline">{{ item.label }}</span>
                    <span class="sr-only md:hidden">{{ item.label }}</span>
                  </a>
                </li>
              }
            </ul>
          </nav>
        } @else {
          <span class="flex-1"></span>
        }

        <div class="flex shrink-0 items-center gap-1">
          <button
            type="button"
            class="inline-flex size-11 cursor-pointer items-center justify-center rounded-lg text-muted-foreground hover:bg-foreground/5 hover:text-foreground"
            [attr.aria-label]="state.theme() === 'dark' ? 'Açık temaya geç' : 'Koyu temaya geç'"
            (click)="state.toggleTheme()"
          >
            <svg [lucideIcon]="state.theme() === 'dark' ? icons.sun : icons.moon" class="size-5" />
          </button>
          <span
            class="hidden max-w-[16ch] truncate px-1 text-sm text-muted-foreground lg:inline"
            [title]="auth.email()"
            >{{ auth.email() }}</span
          >
          <button
            type="button"
            class="inline-flex size-11 cursor-pointer items-center justify-center rounded-lg text-muted-foreground hover:bg-foreground/5 hover:text-foreground"
            aria-label="Çıkış yap"
            (click)="signOut()"
          >
            <svg [lucideIcon]="icons.logout" class="size-5" />
          </button>
        </div>
      </div>
    </header>

    <main
      id="panel-icerik"
      tabindex="-1"
      class="mx-auto w-full max-w-(--container-page) flex-1 px-4 py-5 outline-none sm:px-6 sm:py-6"
    >
      @if (auth.forbidden()) {
        <section
          class="mx-auto mt-12 flex max-w-md flex-col items-center gap-3 text-center"
          aria-labelledby="yetki-baslik"
        >
          <svg [lucideIcon]="icons.forbidden" class="size-10 text-destructive" />
          <h1 id="yetki-baslik" class="text-display-sm">Yetkiniz yok</h1>
          <p class="text-muted-foreground">
            {{ auth.email() }} hesabı panel yöneticisi olarak tanımlı değil. Erişim için Stark Kod
            yöneticisiyle iletişime geçin.
          </p>
          <button
            type="button"
            class="mt-2 inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg border border-foreground/20 px-5 text-sm font-medium hover:bg-foreground/5"
            (click)="signOut()"
          >
            <svg [lucideIcon]="icons.logout" class="size-4" />
            Başka hesapla giriş yap
          </button>
        </section>
      } @else {
        <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h1 class="text-display-sm">{{ title() }}</h1>
          @if (showRange()) {
            <div class="flex items-center gap-2">
              <sk-date-range-picker />
              <button
                type="button"
                class="inline-flex size-11 cursor-pointer items-center justify-center rounded-lg border border-foreground/15 bg-card text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                aria-label="Verileri yenile"
                (click)="state.refresh()"
              >
                <svg [lucideIcon]="icons.refresh" class="size-4" />
              </button>
            </div>
          }
        </div>
        <router-outlet />
      }
    </main>
  `,
})
export class PanelShell {
  protected readonly auth = inject(AuthService);
  protected readonly state = inject(PanelState);
  private readonly router = inject(Router);

  protected readonly nav = NAV;
  protected readonly icons = PANEL_ICONS;

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  private readonly current = computed(() => {
    const path = this.url().split(/[?#]/)[0];
    return NAV.find((n) => n.path === path) ?? NAV[0];
  });
  protected readonly title = computed(() => this.current().label);
  protected readonly showRange = computed(() => this.current().path !== '/panel/mesajlar');

  protected async signOut(): Promise<void> {
    await this.auth.signOut();
    await this.router.navigate(['/panel/giris']);
  }
}
