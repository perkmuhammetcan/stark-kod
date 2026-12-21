import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  model,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { MotionPreferences } from '../core/motion/motion-preferences';
import { SmoothScrollService } from '../core/motion/smooth-scroll.service';
import { loadGsap } from '../core/motion/gsap';
import { LangService } from '../core/i18n/i18n';
import { COMPANY, COMPANY_TEXT } from '../features/public/content/company';
import { Button } from '../shared/ui/button';
import { contactCta, legalNav, mainNav } from './navigation';

const CLIP_CLOSED_TOP = 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)';
const CLIP_OPEN = 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)';
const CLIP_CLOSED_BOTTOM = 'polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)';

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Tam ekran mobil menü — spec §8.1 (1).
 * Port: "Immersive Full Screen Navigation" (Hyperiux Vault, 21st.dev/@hyperiux/components/immersive-full-screen-nav, MIT)
 * — clip-path açılışı, kademeli link girişi, odak kilidi, Escape ile kapanma ve reduced-motion'da fade
 * davranışları korundu; görseller kaldırıldı, renk/tipografi proje token'larına uyarlandı.
 */
@Component({
  selector: 'sk-mobile-menu',
  imports: [RouterLink, RouterLinkActive, Button],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown)': 'onKeydown($event)' },
  template: `
    <div
      #overlay
      id="mobile-menu"
      class="dark fixed inset-0 z-40 overflow-y-auto bg-background text-foreground lg:hidden"
      [class.invisible]="!visible()"
      [attr.inert]="open() ? null : ''"
      [attr.aria-hidden]="!open()"
      style="clip-path: polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)"
      data-lenis-prevent
    >
      <div
        class="flex min-h-dvh flex-col justify-between gap-12 px-6 pt-[calc(var(--spacing-header)+2rem)] pb-10 sm:px-10"
      >
        <p data-menu-item class="text-sm text-muted-foreground">
          {{ i18n.pick(companyText).tagline }}
        </p>

        <nav [attr.aria-label]="i18n.t('Mobil menü', 'Mobile menu')">
          <ul class="flex flex-col gap-1">
            @for (item of nav(); track item.path) {
              <li data-menu-item>
                <a
                  class="font-display text-display-xl font-bold text-foreground/90 transition-colors hover:text-primary aria-[current=page]:text-primary"
                  [routerLink]="item.path"
                  routerLinkActive
                  [routerLinkActiveOptions]="{ exact: !!item.exact }"
                  ariaCurrentWhenActive="page"
                  [attr.data-track]="'mobile-' + item.track"
                  (click)="open.set(false)"
                >
                  {{ item.label }}
                </a>
                @if (item.children) {
                  <ul class="mt-1 mb-3 flex flex-col gap-1 border-l border-border pl-4">
                    @for (child of item.children; track child.path + child.label) {
                      <li>
                        <a
                          class="inline-flex min-h-11 items-center text-lg text-muted-foreground transition-colors hover:text-foreground"
                          [routerLink]="child.path"
                          [attr.data-track]="'mobile-' + child.track"
                          (click)="open.set(false)"
                        >
                          {{ child.label }}
                        </a>
                      </li>
                    }
                  </ul>
                }
              </li>
            }
          </ul>
        </nav>

        <div class="flex flex-col gap-8">
          <a
            data-menu-item
            skButton
            size="lg"
            class="w-full sm:w-auto sm:self-start"
            [routerLink]="cta().path"
            [attr.data-track]="'mobile-' + cta().track"
            (click)="open.set(false)"
          >
            {{ cta().label }}
          </a>

          <div
            data-menu-item
            class="flex flex-wrap items-end justify-between gap-4 border-t border-border pt-6 text-sm text-muted-foreground"
          >
            <address class="not-italic">
              <span class="block font-medium text-foreground">{{ company.name }}</span>
              {{ company.location }}
            </address>
            <ul class="flex gap-4">
              @for (link of legal(); track link.path) {
                <li>
                  <a
                    class="inline-flex min-h-11 items-center hover:text-foreground"
                    [routerLink]="link.path"
                    (click)="open.set(false)"
                  >
                    {{ link.label }}
                  </a>
                </li>
              }
            </ul>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class MobileMenu {
  readonly open = model(false);
  /** Kapanınca odağın döneceği öğe (menü düğmesi); odak kilidi döngüsüne de dahildir. */
  readonly returnFocus = input<HTMLElement | undefined>();

  protected readonly i18n = inject(LangService);
  protected readonly nav = computed(() => mainNav(this.i18n.lang()));
  protected readonly legal = computed(() => legalNav(this.i18n.lang()));
  protected readonly cta = computed(() => contactCta(this.i18n.lang()));
  protected readonly company = COMPANY;
  protected readonly companyText = COMPANY_TEXT;
  protected readonly visible = signal(false);

  private readonly overlay = viewChild.required<ElementRef<HTMLElement>>('overlay');
  private readonly prefs = inject(MotionPreferences);
  private readonly scroll = inject(SmoothScrollService);
  private animation: { kill(): void } | null = null;
  private ready = false;

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      this.ready = true;
      // lg ve üzerine geçilirse menüyü kapat.
      const desktop = matchMedia('(min-width: 1024px)');
      const onChange = () => desktop.matches && this.open.set(false);
      desktop.addEventListener('change', onChange);
      destroyRef.onDestroy(() => {
        desktop.removeEventListener('change', onChange);
        this.animation?.kill();
        this.unlockScroll();
      });
    });

    effect(() => {
      const isOpen = this.open();
      untracked(() => {
        if (!this.ready) return;
        if (isOpen) void this.show();
        else void this.hide();
      });
    });
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (!this.open()) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      this.open.set(false);
      return;
    }
    if (event.key !== 'Tab') return;

    // Odak kilidi: menü düğmesi + menü içindeki odaklanabilir öğeler arasında döner.
    const toggle = this.returnFocus();
    const items = [
      ...(toggle ? [toggle] : []),
      ...this.overlay().nativeElement.querySelectorAll<HTMLElement>(FOCUSABLE),
    ];
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && (active === first || !items.includes(active as HTMLElement))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || !items.includes(active as HTMLElement))) {
      event.preventDefault();
      first.focus();
    }
  }

  private async show(): Promise<void> {
    const el = this.overlay().nativeElement;
    this.visible.set(true);
    this.lockScroll();
    const { gsap } = await loadGsap();
    if (!this.open()) return;
    this.animation?.kill();
    const items = el.querySelectorAll('[data-menu-item]');

    if (this.prefs.reducedMotion()) {
      gsap.set(el, { clipPath: CLIP_OPEN, autoAlpha: 0 });
      gsap.set(items, { clearProps: 'all' });
      this.animation = gsap.to(el, { autoAlpha: 1, duration: 0.2, ease: 'power2.out' });
    } else {
      const tl = gsap.timeline();
      tl.set(el, { clipPath: CLIP_CLOSED_TOP, autoAlpha: 1 })
        .set(items, { y: 28, autoAlpha: 0 })
        .to(el, { clipPath: CLIP_OPEN, duration: 0.8, ease: 'power4.inOut' })
        .to(
          items,
          { y: 0, autoAlpha: 1, duration: 0.6, ease: 'power3.out', stagger: 0.06 },
          '-=0.3',
        );
      this.animation = tl;
    }
    requestAnimationFrame(() =>
      el.querySelector<HTMLElement>(FOCUSABLE)?.focus({ preventScroll: true }),
    );
  }

  private async hide(): Promise<void> {
    const el = this.overlay().nativeElement;
    if (!this.visible()) return;
    const hadFocus = el.contains(document.activeElement);
    const { gsap } = await loadGsap();
    if (this.open()) return;
    this.animation?.kill();

    const done = () => {
      gsap.set(el, { clipPath: CLIP_CLOSED_TOP });
      this.visible.set(false);
      this.unlockScroll();
    };
    if (this.prefs.reducedMotion()) {
      this.animation = gsap.to(el, { autoAlpha: 0, duration: 0.15, onComplete: done });
    } else {
      // Kapanış açılıştan kısa (ui-ux-pro-max: exit-faster-than-enter).
      this.animation = gsap.to(el, {
        clipPath: CLIP_CLOSED_BOTTOM,
        duration: 0.55,
        ease: 'power3.inOut',
        onComplete: done,
      });
    }
    if (hadFocus) this.returnFocus()?.focus({ preventScroll: true });
  }

  private lockScroll(): void {
    this.scroll.stop();
    document.documentElement.style.overflow = 'hidden';
  }

  private unlockScroll(): void {
    document.documentElement.style.overflow = '';
    this.scroll.start();
  }
}
