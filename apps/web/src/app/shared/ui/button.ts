import { Directive, computed, input } from '@angular/core';
import { cn } from 'cn';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'cta' | 'link';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

const BASE =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg font-medium whitespace-nowrap ' +
  'transition-[background-color,color,border-color,box-shadow,transform] duration-200 ease-out-quart ' +
  'select-none touch-manipulation active:scale-[0.98] ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ' +
  'disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100 aria-disabled:pointer-events-none aria-disabled:opacity-50 ' +
  '[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0';

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-primary-foreground shadow-sm hover:bg-primary-hover',
  secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
  outline:
    'border border-foreground/20 bg-transparent text-foreground hover:border-foreground/40 hover:bg-foreground/5',
  ghost: 'bg-transparent text-foreground hover:bg-foreground/5',
  cta: 'bg-cta text-cta-foreground shadow-sm hover:bg-cta-hover',
  link: 'h-auto px-0 text-primary underline-offset-4 hover:underline active:scale-100',
};

// md/lg ≥ 44px dokunma hedefi (ui-ux-pro-max: touch-target-size)
const SIZES: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-sm',
  md: 'h-11 px-5 text-nav',
  lg: 'h-13 px-7 text-base',
  icon: 'size-11',
};

/**
 * Buton — <button skButton> veya <a skButton routerLink="..."> (spec §16 Faz 1: shared/ui).
 * Renkler semantik token'lardan gelir; data-brand="ftf" ve .dark kapsamlarında kendiliğinden döner.
 */
@Directive({
  selector: 'button[skButton], a[skButton]',
  host: { '[class]': 'computedClass()' },
})
export class Button {
  readonly variant = input<ButtonVariant>('primary');
  readonly size = input<ButtonSize>('md');
  readonly userClass = input('', { alias: 'class' });

  protected readonly computedClass = computed(() =>
    cn(BASE, SIZES[this.size()], VARIANTS[this.variant()], this.userClass()),
  );
}
