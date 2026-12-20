import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';

import { CsvCell, csvFileName, downloadCsv } from '../data/csv';
import { PanelState } from '../data/panel-state';
import { PANEL_ICONS } from './format';

/** Kart başlığındaki "CSV" düğmesi: o an yüklü veriyi seçili aralığın adıyla indirir. */
@Component({
  selector: 'sk-csv-button',
  imports: [LucideDynamicIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      class="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
      [disabled]="!rows().length"
      [attr.aria-label]="label() + ' verisini CSV olarak indir'"
      (click)="download()"
    >
      <svg [lucideIcon]="icon" class="size-4" aria-hidden="true" />
      CSV
    </button>
  `,
})
export class CsvButton {
  private readonly state = inject(PanelState);

  /** Dosya adındaki kısa ad (ör. "sayfalar"). */
  readonly name = input.required<string>();
  /** Erişilebilir ad için insan okunur başlık. */
  readonly label = input.required<string>();
  readonly headers = input.required<string[]>();
  readonly rows = input.required<CsvCell[][]>();

  protected readonly icon = PANEL_ICONS.download;

  protected download(): void {
    const { from, to } = this.state.range();
    downloadCsv(csvFileName(this.name(), from, to), this.headers(), this.rows());
  }
}
