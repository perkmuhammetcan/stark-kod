import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Faz 0 iskeleti için geçici sayfa. Rota `data.heading` değerini input olarak alır.
 * Faz 2 (kamuya açık sayfalar) ve Faz 4 (panel) ile gerçek bileşenlerle değiştirilir.
 */
@Component({
  selector: 'sk-page-placeholder',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="mx-auto flex min-h-dvh max-w-3xl flex-col justify-center gap-3 px-6 py-24">
      <p class="text-sm font-medium tracking-wide text-muted-foreground uppercase">Stark Kod</p>
      <h1 class="text-4xl font-bold tracking-tight">{{ heading() }}</h1>
      <p class="text-muted-foreground">Bu sayfa yapım aşamasında.</p>
    </section>
  `,
})
export class PagePlaceholder {
  readonly heading = input.required<string>();
}
