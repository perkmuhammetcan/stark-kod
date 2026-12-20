import { Routes } from '@angular/router';

/**
 * Yalnızca geliştirme build'inde bulunan rotalar. Production build'de angular.json
 * fileReplacements ile dev-routes.prod.ts (boş liste) kullanılır; styleguide paketlenmez.
 */
export const DEV_ROUTES: Routes = [
  {
    path: '_styleguide',
    title: 'Styleguide | Stark Kod',
    loadComponent: () => import('./features/styleguide/styleguide').then((m) => m.Styleguide),
  },
];
