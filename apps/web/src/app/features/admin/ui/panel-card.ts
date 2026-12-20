import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';

import { EmptyState, ErrorState, Skeleton } from './states';

/**
 * Panel bölüm kartı: başlık + (isteğe bağlı) "Tümünü gör" bağlantısı + içerik.
 * Durum sırası: hata → ilk yükleme iskeleti → boş → içerik. Yenilenirken içerik soluklaşır
 * ama yerinde kalır (yerleşim zıplamaz).
 */
@Component({
  selector: 'sk-panel-card',
  imports: [RouterLink, Skeleton, EmptyState, ErrorState],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class:
      'flex min-w-0 flex-col gap-3 rounded-xl bg-card p-4 text-card-foreground ring-1 ring-foreground/[0.08] sm:p-5 motion-safe:animate-fade-in',
  },
  template: `
    <div class="flex items-center justify-between gap-3">
      <h2 class="font-sans text-base font-semibold">{{ heading() }}</h2>
      <div class="flex items-center gap-1">
        <ng-content select="[cardAction]" />
        @if (moreLink()) {
          <a
            [routerLink]="moreLink()"
            class="inline-flex min-h-11 items-center text-sm font-medium text-primary underline-offset-4 hover:underline"
            >Tümünü gör</a
          >
        }
      </div>
    </div>
    @if (error()) {
      <sk-error (retry)="retry.emit()" />
    } @else if (loading()) {
      <sk-skeleton [rows]="skeletonRows()" />
    } @else if (empty()) {
      <sk-empty [hint]="emptyHint()" />
    } @else {
      <div
        class="transition-opacity duration-200"
        [class.opacity-60]="refreshing()"
        [attr.aria-busy]="refreshing()"
      >
        <ng-content />
      </div>
    }
  `,
})
export class PanelCard {
  readonly heading = input.required<string>();
  readonly moreLink = input<string | null>(null);
  readonly loading = input(false);
  readonly refreshing = input(false);
  readonly empty = input(false);
  readonly error = input(false);
  readonly skeletonRows = input(5);
  readonly emptyHint = input('Seçili tarih aralığında kayıt bulunmuyor.');
  readonly retry = output<void>();
}
