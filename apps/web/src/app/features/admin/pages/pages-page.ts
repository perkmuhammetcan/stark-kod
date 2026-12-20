import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';

import type { EntryExit, PageRow } from '../data/admin-api';
import { PanelState, query } from '../data/panel-state';
import { PanelCard } from '../ui/panel-card';
import { RankRow, RankTable } from '../ui/rank-table';

/** /panel/sayfalar — sayfa görüntülemeleri, giriş ve çıkış sayfaları (ilk 100). */
@Component({
  selector: 'sk-panel-pages',
  imports: [PanelCard, RankTable],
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
  protected readonly entryRows = computed<RankRow[]>(() =>
    (this.entryExit.value()?.entries ?? []).map((p) => ({ label: p.path ?? '/', value: p.count })),
  );
  protected readonly exitRows = computed<RankRow[]>(() =>
    (this.entryExit.value()?.exits ?? []).map((p) => ({ label: p.path ?? '/', value: p.count })),
  );
}
