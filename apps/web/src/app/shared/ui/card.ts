import { Directive, computed, input } from '@angular/core';
import { cn } from 'cn';

export type CardVariant = 'default' | 'muted' | 'outline';

const VARIANTS: Record<CardVariant, string> = {
  default: 'bg-card text-card-foreground shadow-sm ring-1 ring-foreground/[0.06]',
  muted: 'bg-surface text-surface-foreground',
  outline: 'border border-border bg-transparent',
};

/**
 * Kart yüzeyi: <article skCard>. `interactive` verilirse hover'da hafifçe yükselir
 * (yalnızca transform + gölge; layout kaymaz).
 */
@Directive({
  selector: '[skCard]',
  host: { '[class]': 'computedClass()' },
})
export class Card {
  readonly variant = input<CardVariant>('default');
  readonly interactive = input(false);
  readonly userClass = input('', { alias: 'class' });

  protected readonly computedClass = computed(() =>
    cn(
      'relative flex flex-col gap-4 overflow-hidden rounded-2xl p-6 sm:p-8',
      VARIANTS[this.variant()],
      this.interactive() &&
        'transition-[transform,box-shadow] duration-300 ease-out-quart hover:-translate-y-0.5 hover:shadow-lg motion-reduce:hover:translate-y-0',
      this.userClass(),
    ),
  );
}
