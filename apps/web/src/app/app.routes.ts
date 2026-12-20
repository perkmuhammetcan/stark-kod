import { Routes } from '@angular/router';

import { DEV_ROUTES } from './dev-routes';

// Faz 0: tüm rotalar geçici sayfa bileşenini kullanır (spec §8 site haritası).
// Gerçek sayfalar Faz 2 (kamuya açık) ve Faz 4 (panel) ile gelir.
const placeholder = () => import('./shared/ui/page-placeholder').then((m) => m.PagePlaceholder);

export const routes: Routes = [
  { path: '', title: 'Stark Kod', loadComponent: placeholder, data: { heading: 'Ana Sayfa' } },
  {
    path: 'hakkimizda',
    title: 'Hakkımızda | Stark Kod',
    loadComponent: placeholder,
    data: { heading: 'Hakkımızda' },
  },
  {
    path: 'urunler',
    title: 'Ürünlerimiz | Stark Kod',
    loadComponent: placeholder,
    data: { heading: 'Ürünlerimiz' },
  },
  {
    path: 'urunler/farm-technology-and-finance',
    title: 'Farm Technology And Finance (FTF) | Stark Kod',
    loadComponent: placeholder,
    data: { heading: 'Farm Technology And Finance' },
  },
  {
    path: 'iletisim',
    title: 'İletişim | Stark Kod',
    loadComponent: placeholder,
    data: { heading: 'İletişim' },
  },
  {
    path: 'kvkk',
    title: 'KVKK Aydınlatma Metni | Stark Kod',
    loadComponent: placeholder,
    data: { heading: 'KVKK Aydınlatma Metni' },
  },
  {
    path: 'gizlilik',
    title: 'Gizlilik Politikası | Stark Kod',
    loadComponent: placeholder,
    data: { heading: 'Gizlilik Politikası' },
  },
  {
    path: 'panel',
    children: [
      {
        path: 'giris',
        title: 'Yönetici Girişi | Stark Kod',
        loadComponent: placeholder,
        data: { heading: 'Yönetici Girişi' },
      },
      {
        path: 'sayfalar',
        title: 'Sayfalar | Panel',
        loadComponent: placeholder,
        data: { heading: 'Sayfa Analizi' },
      },
      {
        path: 'tiklamalar',
        title: 'Tıklamalar | Panel',
        loadComponent: placeholder,
        data: { heading: 'Tıklama Analizi' },
      },
      {
        path: '',
        pathMatch: 'full',
        title: 'Genel Bakış | Panel',
        loadComponent: placeholder,
        data: { heading: 'Genel Bakış' },
      },
    ],
  },
  ...DEV_ROUTES,
  {
    path: '**',
    title: 'Sayfa bulunamadı | Stark Kod',
    loadComponent: placeholder,
    data: { heading: 'Sayfa bulunamadı' },
  },
];
