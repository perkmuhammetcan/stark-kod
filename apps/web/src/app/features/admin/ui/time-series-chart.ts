import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  input,
} from '@angular/core';
import type { EChartsCoreOption } from 'echarts/core';
import { NgxEchartsDirective } from 'ngx-echarts';

import { MotionPreferences } from '../../../core/motion/motion-preferences';
import type { TimePoint } from '../data/admin-api';
import type { Theme } from '../data/panel-state';
import { bucketLabel, fmt } from './format';
import type { KpiFormat } from './kpi-card';

export interface ChartSeries {
  name: string;
  /** Kategorik slot, sabit sıra: 1 = chart-1, 2 = chart-2 (docs/decisions/0006). */
  slot: 1 | 2;
  points: TimePoint[];
}

/**
 * Zaman serisi (spec §13.2.4) — ECharts çizgi/alan. dataviz kuralları: tek y ekseni, 2px çizgi,
 * sessiz ızgara, crosshair + tüm serileri listeleyen tooltip, ≥2 seride lejant, renkler token'lardan.
 * Grafiğin altında aynı veriyi veren erişilebilir tablo bulunur (spec §14.4).
 */
@Component({
  selector: 'sk-time-series-chart',
  imports: [NgxEchartsDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <div
      echarts
      [options]="options()"
      [autoResize]="true"
      class="h-64 w-full sm:h-72"
      role="img"
      [attr.aria-label]="summary()"
    ></div>

    <details class="mt-3 text-sm">
      <summary
        class="inline-flex min-h-11 cursor-pointer items-center rounded-md text-muted-foreground hover:text-foreground"
      >
        Verileri tablo olarak göster
      </summary>
      <div
        class="mt-2 max-h-72 overflow-auto"
        tabindex="0"
        role="region"
        aria-label="Zaman serisi tablosu"
      >
        <table class="w-full border-collapse text-sm">
          <thead class="sticky top-0 bg-card">
            <tr class="text-left text-xs text-muted-foreground">
              <th scope="col" class="py-1.5 font-medium">{{ hourly() ? 'Saat' : 'Gün' }}</th>
              @for (s of series(); track s.name) {
                <th scope="col" class="py-1.5 text-right font-medium">{{ s.name }}</th>
              }
            </tr>
          </thead>
          <tbody>
            @for (row of tableRows(); track row.label) {
              <tr class="border-t border-border/70">
                <th scope="row" class="py-1.5 text-left font-normal">{{ row.label }}</th>
                @for (v of row.values; track $index) {
                  <td class="py-1.5 text-right tabular-nums">{{ v }}</td>
                }
              </tr>
            }
          </tbody>
        </table>
      </div>
    </details>
  `,
})
export class TimeSeriesChart {
  readonly series = input.required<ChartSeries[]>();
  readonly hourly = input(false);
  readonly format = input<KpiFormat>('int');
  /** Tema değişince renkler yeniden okunur. */
  readonly theme = input<Theme>('light');

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly prefs = inject(MotionPreferences);

  private readonly labels = computed(() =>
    (this.series()[0]?.points ?? []).map((p) => bucketLabel(p.t, this.hourly())),
  );

  protected readonly tableRows = computed(() =>
    this.labels().map((label, i) => ({
      label,
      values: this.series().map((s) => this.render(s.points[i]?.value ?? 0)),
    })),
  );

  protected readonly summary = computed(() => {
    const parts = this.series().map((s) => {
      const total = s.points.reduce((a, p) => a + p.value, 0);
      return this.format() === 'int' ? `${s.name}: toplam ${fmt.int(total)}` : s.name;
    });
    return `Zaman serisi grafiği. ${parts.join(', ')}. Ayrıntılar için tabloyu açın.`;
  });

  protected readonly options = computed<EChartsCoreOption>(() => {
    this.theme();
    const css = typeof getComputedStyle === 'function' ? getComputedStyle(this.host) : null;
    const token = (name: string, fallback: string) =>
      css?.getPropertyValue(name).trim() || fallback;
    const text = token('--muted-foreground', '#44575f');
    const grid = token('--border', '#e4d9c3');
    const surface = token('--card', '#ffffff');
    const foreground = token('--foreground', '#1d333e');
    const colors = { 1: token('--chart-1', '#016299'), 2: token('--chart-2', '#a8832d') };
    const series = this.series();
    const multi = series.length > 1;
    const render = (v: number) => this.render(v);

    return {
      animation: !this.prefs.reducedMotion(),
      animationDuration: 300,
      textStyle: { fontFamily: 'Inter Variable, ui-sans-serif, system-ui, sans-serif' },
      grid: {
        left: 8,
        right: multi ? 48 : 12,
        top: multi ? 36 : 12,
        bottom: 4,
        containLabel: true,
      },
      legend: multi
        ? {
            top: 0,
            left: 0,
            icon: 'path://M0,4h16v2.5h-16z', // çizgi anahtarı (dataviz: lejant işareti taklit eder)
            itemWidth: 16,
            itemHeight: 3,
            textStyle: { color: foreground, fontSize: 12 },
            selectedMode: false,
          }
        : undefined,
      tooltip: {
        trigger: 'axis',
        backgroundColor: surface,
        borderColor: grid,
        textStyle: { color: foreground, fontSize: 12 },
        axisPointer: { type: 'line', lineStyle: { color: text, width: 1, type: 'solid' } },
        formatter: (raw: unknown) => {
          const items = raw as {
            axisValueLabel: string;
            seriesName: string;
            value: number;
            color: string;
          }[];
          const rows = items
            .map(
              (i) =>
                `<div style="display:flex;align-items:center;gap:8px;justify-content:space-between">` +
                `<span style="display:inline-flex;align-items:center;gap:6px;color:${text}">` +
                `<span style="width:12px;height:2px;background:${i.color};display:inline-block"></span>${i.seriesName}</span>` +
                `<strong style="font-variant-numeric:tabular-nums">${render(i.value)}</strong></div>`,
            )
            .join('');
          return `<div style="min-width:140px"><div style="margin-bottom:4px;color:${text}">${items[0]?.axisValueLabel ?? ''}</div>${rows}</div>`;
        },
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: this.labels(),
        axisLine: { lineStyle: { color: grid } },
        axisTick: { show: false },
        axisLabel: { color: text, fontSize: 11, hideOverlap: true },
      },
      yAxis: {
        type: 'value',
        minInterval: this.format() === 'int' ? 1 : undefined,
        splitNumber: 4,
        splitLine: { lineStyle: { color: grid, type: 'dashed' } },
        axisLabel: { color: text, fontSize: 11, formatter: (v: number) => this.axis(v) },
      },
      series: series.map((s) => ({
        name: s.name,
        type: 'line',
        data: s.points.map((p) => p.value),
        smooth: false,
        showSymbol: false,
        symbolSize: 8,
        lineStyle: { width: 2, color: colors[s.slot] },
        itemStyle: { color: colors[s.slot], borderColor: surface, borderWidth: 2 },
        areaStyle: multi ? undefined : { color: colors[s.slot], opacity: 0.08 },
        // ≥2 seride çizgi sonunda seri adı (dataviz: kimlik yalnızca renkle verilmez).
        endLabel: multi
          ? { show: true, formatter: '{a}', color: foreground, fontSize: 12, distance: 6 }
          : undefined,
        labelLayout: multi ? { moveOverlap: 'shiftY' } : undefined,
        emphasis: { focus: 'none', scale: true },
      })),
    };
  });

  private render(v: number): string {
    switch (this.format()) {
      case 'duration':
        return fmt.duration(v);
      case 'rate':
        return fmt.rate(v);
      default:
        return fmt.int(v);
    }
  }

  private axis(v: number): string {
    switch (this.format()) {
      case 'duration':
        return v >= 60 ? `${Math.round(v / 60)} dk` : `${Math.round(v)} sn`;
      case 'rate':
        return fmt.rate(v);
      default:
        return fmt.compact(v);
    }
  }
}
