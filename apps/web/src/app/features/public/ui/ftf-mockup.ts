import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type MockupView = 'panel' | 'kar' | 'uyari' | 'uydu';

/**
 * FTF arayüzünün TEMSİLİ çizimi (HTML/CSS). Gerçek ekran görüntüsü değildir.
 * Değerler iş fikri belgesindeki örneklerdir (Tarla #1, Kars, 85 dönüm buğday; 100 dönüm gider örneği).
 * TODO(STARK): FTF ekran görüntüleri gelince AVIF/WebP + NgOptimizedImage ile değiştirin.
 *
 * Ekran okuyuculardan gizlidir; çevresindeki <figure> açıklaması anlamı taşır.
 * Renkler bulunduğu kapsamdan (data-brand="ftf") gelir.
 */
@Component({
  selector: 'sk-ftf-mockup',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block', 'aria-hidden': 'true', lang: 'tr' },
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
        <div class="flex w-13 flex-col gap-2 border-r border-border bg-muted/60 p-3 @md:w-36">
          <span
            class="mb-2 grid size-7 place-items-center rounded-md bg-primary font-display text-xs font-extrabold text-primary-foreground"
            >F</span
          >
          @for (item of menu; track item; let i = $index) {
            <span
              class="flex h-7 items-center gap-2 rounded-md px-1.5 @md:px-2"
              [class.bg-accent]="i === activeIndex()"
            >
              <span
                class="size-3.5 shrink-0 rounded-sm"
                [class]="i === activeIndex() ? 'bg-primary' : 'bg-foreground/20'"
              ></span>
              <span class="hidden truncate text-xs font-medium text-muted-foreground @md:block">{{
                item
              }}</span>
            </span>
          }
        </div>

        <div class="flex min-w-0 flex-col gap-3 p-4 @md:p-5">
          @switch (view()) {
            @case ('kar') {
              <div class="flex items-center justify-between gap-3">
                <span class="text-sm font-semibold">Kâr paneli · 100 dönüm buğday</span>
                <span
                  class="shrink-0 rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-accent-foreground"
                  >Örnek</span
                >
              </div>
              <div class="flex flex-col gap-2 rounded-xl bg-muted p-3">
                @for (c of costs; track c.label) {
                  <div class="grid grid-cols-[4.5rem_1fr_auto] items-center gap-2 text-xs">
                    <span class="text-muted-foreground">{{ c.label }}</span>
                    <span class="h-2 rounded-full bg-foreground/10"
                      ><span
                        class="block h-2 rounded-full bg-primary"
                        [style.width.%]="(c.amount / costs[0].amount) * 100"
                      ></span
                    ></span>
                    <span class="font-medium tabular-nums">{{ c.text }}</span>
                  </div>
                }
              </div>
              <div class="flex items-center justify-between rounded-lg border border-border p-2.5">
                <span class="text-xs text-muted-foreground">Toplam gider</span>
                <span class="text-sm font-semibold tabular-nums">230.000 TL</span>
              </div>
            }
            @case ('uyari') {
              <span class="text-sm font-semibold">Akıllı uyarılar</span>
              @for (a of alerts; track a.title) {
                <div class="flex items-start gap-3 rounded-lg border border-border p-2.5">
                  <span
                    class="mt-1 size-2.5 shrink-0 rounded-full"
                    [class]="a.level === 'risk' ? 'bg-destructive' : 'bg-cta'"
                  ></span>
                  <span class="flex min-w-0 flex-col gap-0.5">
                    <span class="text-xs font-semibold">{{ a.title }}</span>
                    <span class="text-xs text-muted-foreground">{{ a.text }}</span>
                  </span>
                </div>
              }
            }
            @case ('uydu') {
              <div class="flex items-center justify-between gap-3">
                <span class="text-sm font-semibold">Uydu takibi · Tarla #1</span>
                <span
                  class="shrink-0 rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-accent-foreground"
                  >Örnek</span
                >
              </div>
              <div class="grid grid-cols-6 gap-1 rounded-xl bg-muted p-2">
                @for (z of zones; track $index) {
                  <span
                    class="aspect-square rounded-sm"
                    [class]="z === 2 ? 'bg-destructive/80' : z === 1 ? 'bg-cta' : 'bg-primary/70'"
                  ></span>
                }
              </div>
              <div class="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
                <span class="flex items-center gap-1.5"
                  ><span class="size-2 rounded-sm bg-primary/70"></span>Normal</span
                >
                <span class="flex items-center gap-1.5"
                  ><span class="size-2 rounded-sm bg-cta"></span>Dikkat</span
                >
                <span class="flex items-center gap-1.5"
                  ><span class="size-2 rounded-sm bg-destructive/80"></span>İncelenmeli</span
                >
              </div>
              <span class="text-xs font-medium">Kuzeydoğuda gelişim farklı.</span>
            }
            @default {
              <div class="flex items-center justify-between gap-3">
                <span class="text-sm font-semibold">Tarla #1 · Kars</span>
                <span
                  class="shrink-0 rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-accent-foreground"
                  >Örnek</span
                >
              </div>
              <div class="grid grid-cols-3 gap-2">
                @for (k of facts; track k.label) {
                  <div class="rounded-lg border border-border p-2.5">
                    <span class="block text-xs text-muted-foreground">{{ k.label }}</span>
                    <span class="mt-1 block text-sm font-semibold">{{ k.value }}</span>
                  </div>
                }
              </div>
              <div class="flex items-start gap-3 rounded-xl bg-muted p-3">
                <span class="mt-1 size-2.5 shrink-0 rounded-full bg-cta"></span>
                <span class="text-xs/relaxed"
                  >Yağış bekleniyor, sulamayı ertelemek değerlendirilebilir.</span
                >
              </div>
              <div class="flex flex-col gap-2">
                <span
                  class="self-end rounded-xl rounded-br-sm bg-primary px-3 py-2 text-xs text-primary-foreground"
                  >Buğdayım sararmaya başladı, neden olabilir?</span
                >
                <span class="self-start rounded-xl rounded-bl-sm bg-accent px-3 py-2 text-xs"
                  >Olası nedenler ve sahada kontrol adımları…</span
                >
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

  protected readonly menu = ['Tarlam', 'Asistan', 'Uyarılar', 'Kâr', 'Ne ekmeliyim?', 'Uydu'];
  protected readonly facts = [
    { label: 'Alan', value: '85 dönüm' },
    { label: 'Ürün', value: 'Buğday' },
    { label: 'Ekim', value: '15 Ekim' },
  ];
  /** İş fikri belgesindeki örnek gider dağılımı (100 dönüm buğday). */
  protected readonly costs = [
    { label: 'Gübre', amount: 80000, text: '80.000' },
    { label: 'Mazot', amount: 45000, text: '45.000' },
    { label: 'Tohum', amount: 35000, text: '35.000' },
    { label: 'İşçilik', amount: 25000, text: '25.000' },
    { label: 'İlaç', amount: 20000, text: '20.000' },
  ];
  protected readonly alerts = [
    { level: 'risk', title: 'Don riski', text: 'Gece sıcaklığı sıfırın altına düşebilir.' },
    {
      level: 'is',
      title: 'Sulama',
      text: 'Yağış bekleniyor, sulamayı ertelemek değerlendirilebilir.',
    },
    { level: 'is', title: 'İlaçlama', text: 'Rüzgâr nedeniyle bugün ilaçlama için uygun değil.' },
  ];
  /** 6×4 bölge: 0 normal, 1 dikkat, 2 incelenmeli (kuzeydoğu köşesi farklı). */
  protected readonly zones = [
    0, 0, 0, 1, 2, 2, 0, 0, 0, 0, 1, 2, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0,
  ];

  protected activeIndex(): number {
    return { panel: 0, uyari: 2, kar: 3, uydu: 5 }[this.view()];
  }
}
