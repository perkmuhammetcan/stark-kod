import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { LangService, LocalizePipe } from '../../../core/i18n/i18n';
import { Container } from '../../../shared/ui/container';

export interface Crumb {
  label: string;
  /** Türkçe yol; dile göre çevrilir. */
  path?: string;
}

/**
 * Alt sayfa başlığı: içerik yolu (breadcrumb) + h1 + giriş metni.
 * Sayfa başına tek h1 buradadır. İçerik prerender edildiği için JS kapalıyken de görünür.
 */
@Component({
  selector: 'sk-page-header',
  imports: [RouterLink, Container, LocalizePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block border-b border-border bg-surface' },
  template: `
    <div
      skContainer
      class="flex flex-col gap-5 py-14 sm:py-20"
      [class.items-center]="centered()"
      [class.text-center]="centered()"
    >
      @if (crumbs().length) {
        <nav [attr.aria-label]="i18n.t('İçerik yolu', 'Breadcrumb')">
          <ol
            class="flex flex-wrap items-center gap-2 text-sm text-muted-foreground"
            [class.justify-center]="centered()"
          >
            <li>
              <a [routerLink]="'/' | loc" class="hover:text-foreground hover:underline">{{
                i18n.t('Ana Sayfa', 'Home')
              }}</a>
            </li>
            @for (crumb of crumbs(); track crumb.label; let last = $last) {
              <li aria-hidden="true">/</li>
              <li>
                @if (crumb.path && !last) {
                  <a
                    [routerLink]="crumb.path | loc"
                    class="hover:text-foreground hover:underline"
                    >{{ crumb.label }}</a
                  >
                } @else {
                  <span [attr.aria-current]="last ? 'page' : null" class="text-foreground">{{
                    crumb.label
                  }}</span>
                }
              </li>
            }
          </ol>
        </nav>
      }
      @if (eyebrow()) {
        <p class="text-sm font-semibold tracking-[0.12em] text-highlight uppercase">
          {{ eyebrow() }}
        </p>
      }
      <h1 class="max-w-[20ch] text-display-xl text-balance">{{ title() }}</h1>
      @if (lead()) {
        <p class="max-w-[60ch] text-lg/relaxed text-muted-foreground">{{ lead() }}</p>
      }
      <ng-content />
    </div>
  `,
})
export class PageHeader {
  protected readonly i18n = inject(LangService);
  readonly title = input.required<string>();
  readonly lead = input<string>();
  readonly eyebrow = input<string>();
  readonly crumbs = input<Crumb[]>([]);
  readonly align = input<'start' | 'center'>('start');
  protected readonly centered = computed(() => this.align() === 'center');
}
