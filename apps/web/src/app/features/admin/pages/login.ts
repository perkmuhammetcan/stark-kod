import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { AuthService, SignInError } from '../../../core/auth/auth.service';
import { safeReturnUrl } from '../../../core/auth/auth.guard';
import { Button } from '../../../shared/ui/button';
import { Input } from '../../../shared/ui/form-controls';
import { Logo } from '../../../shared/ui/logo';

const MESSAGES: Record<SignInError, string> = {
  invalid: 'E-posta ya da şifre hatalı.',
  network: 'Giriş servisine ulaşılamadı. Bağlantınızı kontrol edip tekrar deneyin.',
  unconfigured: 'Giriş servisi yapılandırılmamış (SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY).',
};

/**
 * /panel/giris (spec §13.1): e-posta + şifre. Kayıt seçeneği yoktur; yöneticiler Supabase
 * panelinden davet edilir ve admin_users tablosuna eklenir (bkz. README).
 */
@Component({
  selector: 'sk-panel-login',
  imports: [RouterLink, Button, Input, Logo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'flex min-h-dvh items-center justify-center bg-background px-4 py-10 text-foreground',
  },
  template: `
    <main class="w-full max-w-sm">
      <a routerLink="/" class="mx-auto mb-8 flex w-fit" aria-label="Stark Kod ana sayfa">
        <sk-logo variant="lockup" [height]="36" label="" />
      </a>
      <div class="rounded-2xl bg-card p-6 shadow-sm ring-1 ring-foreground/[0.06] sm:p-8">
        <h1 class="text-display-sm">Yönetici girişi</h1>
        <p class="mt-1 text-sm text-muted-foreground">
          Analitik paneline erişmek için giriş yapın.
        </p>

        <form class="mt-6 flex flex-col gap-4" (submit)="submit($event)" novalidate>
          <label class="flex flex-col gap-1.5 text-sm font-medium">
            E-posta
            <input
              skInput
              type="email"
              name="email"
              autocomplete="username"
              required
              [value]="email()"
              (input)="email.set($any($event.target).value)"
              [attr.aria-invalid]="error() ? true : null"
              [attr.aria-describedby]="error() ? 'giris-hata' : null"
            />
          </label>
          <label class="flex flex-col gap-1.5 text-sm font-medium">
            Şifre
            <input
              skInput
              type="password"
              name="password"
              autocomplete="current-password"
              required
              [value]="password()"
              (input)="password.set($any($event.target).value)"
              [attr.aria-invalid]="error() ? true : null"
              [attr.aria-describedby]="error() ? 'giris-hata' : null"
            />
          </label>

          @if (error()) {
            <p id="giris-hata" class="text-sm text-destructive" role="alert">{{ error() }}</p>
          }

          <button skButton type="submit" class="mt-1 w-full" [disabled]="busy()">
            {{ busy() ? 'Giriş yapılıyor…' : 'Giriş yap' }}
          </button>
        </form>
      </div>
      <p class="mt-6 text-center text-xs text-muted-foreground">
        Erişiminiz yoksa Stark Kod yöneticinizle iletişime geçin.
      </p>
    </main>
  `,
})
export class LoginPage {
  /** Dönüş adresi (?r=). */
  readonly r = input<string | undefined>();

  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly email = signal('');
  protected readonly password = signal('');
  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(
    this.auth.configured ? null : MESSAGES.unconfigured,
  );

  protected async submit(event: Event): Promise<void> {
    event.preventDefault();
    const email = this.email().trim();
    if (!email || !this.password()) {
      this.error.set('E-posta ve şifre gerekli.');
      return;
    }
    this.busy.set(true);
    this.error.set(null);
    const result = await this.auth.signIn(email, this.password());
    this.busy.set(false);
    if (result) {
      this.error.set(MESSAGES[result]);
      return;
    }
    this.password.set('');
    await this.router.navigateByUrl(safeReturnUrl(this.r()));
  }
}
