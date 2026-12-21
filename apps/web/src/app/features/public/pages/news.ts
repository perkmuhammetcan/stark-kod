import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';

import { LangService } from '../../../core/i18n/i18n';
import { RevealDirective } from '../../../core/motion/reveal.directive';
import { Badge } from '../../../shared/ui/badge';
import { Container } from '../../../shared/ui/container';
import { ICONS } from '../../../shared/ui/icons';
import { NEWS, newsDate, newsPath } from '../content/news';
import { PageHeader } from '../ui/page-header';

/** Haberler listesi (/haberler) — Faz 6, karar 0011. İçerik news.ts'ten, yeniden eskiye. */
@Component({
  selector: 'sk-news',
  imports: [RouterLink, LucideDynamicIcon, RevealDirective, Badge, Container, PageHeader],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sk-page-header
      align="center"
      [eyebrow]="t('Haberler', 'News')"
      [title]="title"
      [lead]="
        t(
          'Şirketimizden ve ürünlerimizden duyurular.',
          'Announcements about our company and products.'
        )
      "
      [crumbs]="[{ label: t('Haberler', 'News') }]"
    />

    <section [attr.aria-label]="t('Haber listesi', 'News list')" class="py-16 sm:py-24">
      <div skContainer>
        <ol class="grid gap-6 md:grid-cols-2">
          @for (post of posts; track post.slug) {
            <li
              skReveal
              [attr.data-brand]="post.brand ?? null"
              class="relative flex flex-col gap-4 rounded-2xl bg-card p-8 shadow-sm ring-1 ring-foreground/[0.06] transition-shadow hover:shadow-md"
            >
              <div class="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                <span skBadge [variant]="post.brand ? 'brand' : 'neutral'">{{ post.tag }}</span>
                <time [attr.datetime]="post.date">{{ date(post.date, post.lang) }}</time>
              </div>
              <h2 class="text-display-sm text-balance">
                <a
                  [routerLink]="path(post)"
                  [attr.data-track]="'news-card-' + post.slug"
                  class="after:absolute after:inset-0 after:rounded-2xl hover:underline focus-visible:outline-none"
                  >{{ post.title }}</a
                >
              </h2>
              <p class="text-muted-foreground">{{ post.summary }}</p>
              <span
                aria-hidden="true"
                class="mt-auto inline-flex items-center gap-2 text-sm font-medium text-primary"
              >
                {{ t('Devamını oku', 'Read more') }}
                <svg [lucideIcon]="icons.arrowRight" class="size-4" />
              </span>
            </li>
          }
        </ol>
      </div>
    </section>
  `,
})
export class NewsPage {
  private readonly i18n = inject(LangService);
  protected readonly posts = this.i18n.pick(NEWS);
  protected readonly t = (tr: string, en: string) => this.i18n.t(tr, en);
  protected readonly title = this.t("Stark Kod'dan haberler", 'News from Stark Kod');
  protected readonly icons = ICONS;
  protected readonly date = newsDate;
  protected readonly path = newsPath;
}
