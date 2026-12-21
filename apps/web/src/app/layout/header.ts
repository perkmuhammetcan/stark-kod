import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  ActivatedRouteSnapshot,
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
} from '@angular/router';
import { filter, map } from 'rxjs';

import { Button } from '../shared/ui/button';
import { Logo } from '../shared/ui/logo';
import { MagnetDirective } from '../shared/bits/magnet';
import { MobileMenu } from './mobile-menu';
import { LangService, LocalizePipe, alternatesOf } from '../core/i18n/i18n';
import { contactCta, mainNav } from './navigation';

/**
 * Site header — spec §8.1 (1).
 * Port: "Navbar with Dropdowns" (shadcnblocks.com, 21st.dev/@shadcnblockscom/components/shadcnblocks-com-navbar1, MIT)
 * — yapı korunarak Angular + Tailwind + proje token'larına uyarlandı; mobil yan panel yerine tam ekran menü (MobileMenu).
 *
 * - Kaydırınca küçülür: yalnızca transform (arka plan katmanı scaleY, içerik translateY, logo scale).
 * - Rota verisi `headerTone: 'dark'` ise sayfanın en üstünde şeffaf + açık renkli (koyu hero üzerinde).
 */
@Component({
  selector: 'sk-header',
  imports: [RouterLink, RouterLinkActive, Button, Logo, MagnetDirective, MobileMenu, LocalizePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'fixed inset-x-0 top-0 z-50 block',
    '[class.dark]': 'overDark()',
    '(document:keydown.escape)': 'closeDropdown(true)',
    '(document:click)': 'onDocumentClick($event)',
  },
  template: `
    <!-- Arka plan katmanı: kaydırınca görünür ve dikeyde küçülür (transform) -->
    <div
      aria-hidden="true"
      class="absolute inset-x-0 top-0 h-(--spacing-header) origin-top border-b bg-background/85 backdrop-blur-md backdrop-saturate-150 transition-[opacity,transform,border-color] duration-500 ease-out-expo"
      [class.opacity-0]="!scrolled()"
      [class.border-transparent]="!scrolled()"
      [class.border-border]="scrolled()"
      [style.transform]="scrolled() ? 'scaleY(' + compactScale + ')' : 'none'"
    ></div>

    <div
      class="relative z-50 mx-auto flex h-(--spacing-header) w-full max-w-(--container-page) items-center justify-between gap-6 px-5 text-foreground transition-transform duration-500 ease-out-expo sm:px-8 lg:px-10"
      [style.transform]="scrolled() ? 'translateY(' + compactShift + 'px)' : 'none'"
    >
      <a
        [routerLink]="'/' | loc"
        class="-m-1 rounded-md p-1 transition-transform duration-500 ease-out-expo"
        [style.transform]="scrolled() ? 'scale(0.86)' : 'none'"
        style="transform-origin: left center"
        [attr.aria-label]="i18n.t('Stark Kod — ana sayfa', 'Stark Kod — home')"
        data-track="header-logo"
      >
        <sk-logo variant="lockup" [tone]="overDark() ? 'dark' : 'light'" [height]="38" label="" />
      </a>

      <!-- Masaüstü menü -->
      <nav [attr.aria-label]="i18n.t('Ana menü', 'Main menu')" class="hidden lg:block">
        <ul class="flex items-center gap-1">
          @for (item of nav(); track item.path) {
            <li class="relative">
              @if (item.children) {
                <div
                  #dropdownRoot
                  (pointerenter)="onPointer($event, true)"
                  (pointerleave)="onPointer($event, false)"
                  (focusout)="onFocusOut($event)"
                >
                  <button
                    #dropdownTrigger
                    type="button"
                    class="group inline-flex h-10 cursor-pointer items-center gap-1 rounded-md px-3.5 text-nav font-medium text-foreground/80 transition-colors hover:text-foreground"
                    [class.text-foreground]="productsActive()"
                    [attr.aria-expanded]="dropdownOpen()"
                    aria-controls="nav-products-menu"
                    [attr.data-track]="item.track"
                    (click)="toggleDropdown()"
                  >
                    {{ item.label }}
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 16 16"
                      class="size-3.5 transition-transform duration-300"
                      [class.rotate-180]="dropdownOpen()"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.75"
                    >
                      <path d="m4 6 4 4 4-4" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                  </button>

                  <div
                    id="nav-products-menu"
                    class="absolute top-full left-1/2 w-88 -translate-x-1/2 pt-3 transition-[opacity,transform] duration-200 ease-out-quart"
                    [class.pointer-events-none]="!dropdownOpen()"
                    [class.opacity-0]="!dropdownOpen()"
                    [class.-translate-y-1]="!dropdownOpen()"
                    [attr.inert]="dropdownOpen() ? null : ''"
                  >
                    <ul
                      class="rounded-xl bg-popover p-2 text-popover-foreground shadow-lg ring-1 ring-foreground/10"
                    >
                      @for (child of item.children; track child.path + child.label) {
                        <li>
                          <a
                            class="flex flex-col gap-1 rounded-lg p-3 transition-colors hover:bg-accent focus-visible:bg-accent"
                            [routerLink]="child.path"
                            routerLinkActive="bg-accent"
                            [routerLinkActiveOptions]="{ exact: !!child.exact }"
                            ariaCurrentWhenActive="page"
                            [attr.data-track]="child.track"
                            (click)="closeDropdown()"
                          >
                            <span class="text-sm font-semibold">{{ child.label }}</span>
                            @if (child.description) {
                              <span class="text-sm/snug text-muted-foreground">{{
                                child.description
                              }}</span>
                            }
                          </a>
                        </li>
                      }
                    </ul>
                  </div>
                </div>
              } @else {
                <a
                  class="group relative inline-flex h-10 items-center rounded-md px-3.5 text-nav font-medium text-foreground/80 transition-colors hover:text-foreground aria-[current=page]:text-foreground"
                  [routerLink]="item.path"
                  routerLinkActive
                  [routerLinkActiveOptions]="{ exact: !!item.exact }"
                  ariaCurrentWhenActive="page"
                  [attr.data-track]="item.track"
                >
                  {{ item.label }}
                  <span
                    aria-hidden="true"
                    class="absolute inset-x-3.5 -bottom-0.5 h-0.5 origin-left scale-x-0 rounded-full bg-primary transition-transform duration-300 ease-out-expo group-aria-[current=page]:scale-x-100"
                  ></span>
                </a>
              }
            </li>
          }
        </ul>
      </nav>

      <div class="flex items-center gap-2">
        <!-- Dil değiştirici (karar 0013): aynı sayfanın öteki dildeki karşılığına gider. -->
        <a
          class="inline-flex h-11 min-w-11 items-center justify-center rounded-lg px-2 text-sm font-semibold text-foreground/80 transition-colors hover:bg-foreground/5 hover:text-foreground"
          [routerLink]="switchPath()"
          [attr.hreflang]="i18n.lang() === 'en' ? 'tr' : 'en'"
          [attr.lang]="i18n.lang() === 'en' ? 'tr' : 'en'"
          [attr.aria-label]="i18n.lang() === 'en' ? 'Türkçe sürüm' : 'English version'"
          data-track="header-lang"
          >{{ i18n.lang() === 'en' ? 'TR' : 'EN' }}</a
        >
        <a
          skButton
          skMagnet
          size="md"
          class="hidden sm:inline-flex"
          [routerLink]="cta().path"
          [attr.data-track]="cta().track"
        >
          {{ cta().label }}
        </a>
        <button
          #menuButton
          type="button"
          class="relative grid size-11 cursor-pointer place-items-center rounded-lg text-foreground transition-colors hover:bg-foreground/5 lg:hidden"
          [attr.aria-expanded]="mobileOpen()"
          aria-controls="mobile-menu"
          [attr.aria-label]="
            mobileOpen() ? i18n.t('Menüyü kapat', 'Close menu') : i18n.t('Menüyü aç', 'Open menu')
          "
          data-track="header-menu-toggle"
          (click)="mobileOpen.set(!mobileOpen())"
        >
          <span aria-hidden="true" class="relative block h-3.5 w-5.5">
            <span
              class="absolute inset-x-0 top-0 h-0.5 rounded-full bg-current transition-transform duration-500 ease-out-expo"
              [style.transform]="mobileOpen() ? 'translateY(6px) rotate(45deg)' : 'none'"
            ></span>
            <span
              class="absolute inset-x-0 top-1.5 h-0.5 rounded-full bg-current transition-[opacity,transform] duration-300"
              [class.opacity-0]="mobileOpen()"
              [class.scale-x-0]="mobileOpen()"
            ></span>
            <span
              class="absolute inset-x-0 top-3 h-0.5 rounded-full bg-current transition-transform duration-500 ease-out-expo"
              [style.transform]="mobileOpen() ? 'translateY(-6px) rotate(-45deg)' : 'none'"
            ></span>
          </span>
        </button>
      </div>
    </div>

    <sk-mobile-menu [(open)]="mobileOpen" [returnFocus]="menuButton" />
  `,
})
export class Header {
  protected readonly i18n = inject(LangService);
  protected readonly nav = computed(() => mainNav(this.i18n.lang()));
  protected readonly cta = computed(() => contactCta(this.i18n.lang()));
  protected readonly compactScale = 0.84; // 72px → ~60px
  protected readonly compactShift = -6;

  private readonly router = inject(Router);
  private readonly dropdownRoot = viewChild<ElementRef<HTMLElement>>('dropdownRoot');
  private readonly dropdownTrigger = viewChild<ElementRef<HTMLButtonElement>>('dropdownTrigger');

  protected readonly scrolled = signal(false);
  protected readonly dropdownOpen = signal(false);
  protected readonly mobileOpen = signal(false);

  // Her NavigationEnd yeni bir nesne üretir: ilk gezinmede URL değişmese de ('/' → '/')
  // rota verisine bağlı hesaplamalar (headerTone) yeniden çalışır.
  private readonly navEnd = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => ({ url: e.urlAfterRedirects })),
    ),
    { initialValue: { url: this.initialUrl() } },
  );
  private readonly url = computed(() => this.navEnd().url);

  /**
   * İlk gezinme bitmeden router.url hâlâ '/' döner; hidrasyon sırasında dil değiştirici yanlış
   * sayfaya (ör. /hakkimizda yerine /en) bağlanmasın diye adres sayfanın kendisinden okunur.
   */
  private initialUrl(): string {
    if (this.router.navigated) return this.router.url;
    const loc = inject(DOCUMENT).location;
    return loc ? loc.pathname + loc.search : this.router.url;
  }

  private readonly headerTone = computed(() => {
    this.navEnd(); // her gezinmede yeniden hesapla
    let snap: ActivatedRouteSnapshot | null = this.router.routerState.snapshot.root;
    let tone: unknown;
    while (snap) {
      tone = snap.data['headerTone'] ?? tone;
      snap = snap.firstChild;
    }
    return tone === 'dark' ? 'dark' : 'light';
  });

  /** Koyu hero üzerinde ve henüz kaydırılmamışken (mobil menü açıkken de koyu). */
  protected readonly overDark = computed(
    () => this.mobileOpen() || (this.headerTone() === 'dark' && !this.scrolled()),
  );

  protected readonly productsActive = computed(() => /^\/(en\/products|urunler)/.test(this.url()));

  /** Öteki dildeki karşılık; yoksa (ör. /kvkk) o dilin ana sayfası. */
  protected readonly switchPath = computed(() => {
    const alt = alternatesOf(this.url());
    return this.i18n.lang() === 'en' ? alt.tr : (alt.en ?? '/en');
  });

  private hoverTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      let frame = 0;
      const update = () => {
        frame = 0;
        this.scrolled.set(window.scrollY > 16);
      };
      const onScroll = () => {
        if (!frame) frame = requestAnimationFrame(update);
      };
      update();
      window.addEventListener('scroll', onScroll, { passive: true });
      destroyRef.onDestroy(() => {
        window.removeEventListener('scroll', onScroll);
        cancelAnimationFrame(frame);
        clearTimeout(this.hoverTimer);
      });
    });

    this.router.events
      .pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        this.dropdownOpen.set(false);
        this.mobileOpen.set(false);
      });
  }

  protected toggleDropdown(): void {
    this.dropdownOpen.update((v) => !v);
  }

  protected closeDropdown(restoreFocus = false): void {
    if (!this.dropdownOpen()) return;
    this.dropdownOpen.set(false);
    if (restoreFocus) this.dropdownTrigger()?.nativeElement.focus();
  }

  /** Fare ile hover'da aç/kapa (dokunmatikte yalnızca tıklama). Kısa gecikme, istemsiz kapanmayı önler. */
  protected onPointer(event: PointerEvent, enter: boolean): void {
    if (event.pointerType !== 'mouse') return;
    clearTimeout(this.hoverTimer);
    this.hoverTimer = setTimeout(() => this.dropdownOpen.set(enter), enter ? 60 : 180);
  }

  protected onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (next && this.dropdownRoot()?.nativeElement.contains(next)) return;
    this.dropdownOpen.set(false);
  }

  protected onDocumentClick(event: MouseEvent): void {
    if (!this.dropdownOpen()) return;
    if (!this.dropdownRoot()?.nativeElement.contains(event.target as Node))
      this.dropdownOpen.set(false);
  }
}
