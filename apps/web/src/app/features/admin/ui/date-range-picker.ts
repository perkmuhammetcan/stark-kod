import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';

import { PRESETS, dayCount, istanbulToday, rangeLabel } from '../data/date-range';
import { PanelState } from '../data/panel-state';
import { PANEL_ICONS } from './format';

const MAX_DAYS = 400;

/**
 * Tarih aralığı seçici (spec §13.2.1): Bugün · Dün · Son 7 gün · Son 30 gün · Bu ay · Özel.
 * Referans: 21st.dev "Range Calendar With Presets" (reui) + dataviz: hazır aralıklar satır olarak,
 * seçili satırda kalın onay işareti, özel aralık alttaki ince çizginin arkasında (yerel tarih alanları).
 */
@Component({
  selector: 'sk-date-range-picker',
  imports: [LucideDynamicIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'relative inline-block',
    '(document:click)': 'onDocumentClick($event)',
    '(keydown.escape)': 'close(true)',
  },
  template: `
    <button
      #trigger
      type="button"
      class="inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg border border-foreground/15 bg-card px-3.5 text-sm font-medium text-card-foreground transition-colors hover:border-foreground/30"
      aria-haspopup="dialog"
      [attr.aria-expanded]="open()"
      aria-controls="tarih-araligi"
      (click)="toggle()"
    >
      <svg [lucideIcon]="icons.calendar" class="size-4 text-muted-foreground" />
      <span class="sr-only">Tarih aralığı:</span>
      {{ label() }}
    </button>

    @if (open()) {
      <div
        id="tarih-araligi"
        role="dialog"
        aria-label="Tarih aralığı seçin"
        class="absolute top-full right-0 z-40 mt-2 w-72 rounded-xl bg-popover p-1.5 text-popover-foreground shadow-lg ring-1 ring-foreground/10 motion-safe:animate-fade-in"
      >
        <ul class="flex flex-col">
          @for (p of presets; track p.id) {
            <li>
              <button
                type="button"
                class="flex min-h-11 w-full cursor-pointer items-center justify-between rounded-lg px-3 text-left text-sm hover:bg-foreground/5"
                [class.font-semibold]="state.range().preset === p.id"
                [attr.aria-pressed]="state.range().preset === p.id"
                (click)="pick(p.id)"
              >
                {{ p.label }}
                @if (state.range().preset === p.id) {
                  <svg [lucideIcon]="icons.check" class="size-4 stroke-[2.5] text-primary" />
                }
              </button>
            </li>
          }
        </ul>

        <form
          class="mt-1.5 flex flex-col gap-2 border-t border-border px-3 pt-3 pb-2"
          (submit)="applyCustom($event)"
        >
          <p class="text-xs font-medium text-muted-foreground">Özel aralık</p>
          <div class="grid grid-cols-2 gap-2">
            <label class="flex flex-col gap-1 text-xs text-muted-foreground">
              Başlangıç
              <input
                type="date"
                class="h-11 rounded-md border border-input bg-card px-2 text-sm text-card-foreground"
                [value]="from()"
                [max]="today"
                (input)="from.set($any($event.target).value)"
              />
            </label>
            <label class="flex flex-col gap-1 text-xs text-muted-foreground">
              Bitiş
              <input
                type="date"
                class="h-11 rounded-md border border-input bg-card px-2 text-sm text-card-foreground"
                [value]="to()"
                [max]="today"
                (input)="to.set($any($event.target).value)"
              />
            </label>
          </div>
          @if (customError(); as e) {
            <p class="text-xs text-destructive" role="alert">{{ e }}</p>
          }
          <button
            type="submit"
            class="mt-1 inline-flex h-11 cursor-pointer items-center justify-center rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
            [disabled]="customError() !== null"
          >
            Uygula
          </button>
        </form>
      </div>
    }
  `,
})
export class DateRangePicker {
  protected readonly state = inject(PanelState);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');

  protected readonly icons = PANEL_ICONS;
  protected readonly presets = PRESETS;
  protected readonly today = istanbulToday();
  protected readonly open = signal(false);
  protected readonly from = signal(this.state.range().from);
  protected readonly to = signal(this.state.range().to);
  protected readonly label = computed(() => rangeLabel(this.state.range()));

  protected readonly customError = computed(() => {
    const from = this.from();
    const to = this.to();
    if (!from || !to) return 'İki tarihi de seçin.';
    if (from > to) return 'Başlangıç, bitişten sonra olamaz.';
    if (dayCount(from, to) > MAX_DAYS) return `En fazla ${MAX_DAYS} gün seçilebilir.`;
    return null;
  });

  protected toggle(): void {
    if (!this.open()) {
      this.from.set(this.state.range().from);
      this.to.set(this.state.range().to);
    }
    this.open.update((v) => !v);
  }

  protected pick(id: (typeof PRESETS)[number]['id']): void {
    this.state.setPreset(id);
    this.close(true);
  }

  protected applyCustom(event: Event): void {
    event.preventDefault();
    if (this.customError()) return;
    this.state.setCustom(this.from(), this.to());
    this.close(true);
  }

  protected close(focusTrigger = false): void {
    if (!this.open()) return;
    this.open.set(false);
    if (focusTrigger) this.trigger().nativeElement.focus();
  }

  protected onDocumentClick(event: MouseEvent): void {
    if (this.open() && !this.host.contains(event.target as Node)) this.close();
  }
}
