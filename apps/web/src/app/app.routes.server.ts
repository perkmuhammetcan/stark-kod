import { RenderMode, ServerRoute } from '@angular/ssr';

// Spec §4.5: kamuya açık sayfalar build sırasında prerender edilir,
// yönetici paneli yalnızca istemcide render edilir.
export const serverRoutes: ServerRoute[] = [
  { path: 'panel', renderMode: RenderMode.Client },
  { path: 'panel/**', renderMode: RenderMode.Client },
  { path: '**', renderMode: RenderMode.Prerender },
];
