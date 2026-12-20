import { ChangeDetectionStrategy, Component, Directive, computed, input } from '@angular/core';
import { cn } from 'cn';

// Form alanları ≥ 44px yükseklik; kenarlık navy-400 (krem zeminde 3.32:1, arayüz bileşeni AA).
const FIELD =
  'w-full rounded-lg border border-input bg-card px-3.5 text-base text-card-foreground ' +
  'placeholder:text-muted-foreground transition-[border-color,box-shadow] duration-200 ' +
  'hover:border-foreground/50 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/25 ' +
  'aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/25 ' +
  'disabled:cursor-not-allowed disabled:opacity-50';

/** <input skInput type="email" autocomplete="email"> */
@Directive({
  selector: 'input[skInput]',
  host: { '[class]': 'computedClass()' },
})
export class Input {
  readonly userClass = input('', { alias: 'class' });
  protected readonly computedClass = computed(() => cn(FIELD, 'h-11', this.userClass()));
}

/** <select skSelect> — yerel açılır liste; ok simgesini sarmalayıcı çizer (bkz. iletişim formu). */
@Directive({
  selector: 'select[skSelect]',
  host: { '[class]': 'computedClass()' },
})
export class Select {
  readonly userClass = input('', { alias: 'class' });
  protected readonly computedClass = computed(() =>
    cn(FIELD, 'h-11 cursor-pointer appearance-none pr-10', this.userClass()),
  );
}

/** <textarea skTextarea rows="5"> */
@Directive({
  selector: 'textarea[skTextarea]',
  host: { '[class]': 'computedClass()' },
})
export class Textarea {
  readonly userClass = input('', { alias: 'class' });
  protected readonly computedClass = computed(() =>
    cn(FIELD, 'min-h-32 resize-y py-2.5 leading-relaxed', this.userClass()),
  );
}

/**
 * Yerel onay kutusu, özel görünüm: <input type="checkbox" skCheckbox>.
 * Yerel öğe kullanıldığı için klavye, form ve ekran okuyucu desteği eksiksizdir.
 */
@Directive({
  selector: 'input[type=checkbox][skCheckbox]',
  host: { '[class]': 'computedClass()' },
})
export class Checkbox {
  readonly userClass = input('', { alias: 'class' });
  protected readonly computedClass = computed(() =>
    cn(
      'peer relative mt-0.5 size-5 shrink-0 cursor-pointer appearance-none rounded-md border border-input bg-card',
      'transition-colors duration-150 checked:border-primary checked:bg-primary',
      "after:absolute after:inset-0 after:bg-primary-foreground after:opacity-0 after:content-[''] checked:after:opacity-100",
      "after:[mask:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M5 10.5l3 3 7-7' fill='none' stroke='black' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E\")_center/100%_no-repeat]",
      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
      'aria-invalid:border-destructive disabled:cursor-not-allowed disabled:opacity-50',
      this.userClass(),
    ),
  );
}

/** <label skLabel for="..."> */
@Directive({
  selector: 'label[skLabel]',
  host: { '[class]': 'computedClass()' },
})
export class Label {
  readonly userClass = input('', { alias: 'class' });
  protected readonly computedClass = computed(() =>
    cn('text-sm font-medium text-foreground', this.userClass()),
  );
}

/**
 * Alan sarmalayıcısı: görünür etiket + kontrol + yardım metni + hata (ui-ux-pro-max: input-labels,
 * error-placement). Kontrol, `${for}-hint` ve `${for}-error` kimliklerini aria-describedby ile bağlar.
 */
@Component({
  selector: 'sk-form-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-2' },
  template: `
    <label class="text-sm font-medium text-foreground" [attr.for]="for()">
      {{ label() }}
      @if (required()) {
        <span class="text-destructive" aria-hidden="true">*</span>
        <span class="sr-only">(zorunlu)</span>
      }
    </label>
    <ng-content />
    @if (hint() && !error()) {
      <p class="text-sm text-muted-foreground" [id]="for() + '-hint'">{{ hint() }}</p>
    }
    @if (error()) {
      <p
        class="flex items-start gap-1.5 text-sm font-medium text-destructive"
        role="alert"
        [id]="for() + '-error'"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          class="mt-0.5 size-4 shrink-0"
          fill="currentColor"
        >
          <path
            fill-rule="evenodd"
            d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-8-5a.75.75 0 0 1 .75.75v4.5a.75.75 0 0 1-1.5 0v-4.5A.75.75 0 0 1 10 5Zm0 10a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"
            clip-rule="evenodd"
          />
        </svg>
        {{ error() }}
      </p>
    }
  `,
})
export class FormField {
  readonly label = input.required<string>();
  readonly for = input.required<string>();
  readonly hint = input<string>();
  readonly error = input<string | null>();
  readonly required = input(false);
}
