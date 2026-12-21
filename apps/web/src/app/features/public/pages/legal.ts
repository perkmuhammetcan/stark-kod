import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { Container } from '../../../shared/ui/container';
import type { LegalDoc } from '../content/legal';
import { PageHeader } from '../ui/page-header';

/**
 * KVKK ve Gizlilik sayfaları (spec §14.2). Metin rota `data.doc` ile gelir (content/legal.ts).
 * TODO(STARK): hukuk onayı — yayından önce bir hukukçuya kontrol ettirin.
 */
@Component({
  selector: 'sk-legal',
  imports: [Container, PageHeader],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sk-page-header
      align="center"
      [title]="doc().title"
      [lead]="doc().intro"
      [crumbs]="[{ label: doc().title }]"
    >
      <p class="text-sm text-muted-foreground">Sürüm: {{ doc().updated }}</p>
    </sk-page-header>
    <div skContainer class="py-16 sm:py-20">
      <article class="mx-auto flex max-w-[68ch] flex-col gap-10 text-center">
        @for (section of doc().sections; track section.title; let i = $index) {
          <section [attr.aria-labelledby]="'bolum-' + i" class="flex flex-col gap-3">
            <h2 [id]="'bolum-' + i" class="text-display-sm">{{ section.title }}</h2>
            @for (p of section.paragraphs; track $index) {
              <p class="text-base/relaxed text-muted-foreground">{{ p }}</p>
            }
          </section>
        }
      </article>
    </div>
  `,
})
export class LegalPage {
  readonly doc = input.required<LegalDoc>();
}
