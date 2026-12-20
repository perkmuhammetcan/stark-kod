import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';

import { PANEL_ICONS } from './format';

/** Yükleniyor iskeleti: yalnızca ilk yüklemede (sonraki yenilemelerde önceki görüntü korunur). */
@Component({
  selector: 'sk-skeleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block', 'aria-hidden': 'true' },
  template: `
    <div class="flex flex-col gap-2.5">
      @for (row of rowsArray(); track $index) {
        <div
          class="h-4 rounded-md bg-foreground/[0.07] motion-safe:animate-pulse"
          [style.width.%]="row"
        ></div>
      }
    </div>
  `,
})
export class Skeleton {
  readonly rows = input(4);
  protected rowsArray() {
    return Array.from({ length: this.rows() }, (_, i) => 92 - ((i * 17) % 40));
  }
}

/** Boş durum: "Henüz veri yok" (spec §13.3). */
@Component({
  selector: 'sk-empty',
  imports: [LucideDynamicIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col items-center justify-center gap-2 py-8 text-center' },
  template: `
    <svg [lucideIcon]="icons.empty" class="size-6 text-muted-foreground" />
    <p class="text-sm font-medium text-foreground">{{ title() }}</p>
    @if (hint()) {
      <p class="max-w-xs text-sm text-muted-foreground">{{ hint() }}</p>
    }
  `,
})
export class EmptyState {
  readonly title = input('Henüz veri yok');
  readonly hint = input('Seçili tarih aralığında kayıt bulunmuyor.');
  protected readonly icons = PANEL_ICONS;
}

/** Hata durumu: yeniden deneme düğmesiyle. 403 ayrıca panel kabuğunda ele alınır. */
@Component({
  selector: 'sk-error',
  imports: [LucideDynamicIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'flex flex-col items-center justify-center gap-2 py-8 text-center',
    role: 'alert',
  },
  template: `
    <svg [lucideIcon]="icons.alert" class="size-6 text-destructive" />
    <p class="text-sm font-medium text-foreground">Veriler yüklenemedi.</p>
    <button
      type="button"
      class="min-h-11 cursor-pointer rounded-lg px-3 text-sm font-medium text-primary underline-offset-4 hover:underline"
      (click)="retry.emit()"
    >
      Tekrar dene
    </button>
  `,
})
export class ErrorState {
  readonly retry = output<void>();
  protected readonly icons = PANEL_ICONS;
}
