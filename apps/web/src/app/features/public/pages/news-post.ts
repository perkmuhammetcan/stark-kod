import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';

import { LangService, LocalizePipe } from '../../../core/i18n/i18n';
import { Badge } from '../../../shared/ui/badge';
import { Button } from '../../../shared/ui/button';
import { Container } from '../../../shared/ui/container';
import { ICONS } from '../../../shared/ui/icons';
import { type NewsPost, newsDate } from '../content/news';
import { PageHeader } from '../ui/page-header';

/**
 * Haber yazısı (/haberler/:slug) — Faz 6, karar 0011. Her yazı için ayrı prerender rotası vardır;
 * yazı rota `data.post` ile gelir. FTF yazıları data-brand="ftf" kapsamındadır.
 */
@Component({
  selector: 'sk-news-post',
  imports: [RouterLink, LucideDynamicIcon, Badge, Button, Container, PageHeader, LocalizePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block', '[attr.data-brand]': 'post().brand ?? null' },
  template: `
    <sk-page-header
      align="center"
      [title]="post().title"
      [lead]="post().summary"
      [crumbs]="[{ label: t('Haberler', 'News'), path: '/haberler' }, { label: post().title }]"
    >
      <div class="flex flex-wrap items-center justify-center gap-3 text-sm text-muted-foreground">
        <span skBadge [variant]="post().brand ? 'brand' : 'neutral'">{{ post().tag }}</span>
        <time [attr.datetime]="post().date">{{ date(post().date, post().lang) }}</time>
      </div>
    </sk-page-header>

    <div skContainer class="py-16 sm:py-20">
      <article class="mx-auto flex max-w-[68ch] flex-col items-center gap-5 text-center">
        @for (block of post().body; track $index) {
          @if (block.kind === 'h2') {
            <h2 class="mt-5 text-display-sm first:mt-0">{{ block.text }}</h2>
          } @else {
            <p class="text-lg/relaxed text-muted-foreground">{{ block.text }}</p>
          }
        }

        @if (post().links?.length) {
          <ul
            class="mt-5 flex flex-wrap justify-center gap-3"
            [attr.aria-label]="t('İlgili bağlantılar', 'Related links')"
          >
            @for (link of post().links; track link.href) {
              <li>
                @if (isExternal(link.href)) {
                  <a
                    skButton
                    [href]="link.href"
                    target="_blank"
                    rel="noopener"
                    [attr.data-track]="'news-link-' + post().slug"
                    >{{ link.label }} <svg [lucideIcon]="icons.external" /><span class="sr-only">{{
                      t('(yeni sekmede açılır)', '(opens in a new tab)')
                    }}</span></a
                  >
                } @else {
                  <a
                    skButton
                    variant="outline"
                    [routerLink]="link.href | loc"
                    [attr.data-track]="'news-link-' + post().slug"
                    >{{ link.label }} <svg [lucideIcon]="icons.arrowRight"
                  /></a>
                }
              </li>
            }
          </ul>
        }

        <a
          [routerLink]="'/haberler' | loc"
          class="mt-10 inline-flex min-h-11 items-center text-sm font-medium text-primary underline-offset-4 hover:underline"
          >← {{ t('Tüm haberler', 'All news') }}</a
        >
      </article>
    </div>
  `,
})
export class NewsPostPage {
  readonly post = input.required<NewsPost>();

  private readonly i18n = inject(LangService);
  protected readonly t = (tr: string, en: string) => this.i18n.t(tr, en);
  protected readonly icons = ICONS;
  protected readonly date = newsDate;
  protected isExternal(href: string): boolean {
    return /^https?:\/\//.test(href);
  }
}
