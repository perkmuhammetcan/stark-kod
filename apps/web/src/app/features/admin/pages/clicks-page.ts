import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';

import type { ClickRow } from '../data/admin-api';
import type { CsvCell } from '../data/csv';
import { PanelState, query } from '../data/panel-state';
import { CsvButton } from '../ui/csv-button';
import { fmt } from '../ui/format';
import { PanelCard } from '../ui/panel-card';

/** /panel/tiklamalar — en çok tıklanan öğeler (target_id, yoksa metin bazında; ilk 100). */
@Component({
  selector: 'sk-panel-clicks',
  imports: [CsvButton, PanelCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <sk-panel-card
      heading="En çok tıklanan öğeler"
      [loading]="clicks.initialLoading()"
      [refreshing]="clicks.refreshing()"
      [error]="!!clicks.error()"
      [empty]="!rows().length"
      [skeletonRows]="10"
      (retry)="clicks.reload()"
    >
      <sk-csv-button
        cardAction
        name="tiklamalar"
        label="Tıklamalar"
        [headers]="['Öğe', 'İzleme kimliği', 'Sayfa', 'Hedef', 'Tıklama']"
        [rows]="csvRows()"
      />
      <div
        class="-mx-1 overflow-x-auto px-1"
        tabindex="0"
        role="region"
        aria-label="Tıklamalar tablosu"
      >
        <table class="w-full min-w-[40rem] border-collapse text-sm">
          <caption class="sr-only">
            En çok tıklanan öğeler
          </caption>
          <thead>
            <tr class="text-left text-xs text-muted-foreground">
              <th scope="col" class="pb-2 font-medium">Öğe</th>
              <th scope="col" class="pb-2 font-medium">İzleme kimliği</th>
              <th scope="col" class="pb-2 font-medium">Sayfa</th>
              <th scope="col" class="pb-2 font-medium">Hedef</th>
              <th scope="col" class="w-28 pb-2 text-right font-medium">Tıklama</th>
            </tr>
          </thead>
          <tbody>
            @for (c of rows(); track $index) {
              <tr class="border-t border-border/70 align-top">
                <th scope="row" class="py-2 pr-3 text-left font-normal">
                  <span class="block max-w-[32ch] truncate" [title]="c.text ?? ''">{{
                    c.text || '(metin yok)'
                  }}</span>
                </th>
                <td class="py-2 pr-3 font-mono text-xs text-muted-foreground">
                  {{ c.targetId ?? '—' }}
                </td>
                <td class="py-2 pr-3 text-muted-foreground">{{ c.path ?? '—' }}</td>
                <td class="py-2 pr-3 text-muted-foreground">
                  <span class="block max-w-[24ch] truncate" [title]="c.href ?? ''">{{
                    c.href ?? '—'
                  }}</span>
                </td>
                <td class="py-2 text-right">
                  <span class="font-medium tabular-nums">{{ fmt.int(c.count) }}</span>
                  <span
                    class="mt-1.5 ml-auto block h-1.5 w-20 rounded-full bg-foreground/[0.06]"
                    aria-hidden="true"
                  >
                    <span
                      class="block h-full rounded-full bg-chart-1"
                      [style.width.%]="(c.count / max()) * 100"
                    ></span>
                  </span>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </sk-panel-card>
  `,
})
export class ClicksPage {
  private readonly state = inject(PanelState);
  protected readonly fmt = fmt;
  protected readonly clicks = query<ClickRow[]>(() => ({
    url: '/api/admin/clicks',
    params: { ...this.state.params(), limit: 100 },
  }));
  protected readonly rows = computed(() => this.clicks.value() ?? []);
  protected readonly csvRows = computed<CsvCell[][]>(() =>
    this.rows().map((c) => [c.text, c.targetId, c.path, c.href, c.count]),
  );
  protected readonly max = computed(() => Math.max(1, ...this.rows().map((r) => r.count)));
}
