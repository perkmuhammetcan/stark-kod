import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';

import type {
  ClickRow,
  Devices,
  EntryExit,
  Geo,
  Overview,
  OverviewKey,
  PageRow,
  SeriesMetric,
  Sources,
  TimePoint,
} from '../data/admin-api';
import { CsvCell, istanbulStamp } from '../data/csv';
import { previousRangeLabel } from '../data/date-range';
import { PanelState, Query, query } from '../data/panel-state';
import { CsvButton } from '../ui/csv-button';
import { KpiCard, KpiFormat } from '../ui/kpi-card';
import { LiveCard } from '../ui/live-card';
import { PanelCard } from '../ui/panel-card';
import { RankRow, RankTable } from '../ui/rank-table';
import { ChartSeries, TimeSeriesChart } from '../ui/time-series-chart';
import { label } from '../ui/format';

interface KpiDef {
  key: OverviewKey;
  /** Sparkline serisi; oranların günlük serisi yoksa boş. */
  series?: SeriesMetric;
  label: string;
  format: KpiFormat;
  invert?: boolean;
  /** Geniş ekranda iki sütun kaplar (4 sütunluk ızgarada son satır dolsun). */
  wide?: boolean;
}

/** Spec §10'daki panel adlarıyla, §13.2.3 sırasıyla. */
const KPIS: KpiDef[] = [
  { key: 'clicks', series: 'clicks', label: 'Toplam Tıklama', format: 'int' },
  { key: 'pageviews', series: 'pageviews', label: 'Sayfa Görüntüleme', format: 'int' },
  { key: 'uniqueVisitors', series: 'visitors', label: 'Tekil Ziyaretçi', format: 'int' },
  { key: 'sessionsStarted', series: 'sessionsStarted', label: 'Giriş (Oturum)', format: 'int' },
  { key: 'sessionsEnded', series: 'sessionsEnded', label: 'Çıkış', format: 'int' },
  {
    key: 'avgSessionSeconds',
    series: 'avgSessionSeconds',
    label: 'Ort. Oturum Süresi',
    format: 'duration',
  },
  {
    key: 'bounceRate',
    series: 'bounceRate',
    label: 'Hemen Çıkma Oranı',
    format: 'rate',
    invert: true,
  },
  // Dönüşüm hedefi: "iletişim formu gönderildi" (Faz 6, karar 0010).
  { key: 'conversions', series: 'conversions', label: 'Form Gönderimi', format: 'int', wide: true },
  { key: 'conversionRate', label: 'Dönüşüm Oranı', format: 'rate', wide: true },
];

type ChartView = SeriesMetric | 'entryExit';

const CHART_VIEWS: { id: ChartView; label: string }[] = [
  { id: 'pageviews', label: 'Görüntüleme' },
  { id: 'visitors', label: 'Ziyaretçi' },
  { id: 'clicks', label: 'Tıklama' },
  { id: 'entryExit', label: 'Giriş vs Çıkış' },
  { id: 'avgSessionSeconds', label: 'Ort. süre' },
  { id: 'bounceRate', label: 'Hemen çıkma' },
  { id: 'conversions', label: 'Form gönderimi' },
];

/** Genel Bakış (/panel) — spec §13.2 düzeni. */
@Component({
  selector: 'sk-panel-overview',
  imports: [CsvButton, KpiCard, LiveCard, PanelCard, RankTable, TimeSeriesChart],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-4 sm:gap-5' },
  template: `
    @if (overview.error()) {
      <p class="rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive" role="alert">
        Özet metrikler yüklenemedi.
        <button
          type="button"
          class="ml-1 cursor-pointer font-medium underline"
          (click)="overview.reload()"
        >
          Tekrar dene
        </button>
      </p>
    }

    <section aria-label="Özet metrikler" class="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      <sk-live-card />
      @for (k of kpis; track k.key) {
        <sk-kpi-card
          [label]="k.label"
          [format]="k.format"
          [invert]="k.invert ?? false"
          [value]="overview.value()?.[k.key]"
          [delta]="overview.value()?.deltas?.[k.key]"
          [series]="k.series ? sparkline(k.series) : undefined"
          [class.opacity-60]="overview.refreshing()"
          [class.lg:col-span-2]="k.wide"
        />
      }
    </section>
    @if (overview.value(); as o) {
      <div class="-mt-2 flex flex-wrap items-center justify-between gap-x-3">
        <p class="text-xs text-muted-foreground">
          % farklar önceki eşit dönemle karşılaştırılır: {{ previous(o) }}. Dönüşüm hedefi: iletişim
          formu gönderildi.
        </p>
        <sk-csv-button
          name="ozet"
          label="Özet metrikler"
          [headers]="summaryHeaders"
          [rows]="summaryRows()"
        />
      </div>
    }

    <sk-panel-card
      heading="Zaman serisi"
      [loading]="chartLoading()"
      [refreshing]="chartRefreshing()"
      [error]="chartError()"
      [skeletonRows]="8"
      (retry)="reloadSeries()"
    >
      <sk-csv-button
        cardAction
        name="zaman-serisi"
        label="Zaman serisi"
        [headers]="seriesHeaders()"
        [rows]="seriesRows()"
      />
      <div class="mb-3 flex flex-wrap gap-1" role="group" aria-label="Grafikte gösterilecek metrik">
        @for (v of chartViews; track v.id) {
          <button
            type="button"
            [attr.aria-pressed]="view() === v.id"
            class="inline-flex min-h-11 cursor-pointer items-center rounded-lg px-3 text-sm font-medium transition-colors"
            [class]="
              view() === v.id
                ? 'bg-foreground text-background'
                : 'text-muted-foreground hover:bg-foreground/5 hover:text-foreground'
            "
            (click)="view.set(v.id)"
          >
            {{ v.label }}
          </button>
        }
      </div>
      <sk-time-series-chart
        [series]="chartSeries()"
        [hourly]="hourly()"
        [format]="chartFormat()"
        [theme]="state.theme()"
      />
    </sk-panel-card>

    <div class="grid gap-4 sm:gap-5 lg:grid-cols-2">
      <sk-panel-card
        heading="En çok görüntülenen sayfalar"
        moreLink="/panel/sayfalar"
        [loading]="pages.initialLoading()"
        [refreshing]="pages.refreshing()"
        [error]="!!pages.error()"
        [empty]="!pageRows().length"
        (retry)="pages.reload()"
      >
        <sk-rank-table
          caption="En çok görüntülenen sayfalar"
          valueHeader="Görüntüleme"
          [rows]="pageRows()"
        />
      </sk-panel-card>

      <sk-panel-card
        heading="En çok tıklanan öğeler"
        moreLink="/panel/tiklamalar"
        [loading]="clicks.initialLoading()"
        [refreshing]="clicks.refreshing()"
        [error]="!!clicks.error()"
        [empty]="!clickRows().length"
        (retry)="clicks.reload()"
      >
        <sk-rank-table
          caption="En çok tıklanan öğeler"
          labelHeader="Öğe"
          valueHeader="Tıklama"
          [rows]="clickRows()"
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
    </div>

    <div class="grid gap-4 sm:gap-5 lg:grid-cols-3">
      <sk-panel-card
        heading="Trafik kaynakları"
        [loading]="sources.initialLoading()"
        [refreshing]="sources.refreshing()"
        [error]="!!sources.error()"
        [empty]="!sourceRows().length"
        (retry)="sources.reload()"
      >
        <sk-rank-table
          caption="Trafik kaynakları"
          labelHeader="Kaynak"
          valueHeader="Oturum"
          [rows]="sourceRows()"
        />
        @if (campaignRows().length) {
          <h3 class="mt-4 mb-1 font-sans text-sm font-semibold">UTM kampanyaları</h3>
          <sk-rank-table
            caption="UTM kampanyaları"
            labelHeader="Kampanya"
            valueHeader="Oturum"
            [rows]="campaignRows()"
          />
        }
      </sk-panel-card>

      <sk-panel-card
        heading="Cihaz ve tarayıcı"
        [loading]="devices.initialLoading()"
        [refreshing]="devices.refreshing()"
        [error]="!!devices.error()"
        [empty]="!deviceRows().length"
        (retry)="devices.reload()"
      >
        <sk-rank-table
          caption="Cihaz türleri"
          labelHeader="Cihaz"
          valueHeader="Oturum"
          [rows]="deviceRows()"
        />
        <h3 class="mt-4 mb-1 font-sans text-sm font-semibold">Tarayıcı</h3>
        <sk-rank-table
          caption="Tarayıcılar"
          labelHeader="Tarayıcı"
          valueHeader="Oturum"
          [rows]="browserRows()"
        />
        <h3 class="mt-4 mb-1 font-sans text-sm font-semibold">İşletim sistemi</h3>
        <sk-rank-table
          caption="İşletim sistemleri"
          labelHeader="Sistem"
          valueHeader="Oturum"
          [rows]="osRows()"
        />
      </sk-panel-card>

      <sk-panel-card
        heading="Ülke ve şehir"
        [loading]="geo.initialLoading()"
        [refreshing]="geo.refreshing()"
        [error]="!!geo.error()"
        [empty]="!countryRows().length"
        (retry)="geo.reload()"
      >
        <sk-rank-table
          caption="Ülkeler"
          labelHeader="Ülke"
          valueHeader="Oturum"
          [rows]="countryRows()"
        />
        @if (cityRows().length) {
          <h3 class="mt-4 mb-1 font-sans text-sm font-semibold">Şehir</h3>
          <sk-rank-table
            caption="Şehirler"
            labelHeader="Şehir"
            valueHeader="Oturum"
            [rows]="cityRows()"
          />
        }
      </sk-panel-card>
    </div>
  `,
})
export class OverviewPage {
  protected readonly state = inject(PanelState);
  protected readonly kpis = KPIS;
  protected readonly chartViews = CHART_VIEWS;
  protected readonly view = signal<ChartView>('pageviews');
  protected readonly hourly = computed(() => this.state.range().from === this.state.range().to);

  private readonly params = this.state.params;
  private readonly listParams = computed(() => ({ ...this.params(), limit: 8 }));

  protected readonly overview = query<Overview>(() => ({
    url: '/api/admin/overview',
    params: this.params(),
  }));

  /** KPI sparkline'ları ve ana grafik aynı seri sorgularını paylaşır (fazladan istek yok). */
  private readonly series: Record<SeriesMetric, Query<TimePoint[]>> = Object.fromEntries(
    (
      [
        'pageviews',
        'clicks',
        'visitors',
        'sessionsStarted',
        'sessionsEnded',
        'avgSessionSeconds',
        'bounceRate',
        'conversions',
      ] as const
    ).map((metric) => [
      metric,
      query<TimePoint[]>(() => ({
        url: '/api/admin/timeseries',
        params: { ...this.params(), metric },
      })),
    ]),
  ) as Record<SeriesMetric, Query<TimePoint[]>>;

  protected readonly pages = query<PageRow[]>(() => ({
    url: '/api/admin/pages',
    params: this.listParams(),
  }));
  protected readonly clicks = query<ClickRow[]>(() => ({
    url: '/api/admin/clicks',
    params: this.listParams(),
  }));
  protected readonly entryExit = query<EntryExit>(() => ({
    url: '/api/admin/entry-exit',
    params: this.listParams(),
  }));
  protected readonly sources = query<Sources>(() => ({
    url: '/api/admin/sources',
    params: this.listParams(),
  }));
  protected readonly devices = query<Devices>(() => ({
    url: '/api/admin/devices',
    params: this.listParams(),
  }));
  protected readonly geo = query<Geo>(() => ({ url: '/api/admin/geo', params: this.listParams() }));

  private readonly activeSeries = computed<SeriesMetric[]>(() => {
    const v = this.view();
    return v === 'entryExit' ? ['sessionsStarted', 'sessionsEnded'] : [v];
  });
  protected readonly chartLoading = computed(() =>
    this.activeSeries().some((m) => this.series[m].initialLoading()),
  );
  protected readonly chartRefreshing = computed(() =>
    this.activeSeries().some((m) => this.series[m].refreshing()),
  );
  protected readonly chartError = computed(() =>
    this.activeSeries().some((m) => !!this.series[m].error()),
  );
  protected readonly chartFormat = computed<KpiFormat>(() => {
    const v = this.view();
    return v === 'avgSessionSeconds' ? 'duration' : v === 'bounceRate' ? 'rate' : 'int';
  });
  protected readonly chartSeries = computed<ChartSeries[]>(() => {
    const v = this.view();
    if (v === 'entryExit') {
      return [
        { name: 'Giriş', slot: 1, points: this.series.sessionsStarted.value() ?? [] },
        { name: 'Çıkış', slot: 2, points: this.series.sessionsEnded.value() ?? [] },
      ];
    }
    const name = CHART_VIEWS.find((c) => c.id === v)?.label ?? v;
    return [{ name, slot: 1, points: this.series[v].value() ?? [] }];
  });

  protected readonly pageRows = computed<RankRow[]>(() =>
    (this.pages.value() ?? []).map((p) => ({ label: p.path, sub: p.title, value: p.views })),
  );
  protected readonly clickRows = computed<RankRow[]>(() =>
    (this.clicks.value() ?? []).map((c) => ({
      label: c.text || c.targetId || c.href || '(adsız öğe)',
      sub: [c.targetId, c.path].filter(Boolean).join(' · '),
      value: c.count,
    })),
  );
  protected readonly entryRows = computed<RankRow[]>(() =>
    (this.entryExit.value()?.entries ?? []).map((p) => ({ label: p.path ?? '/', value: p.count })),
  );
  protected readonly exitRows = computed<RankRow[]>(() =>
    (this.entryExit.value()?.exits ?? []).map((p) => ({ label: p.path ?? '/', value: p.count })),
  );
  protected readonly sourceRows = computed<RankRow[]>(() =>
    (this.sources.value()?.referrers ?? []).map((r) => ({
      label: label.referrer(r.name),
      value: r.count,
    })),
  );
  protected readonly campaignRows = computed<RankRow[]>(() =>
    (this.sources.value()?.campaigns ?? []).map((c) => ({
      label: c.campaign ?? c.source ?? '(kampanyasız)',
      sub: [c.source, c.medium].filter(Boolean).join(' / '),
      value: c.count,
    })),
  );
  protected readonly deviceRows = computed<RankRow[]>(() =>
    (this.devices.value()?.deviceTypes ?? []).map((d) => ({
      label: label.device(d.name),
      value: d.count,
    })),
  );
  protected readonly browserRows = computed<RankRow[]>(() =>
    (this.devices.value()?.browsers ?? []).map((d) => ({
      label: label.unknown(d.name),
      value: d.count,
    })),
  );
  protected readonly osRows = computed<RankRow[]>(() =>
    (this.devices.value()?.operatingSystems ?? []).map((d) => ({
      label: label.unknown(d.name),
      value: d.count,
    })),
  );
  protected readonly countryRows = computed<RankRow[]>(() =>
    (this.geo.value()?.countries ?? []).map((c) => ({
      label: label.country(c.name),
      value: c.count,
    })),
  );
  protected readonly cityRows = computed<RankRow[]>(() =>
    (this.geo.value()?.cities ?? []).map((c) => ({
      label: c.city,
      sub: label.country(c.country),
      value: c.count,
    })),
  );

  protected readonly summaryHeaders = ['Metrik', 'Değer', 'Önceki döneme göre %'];
  protected readonly summaryRows = computed<CsvCell[][]>(() => {
    const o = this.overview.value();
    if (!o) return [];
    return KPIS.map((k) => [k.label, o[k.key], o.deltas[k.key]]);
  });

  protected readonly seriesHeaders = computed(() => [
    this.hourly() ? 'Saat' : 'Gün',
    ...this.chartSeries().map((s) => s.name),
  ]);
  /** Zaman damgası İstanbul saatiyle; değerler ham (oranlar 0–1, süre saniye). */
  protected readonly seriesRows = computed<CsvCell[][]>(() => {
    const series = this.chartSeries();
    const first = series[0]?.points ?? [];
    return first.map((p, i) => [
      istanbulStamp(p.t, this.hourly()),
      ...series.map((s) => s.points[i]?.value ?? null),
    ]);
  });

  protected sparkline(metric: SeriesMetric): number[] | undefined {
    return this.series[metric].value()?.map((p) => p.value);
  }

  protected previous(o: Overview): string {
    return previousRangeLabel(o.previousFrom, o.previousTo);
  }

  protected reloadSeries(): void {
    for (const m of this.activeSeries()) this.series[m].reload();
  }
}
