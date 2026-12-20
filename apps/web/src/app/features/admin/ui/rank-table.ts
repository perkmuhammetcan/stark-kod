import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { fmt } from './format';

export interface RankRow {
  label: string;
  sub?: string | null;
  value: number;
  /** İsteğe bağlı ikinci sayı sütunu (ör. oturum). */
  extra?: number;
}

/**
 * Sıralı liste tablosu: etiket + satır içi çubuk + değer. Gerçek <table> olduğu için ekran
 * okuyucular ve klavye için veri aynen erişilebilir (spec §14.4). Tek seri → tek renk (chart-1).
 * Referans: 21st.dev "Rank Bars" (vizcn) — yerleşim alındı.
 * Mobilde tablo yatay kaydırılabilir (spec §13.3).
 */
@Component({
  selector: 'sk-rank-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <div
      class="-mx-1 overflow-x-auto px-1"
      tabindex="0"
      [attr.aria-label]="caption() + ' tablosu'"
      role="region"
    >
      <table class="w-full min-w-[16rem] border-collapse text-sm">
        <caption class="sr-only">
          {{
            caption()
          }}
        </caption>
        <thead>
          <tr class="text-left text-xs text-muted-foreground">
            <th scope="col" class="pb-2 font-medium">{{ labelHeader() }}</th>
            @if (extraHeader()) {
              <th scope="col" class="pb-2 pl-3 text-right font-medium whitespace-nowrap">
                {{ extraHeader() }}
              </th>
            }
            <th scope="col" class="pb-2 pl-3 text-right font-medium whitespace-nowrap">
              {{ valueHeader() }}
            </th>
          </tr>
        </thead>
        <tbody>
          @for (row of rows(); track $index) {
            <tr class="border-t border-border/70">
              <th scope="row" class="py-2 pr-3 text-left font-normal">
                <span
                  class="block max-w-[16ch] truncate sm:max-w-[28ch] text-foreground"
                  [title]="row.label"
                  >{{ row.label }}</span
                >
                @if (row.sub) {
                  <span
                    class="block max-w-[16ch] truncate sm:max-w-[28ch] text-xs text-muted-foreground"
                    [title]="row.sub"
                    >{{ row.sub }}</span
                  >
                }
                <span
                  class="mt-1.5 block h-1.5 rounded-full bg-foreground/[0.06]"
                  aria-hidden="true"
                >
                  <span
                    class="block h-full rounded-full bg-chart-1"
                    [style.width.%]="(row.value / max()) * 100"
                  ></span>
                </span>
              </th>
              @if (extraHeader()) {
                <td class="py-2 pl-3 text-right align-top text-muted-foreground tabular-nums">
                  {{ fmt.int(row.extra ?? 0) }}
                </td>
              }
              <td class="py-2 pl-3 text-right align-top font-medium tabular-nums">
                {{ fmt.int(row.value) }}
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
export class RankTable {
  readonly rows = input.required<RankRow[]>();
  readonly caption = input.required<string>();
  readonly labelHeader = input('Sayfa');
  readonly valueHeader = input('Sayı');
  readonly extraHeader = input('');

  protected readonly fmt = fmt;
  protected readonly max = computed(() => Math.max(1, ...this.rows().map((r) => r.value)));
}
