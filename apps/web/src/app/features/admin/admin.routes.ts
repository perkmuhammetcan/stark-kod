import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { Routes } from '@angular/router';
import { provideEchartsCore } from 'ngx-echarts';

import { adminAuthInterceptor } from '../../core/auth/admin-auth.interceptor';
import { authGuard, guestGuard } from '../../core/auth/auth.guard';

/**
 * /panel rotaları (spec §13). Tamamı lazy: supabase-js, ECharts ve bu kod kamuya açık sitenin
 * paketine girmez. Panelin kendi HttpClient'ı yalnızca /api/admin/* isteklerine token ekler.
 * SEO: rotalar noindex (üst rota data.seo), istemcide render edilir (app.routes.server.ts).
 */
export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    providers: [
      provideHttpClient(withFetch(), withInterceptors([adminAuthInterceptor])),
      provideEchartsCore({ echarts: () => import('./ui/echarts-setup').then((m) => m.default) }),
    ],
    children: [
      {
        path: 'giris',
        title: 'Yönetici Girişi | Stark Kod',
        canActivate: [guestGuard],
        loadComponent: () => import('./pages/login').then((m) => m.LoginPage),
      },
      {
        path: '',
        canActivate: [authGuard],
        loadComponent: () => import('./panel-shell').then((m) => m.PanelShell),
        children: [
          {
            path: '',
            pathMatch: 'full',
            title: 'Genel Bakış | Panel',
            loadComponent: () => import('./pages/overview').then((m) => m.OverviewPage),
          },
          {
            path: 'sayfalar',
            title: 'Sayfalar | Panel',
            loadComponent: () => import('./pages/pages-page').then((m) => m.PagesPage),
          },
          {
            path: 'tiklamalar',
            title: 'Tıklamalar | Panel',
            loadComponent: () => import('./pages/clicks-page').then((m) => m.ClicksPage),
          },
          {
            path: 'mesajlar',
            title: 'Mesajlar | Panel',
            loadComponent: () => import('./pages/messages-page').then((m) => m.MessagesPage),
          },
          { path: '**', redirectTo: '' },
        ],
      },
    ],
  },
];
