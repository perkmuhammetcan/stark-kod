import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { cn } from 'cn';

/**
 * Bölüm başlığı: küçük üst etiket (eyebrow) + başlık + açıklama.
 * Başlık seviyesi `level` ile seçilir (sayfa başına tek h1; sıra atlanmaz).
 */
@Component({
  selector: 'sk-section-heading',
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'hostClass()' },
  template: `
    @if (eyebrow()) {
      <p class="text-sm font-semibold tracking-[0.12em] text-highlight uppercase">
        {{ eyebrow() }}
      </p>
    }
    <ng-template #titleTpl>{{ title() }}</ng-template>
    @switch (level()) {
      @case (1) {
        <h1 [class]="titleClass()"><ng-container [ngTemplateOutlet]="titleTpl" /></h1>
      }
      @case (3) {
        <h3 [class]="titleClass()"><ng-container [ngTemplateOutlet]="titleTpl" /></h3>
      }
      @default {
        <h2 [class]="titleClass()"><ng-container [ngTemplateOutlet]="titleTpl" /></h2>
      }
    }
    @if (description()) {
      <p class="max-w-[62ch] text-lg/relaxed text-muted-foreground">{{ description() }}</p>
    }
    <ng-content />
  `,
})
export class SectionHeading {
  readonly eyebrow = input<string>();
  readonly title = input.required<string>();
  readonly description = input<string>();
  readonly level = input<1 | 2 | 3>(2);
  readonly align = input<'start' | 'center'>('start');
  readonly userClass = input('', { alias: 'class' });

  protected readonly hostClass = computed(() =>
    cn(
      'flex flex-col gap-4',
      this.align() === 'center' && 'mx-auto items-center text-center',
      this.userClass(),
    ),
  );

  protected readonly titleClass = computed(() =>
    this.level() === 1
      ? 'text-display-xl'
      : this.level() === 2
        ? 'text-display-lg'
        : 'text-display-sm',
  );
}
