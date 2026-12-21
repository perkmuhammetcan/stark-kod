import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';

import { LangService } from '../../../core/i18n/i18n';
import { loadGsap } from '../../../core/motion/gsap';
import { ICONS } from '../../../shared/ui/icons';
import { FTF_CONTENT } from '../content/ftf';

/**
 * "Nasıl çalışır?" — FTF'nin 3 adımlı akışı (spec §8.1 madde 7, iş fikri belgesi §3).
 *
 * Varsayılan (JS kapalı, mobil, tablet, reduced-motion): kartlar alt alta / ızgara, statik.
 * Masaüstü (≥1024px) + hareket serbest: bölüm ScrollTrigger ile sabitlenir (pin), kart şeridi
 * kaydırmayla yatay ilerler, üstteki ilerleme çubuğu doluyor. Yalnızca transform anime edilir.
 * Referans: "Story scroll" (21st.dev/@boudjadjasamira/components/story-scroll) — pin + yatay şerit fikri.
 */
@Component({
  selector: 'sk-ftf-flow',
  imports: [LucideDynamicIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block', 'data-brand': 'ftf' },
  template: `
    <div #pin class="dark relative overflow-hidden bg-background text-foreground">
      <div
        class="mx-auto flex w-full max-w-(--container-page) flex-col gap-10 px-5 py-20 sm:px-8 lg:min-h-dvh lg:justify-center lg:px-10 lg:py-24"
      >
        <div class="flex flex-col items-center gap-8 text-center">
          <div class="flex max-w-2xl flex-col items-center gap-4">
            <p class="text-sm font-semibold tracking-[0.12em] text-highlight uppercase">
              {{ t('FTF nasıl çalışır?', 'How does FTF work?') }}
            </p>
            <h2 [id]="headingId()" class="text-display-lg text-balance">
              {{ t('Tarlayı tanı, izle, karar ver', 'Know the field, monitor, decide') }}
            </h2>
            <p class="text-lg/relaxed text-muted-foreground">
              {{
                t(
                  'FTF tarladaki bilgiyi adım adım çiftçinin günlük kararlarına ve finansal planına taşır.',
                  "Step by step, FTF brings what's happening in the field into the farmer's daily decisions and financial plan."
                )
              }}
            </p>
          </div>
          <!-- İlerleme: yalnızca sabitlenmiş (pin) modda anlamlı; dekoratif -->
          <div aria-hidden="true" class="hidden w-72 flex-col gap-2 lg:flex min-[110rem]:hidden">
            <div class="flex justify-between gap-4 text-xs font-semibold text-muted-foreground">
              @for (step of steps; track step.id) {
                <span>{{ step.label }}</span>
              }
            </div>
            <div class="h-1 overflow-hidden rounded-full bg-foreground/10">
              <div #bar class="h-full origin-left rounded-full bg-cta"></div>
            </div>
          </div>
        </div>

        <ol
          #track
          class="grid gap-4 md:grid-cols-3 min-[110rem]:flex min-[110rem]:w-max min-[110rem]:gap-6 min-[110rem]:self-center [.is-pinned_&]:flex [.is-pinned_&]:w-max [.is-pinned_&]:gap-6"
        >
          @for (step of steps; track step.id; let i = $index) {
            <li
              class="relative flex flex-col gap-5 rounded-2xl bg-card p-6 ring-1 ring-foreground/10 sm:p-8 min-[110rem]:min-h-80 min-[110rem]:w-[34rem] [.is-pinned_&]:w-[min(34rem,70vw)] [.is-pinned_&]:min-h-80"
            >
              <div class="flex items-center justify-between">
                <span
                  class="grid size-12 place-items-center rounded-xl bg-accent text-accent-foreground"
                >
                  <svg [lucideIcon]="icons[step.icon]" class="size-6" />
                </span>
                <span class="font-display text-display-md text-muted-foreground" aria-hidden="true">
                  0{{ i + 1 }}
                </span>
              </div>
              <p class="text-sm font-semibold tracking-wide text-highlight uppercase">
                <span class="sr-only">{{ t('Adım', 'Step') }} {{ i + 1 }}: </span>{{ step.label }}
              </p>
              <h3 class="text-display-sm">{{ step.title }}</h3>
              <p class="text-base/relaxed text-muted-foreground">{{ step.text }}</p>
            </li>
          }
        </ol>
      </div>
    </div>
  `,
})
export class FtfFlow {
  /** Bölüm başlığı kimliği (aria-labelledby için sayfada benzersiz olmalı). */
  readonly headingId = input('tarladan-finansa');

  private readonly i18n = inject(LangService);
  protected readonly steps = this.i18n.pick(FTF_CONTENT).flow;
  protected readonly t = (tr: string, en: string) => this.i18n.t(tr, en);
  protected readonly icons = ICONS;

  private readonly pin = viewChild.required<ElementRef<HTMLElement>>('pin');
  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');
  private readonly bar = viewChild.required<ElementRef<HTMLElement>>('bar');

  constructor() {
    const destroyRef = inject(DestroyRef);
    let destroyed = false;
    let revert: (() => void) | undefined;
    destroyRef.onDestroy(() => {
      destroyed = true;
      revert?.();
    });

    afterNextRender(() => {
      void loadGsap().then(({ gsap }) => {
        if (destroyed) return;
        const pinEl = this.pin().nativeElement;
        const trackEl = this.track().nativeElement;
        const barEl = this.bar().nativeElement;
        const mm = gsap.matchMedia();

        // ≥110rem: üç kart (3×34rem + 2×1.5rem) ekrana sığar; şerit kaydırılmadan, ortalı ve sabit durur.
        mm.add(
          '(min-width: 1024px) and (max-width: 109.99rem) and (prefers-reduced-motion: no-preference)',
          () => {
            pinEl.classList.add('is-pinned');
            // Şerit, sağ kenarı içerik alanının sağ kenarına (sol boşlukla simetrik) gelene kadar kayar;
            // böylece son kart tamamen görünür. offsetLeft transform'dan etkilenmez.
            const distance = () =>
              Math.max(0, trackEl.scrollWidth - (pinEl.clientWidth - 2 * trackEl.offsetLeft));

            const tl = gsap.timeline({
              defaults: { ease: 'none' },
              scrollTrigger: {
                trigger: pinEl,
                start: 'top top',
                end: () => `+=${distance()}`,
                pin: true,
                scrub: 0.6,
                invalidateOnRefresh: true,
              },
            });
            tl.fromTo(trackEl, { x: 0 }, { x: () => -distance() }, 0);
            tl.fromTo(barEl, { scaleX: 0.04 }, { scaleX: 1 }, 0);

            return () => pinEl.classList.remove('is-pinned');
          },
        );
        revert = () => mm.revert();
      });
    });
  }
}
