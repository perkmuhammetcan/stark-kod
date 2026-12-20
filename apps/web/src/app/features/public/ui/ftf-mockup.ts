import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type MockupView = 'panel' | 'skor' | 'hasat';

/**
 * FTF arayüzünün TEMSİLİ çizimi (HTML/CSS). Gerçek ekran görüntüsü değildir ve gerçek veri içermez.
 * TODO(STARK): FTF ekran görüntüleri gelince AVIF/WebP + NgOptimizedImage ile değiştirin.
 *
 * Ekran okuyuculardan gizlidir; çevresindeki <figure> açıklaması anlamı taşır.
 * Renkler bulunduğu kapsamdan (data-brand="ftf") gelir.
 */
@Component({
  selector: 'sk-ftf-mockup',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block', 'aria-hidden': 'true' },
  template: `
    <div
      class="overflow-hidden rounded-2xl bg-card text-card-foreground shadow-xl ring-1 ring-foreground/10"
    >
      <!-- pencere çubuğu -->
      <div class="flex items-center gap-2 border-b border-border px-4 py-3">
        <span class="size-2.5 rounded-full bg-foreground/15"></span>
        <span class="size-2.5 rounded-full bg-foreground/15"></span>
        <span class="size-2.5 rounded-full bg-foreground/15"></span>
        <span class="ml-3 h-5 flex-1 rounded-md bg-muted"></span>
      </div>

      <div class="grid grid-cols-[auto_1fr]">
        <!-- kenar menü -->
        <div class="flex w-13 flex-col gap-2 border-r border-border bg-muted/60 p-3 sm:w-36">
          <span
            class="mb-2 grid size-7 place-items-center rounded-md bg-primary font-display text-xs font-extrabold text-primary-foreground"
            >F</span
          >
          @for (item of menu; track item; let i = $index) {
            <span
              class="flex h-7 items-center gap-2 rounded-md px-1.5 sm:px-2"
              [class.bg-accent]="i === activeIndex()"
            >
              <span
                class="size-3.5 shrink-0 rounded-sm"
                [class]="i === activeIndex() ? 'bg-primary' : 'bg-foreground/20'"
              ></span>
              <span class="hidden text-xs font-medium text-muted-foreground sm:block">{{
                item
              }}</span>
            </span>
          }
        </div>

        <div class="flex min-w-0 flex-col gap-3 p-4 sm:p-5">
          @switch (view()) {
            @case ('skor') {
              <div class="flex items-center justify-between gap-3">
                <span class="text-sm font-semibold">Risk skoru</span>
                <span
                  class="rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-accent-foreground"
                  >Örnek</span
                >
              </div>
              <div class="flex items-center gap-4 rounded-xl bg-muted p-4">
                <svg viewBox="0 0 64 64" class="size-16 shrink-0 -rotate-90">
                  <circle
                    cx="32"
                    cy="32"
                    r="26"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="7"
                    class="text-foreground/10"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r="26"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="7"
                    stroke-linecap="round"
                    stroke-dasharray="163"
                    stroke-dashoffset="44"
                    class="text-primary"
                  />
                </svg>
                <div class="flex flex-1 flex-col gap-2">
                  @for (w of [80, 64, 48]; track w) {
                    <span class="h-2 rounded-full bg-foreground/10"
                      ><span class="block h-2 rounded-full bg-primary/70" [style.width.%]="w"></span
                    ></span>
                  }
                </div>
              </div>
              <div class="grid grid-cols-3 gap-2">
                @for (k of ['Verim', 'İklim', 'Geçmiş']; track k) {
                  <div class="rounded-lg border border-border p-2.5">
                    <span class="block text-xs text-muted-foreground">{{ k }}</span>
                    <span class="mt-1.5 block h-2 w-3/4 rounded-full bg-foreground/15"></span>
                  </div>
                }
              </div>
            }
            @case ('hasat') {
              <span class="text-sm font-semibold">Hasat ve teslimat</span>
              @for (row of steps; track row.label; let i = $index) {
                <div class="flex items-center gap-3 rounded-lg border border-border p-2.5">
                  <span
                    class="grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold"
                    [class]="
                      i < 2
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground'
                    "
                    >{{ i + 1 }}</span
                  >
                  <span class="text-xs font-medium">{{ row.label }}</span>
                  <span
                    class="ml-auto h-2 w-12 rounded-full"
                    [class]="i < 2 ? 'bg-primary/60' : 'bg-foreground/10'"
                  ></span>
                </div>
              }
            }
            @default {
              <div class="flex items-center justify-between gap-3">
                <span class="text-sm font-semibold">Parsellerim</span>
                <span
                  class="rounded-full bg-cta px-2 py-0.5 text-xs font-semibold text-cta-foreground"
                  >Canlı</span
                >
              </div>
              <div class="grid grid-cols-3 gap-2">
                @for (k of kpis; track k) {
                  <div class="rounded-lg border border-border p-2.5">
                    <span class="block text-xs text-muted-foreground">{{ k }}</span>
                    <span class="mt-1.5 block h-3 w-2/3 rounded bg-foreground/20"></span>
                  </div>
                }
              </div>
              <div class="rounded-xl bg-muted p-3">
                <svg
                  viewBox="0 0 240 72"
                  class="h-20 w-full text-primary"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M0 58 C30 52 40 30 70 34 S120 54 150 30 200 12 240 18"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2.5"
                  />
                  <path
                    d="M0 58 C30 52 40 30 70 34 S120 54 150 30 200 12 240 18 V72 H0Z"
                    fill="currentColor"
                    opacity="0.12"
                  />
                </svg>
              </div>
              <div class="flex flex-col gap-1.5">
                @for (w of [92, 70]; track w) {
                  <div class="flex items-center gap-2">
                    <span class="size-2 rounded-full bg-cta"></span>
                    <span class="h-2 rounded-full bg-foreground/15" [style.width.%]="w"></span>
                  </div>
                }
              </div>
            }
          }
        </div>
      </div>
    </div>
  `,
})
export class FtfMockup {
  readonly view = input<MockupView>('panel');

  protected readonly menu = ['Parseller', 'Analitik', 'Finansman', 'Hasat'];
  protected readonly kpis = ['Toprak nemi', 'Sıcaklık', 'Uyarı'];
  protected readonly steps = [
    { label: 'Hasat kaydı' },
    { label: 'Teslimat' },
    { label: 'Fatura' },
    { label: 'Finansman' },
  ];

  protected activeIndex(): number {
    return { panel: 0, skor: 2, hasat: 3 }[this.view()];
  }
}
