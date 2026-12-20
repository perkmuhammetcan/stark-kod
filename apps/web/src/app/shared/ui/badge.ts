import { Directive, computed, input } from '@angular/core';
import { cn } from 'cn';

export type BadgeVariant = 'brand' | 'neutral' | 'outline' | 'highlight';

const VARIANTS: Record<BadgeVariant, string> = {
  brand: 'bg-accent text-accent-foreground',
  neutral: 'bg-secondary text-secondary-foreground',
  outline: 'border border-foreground/20 text-foreground',
  highlight: 'bg-cta text-cta-foreground',
};

/** Küçük etiket: <span skBadge>Bir Stark Kod ürünü</span> */
@Directive({
  selector: '[skBadge]',
  host: { '[class]': 'computedClass()' },
})
export class Badge {
  readonly variant = input<BadgeVariant>('brand');
  readonly userClass = input('', { alias: 'class' });

  protected readonly computedClass = computed(() =>
    cn(
      'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold tracking-wide whitespace-nowrap',
      '[&_svg]:size-3.5 [&_svg]:shrink-0',
      VARIANTS[this.variant()],
      this.userClass(),
    ),
  );
}
