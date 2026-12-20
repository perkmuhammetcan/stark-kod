import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from './auth.service';

/** Oturum yoksa /panel/giris'e yönlendirir; dönüş adresi `?r=` ile taşınır (spec §13.1). */
export const authGuard: CanActivateFn = async (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  await auth.init();
  if (auth.isSignedIn()) return true;
  return router.createUrlTree(['/panel/giris'], { queryParams: { r: state.url } });
};

/** Giriş yapmış kullanıcı giriş sayfasına gelirse panele gönderilir. */
export const guestGuard: CanActivateFn = async () => {
  // inject() yalnızca ilk await'ten önce çalışır (injection context); Router önce alınır.
  const auth = inject(AuthService);
  const router = inject(Router);
  await auth.init();
  return auth.isSignedIn() ? router.createUrlTree(['/panel']) : true;
};

/** Yalnızca uygulama içi /panel adreslerine dönülür (açık yönlendirme yok). */
export function safeReturnUrl(value: string | null | undefined): string {
  return value && /^\/panel(?:[/?#]|$)/.test(value) && !value.startsWith('/panel/giris')
    ? value
    : '/panel';
}
