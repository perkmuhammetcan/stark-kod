import { Directive, computed, input } from '@angular/core';
import { cn } from 'cn';

/** Sayfa içerik genişliği (max 1216px) ve kırılım noktasına göre büyüyen yan boşluklar. */
@Directive({
  selector: '[skContainer]',
  host: { '[class]': 'computedClass()' },
})
export class Container {
  readonly userClass = input('', { alias: 'class' });

  protected readonly computedClass = computed(() =>
    cn('mx-auto w-full max-w-(--container-page) px-5 sm:px-8 lg:px-10', this.userClass()),
  );
}
