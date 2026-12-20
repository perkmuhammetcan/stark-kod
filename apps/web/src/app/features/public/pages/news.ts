import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';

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
      eyebrow="Haberler"
      title="Stark Kod'dan haberler"
      lead="Şirketimizden ve ürünlerimizden duyurular."
      [crumbs]="[{ label: 'Haberler' }]"
    />

    <section aria-label="Haber listesi" class="py-16 sm:py-24">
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
                <time [attr.datetime]="post.date">{{ date(post.date) }}</time>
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
                Devamını oku <svg [lucideIcon]="icons.arrowRight" class="size-4" />
              </span>
            </li>
          }
        </ol>
      </div>
    </section>
  `,
})
export class NewsPage {
  protected readonly posts = NEWS;
  protected readonly icons = ICONS;
  protected readonly date = newsDate;
  protected readonly path = newsPath;
}
