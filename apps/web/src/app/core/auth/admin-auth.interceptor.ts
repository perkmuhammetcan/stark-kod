import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, from, switchMap, throwError } from 'rxjs';

import { AuthService } from './auth.service';

const ADMIN_API = /^\/api\/admin(?:\/|$)/;

/**
 * Yalnızca /api/admin/* isteklerine Bearer token ekler (spec §16 Faz 4). Diğer istekler
 * (ör. /api/collect, /api/contact) olduğu gibi geçer.
 * 401 → oturum kapatılır ve giriş sayfasına gidilir; 403 → "Yetkiniz yok" durumu.
 */
export const adminAuthInterceptor: HttpInterceptorFn = (req, next) => {
  if (!ADMIN_API.test(req.url)) return next(req);

  const auth = inject(AuthService);
  const router = inject(Router);

  return from(auth.accessToken()).pipe(
    switchMap((token) =>
      next(token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req),
    ),
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse) {
        if (error.status === 403) {
          auth.forbidden.set(true);
        } else if (error.status === 401) {
          void auth
            .signOut()
            .then(() => router.navigate(['/panel/giris'], { queryParams: { r: router.url } }));
        }
      }
      return throwError(() => error);
    }),
  );
};
