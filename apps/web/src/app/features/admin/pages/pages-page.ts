import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';

import type { EntryExit, PageRow } from '../data/admin-api';
import type { CsvCell } from '../data/csv';
import { PanelState, query } from '../data/panel-state';
import { CsvButton } from '../ui/csv-button';
import { PanelCard } from '../ui/panel-card';
import { RankRow, RankTable } from '../ui/rank-table';

/** /panel/sayfalar — sayfa görüntülemeleri, giriş ve çıkış sayfaları (ilk 100). */
@Component({
  selector: 'sk-panel-pages',
  imports: [CsvButton, PanelCard, RankTable],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'grid gap-4 sm:gap-5 lg:grid-cols-2' },
  template: `
    <sk-panel-card
      class="lg:col-span-2"
      heading="Sayfa görüntülemeleri"
      [loading]="pages.initialLoading()"
      [refreshing]="pages.refreshing()"
      [error]="!!pages.error()"
      [empty]="!pageRows().length"
      [skeletonRows]="10"
      (retry)="pages.reload()"
    >
      <sk-csv-button
        cardAction
        name="sayfalar"
        label="Sayfa görüntülemeleri"
        [headers]="['Sayfa', 'Başlık', 'Görüntüleme', 'Oturum']"
        [rows]="pageCsv()"
      />
      <sk-rank-table
        caption="Sayfa görüntülemeleri"
        valueHeader="Görüntüleme"
        extraHeader="Oturum"
        [rows]="pageRows()"
      />
    </sk-panel-card>

    <sk-panel-card
      heading="Giriş sayfaları"
      [loading]="entryExit.initialLoading()"
      [refreshing]="entryExit.refreshing()"
      [error]="!!entryExit.error()"
      [empty]="!entryRows().length"
      (retry)="entryExit.reload()"
    >
      <sk-csv-button
        cardAction
        name="giris-sayfalari"
        label="Giriş sayfaları"
        [headers]="['Sayfa', 'Oturum']"
        [rows]="entryCsv()"
      />
      <sk-rank-table caption="Giriş sayfaları" valueHeader="Oturum" [rows]="entryRows()" />
    </sk-panel-card>

    <sk-panel-card
      heading="Çıkış sayfaları"
      [loading]="entryExit.initialLoading()"
      [refreshing]="entryExit.refreshing()"
      [error]="!!entryExit.error()"
      [empty]="!exitRows().length"
      (retry)="entryExit.reload()"
    >
      <sk-csv-button
        cardAction
        name="cikis-sayfalari"
        label="Çıkış sayfaları"
        [headers]="['Sayfa', 'Oturum']"
        [rows]="exitCsv()"
      />
      <sk-rank-table caption="Çıkış sayfaları" valueHeader="Oturum" [rows]="exitRows()" />
    </sk-panel-card>
  `,
})
export class PagesPage {
  private readonly state = inject(PanelState);
  private readonly params = computed(() => ({ ...this.state.params(), limit: 100 }));

  protected readonly pages = query<PageRow[]>(() => ({
    url: '/api/admin/pages',
    params: this.params(),
  }));
  protected readonly entryExit = query<EntryExit>(() => ({
    url: '/api/admin/entry-exit',
    params: this.params(),
  }));

  protected readonly pageRows = computed<RankRow[]>(() =>
    (this.pages.value() ?? []).map((p) => ({
      label: p.path,
      sub: p.title,
      value: p.views,
      extra: p.sessions,
    })),
  );
  protected readonly pageCsv = computed<CsvCell[][]>(() =>
    (this.pages.value() ?? []).map((p) => [p.path, p.title, p.views, p.sessions]),
  );
  protected readonly entryCsv = computed<CsvCell[][]>(() =>
    (this.entryExit.value()?.entries ?? []).map((p) => [p.path ?? '/', p.count]),
  );
  protected readonly exitCsv = computed<CsvCell[][]>(() =>
    (this.entryExit.value()?.exits ?? []).map((p) => [p.path ?? '/', p.count]),
  );

  protected readonly entryRows = computed<RankRow[]>(() =>
    (this.entryExit.value()?.entries ?? []).map((p) => ({ label: p.path ?? '/', value: p.count })),
  );
  protected readonly exitRows = computed<RankRow[]>(() =>
    (this.entryExit.value()?.exits ?? []).map((p) => ({ label: p.path ?? '/', value: p.count })),
  );
}
