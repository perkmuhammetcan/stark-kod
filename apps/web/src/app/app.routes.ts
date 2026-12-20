import { Routes } from '@angular/router';

import { breadcrumbJsonLd, ftfJsonLd } from './core/seo/json-ld';
import type { PageSeo } from './core/seo/seo';
import { KVKK, PRIVACY } from './features/public/content/legal';
import { DEV_ROUTES } from './dev-routes';

// Panel rotaları Faz 4'e kadar geçici sayfa bileşenini kullanır (spec §8 site haritası).
const placeholder = () => import('./shared/ui/page-placeholder').then((m) => m.PagePlaceholder);
const seo = (s: PageSeo) => ({ seo: s });

export const routes: Routes = [
  {
    path: '',
    title: 'Stark Kod | Teknopark İstanbul yazılım şirketi',
    loadComponent: () => import('./features/public/pages/home').then((m) => m.HomePage),
    data: {
      headerTone: 'dark',
      ...seo({
        path: '/',
        description:
          "Stark Kod, Teknopark İstanbul'da kurulan bir yazılım girişimi. Amiral ürünümüz Farm Technology And Finance (FTF) ile tarımı teknoloji ve finansla buluşturuyoruz.",
      }),
    },
  },
  {
    path: 'hakkimizda',
    title: 'Hakkımızda | Stark Kod',
    loadComponent: () => import('./features/public/pages/about').then((m) => m.AboutPage),
    data: seo({
      path: '/hakkimizda',
      description:
        "Stark Kod'un hikâyesi, misyonu, değerleri ve Teknopark İstanbul'daki yolculuğu. FTF, Stark Kod'un geliştirdiği ilk üründür.",
      jsonLd: [breadcrumbJsonLd([{ name: 'Hakkımızda', path: '/hakkimizda' }])],
    }),
  },
  {
    path: 'urunler',
    title: 'Ürünlerimiz | Stark Kod',
    loadComponent: () => import('./features/public/pages/products').then((m) => m.ProductsPage),
    data: seo({
      path: '/urunler',
      description:
        "Stark Kod'un geliştirdiği yazılım ürünleri. Amiral ürünümüz Farm Technology And Finance (FTF): tarım teknolojisi ve finansı tek platformda buluşturur.",
      jsonLd: [breadcrumbJsonLd([{ name: 'Ürünlerimiz', path: '/urunler' }])],
    }),
  },
  {
    path: 'urunler/farm-technology-and-finance',
    title: 'Farm Technology And Finance (FTF) | Stark Kod',
    loadComponent: () => import('./features/public/pages/ftf').then((m) => m.FtfPage),
    data: seo({
      path: '/urunler/farm-technology-and-finance',
      description:
        "Farm Technology And Finance (FTF), Stark Kod'un geliştirdiği tarım teknolojisi ve finans yazılımı: IoT izleme, veri analitiği, üretici finansmanı ve tedarik zinciri finansmanı.",
      jsonLd: [
        ftfJsonLd(),
        breadcrumbJsonLd([
          { name: 'Ürünlerimiz', path: '/urunler' },
          { name: 'Farm Technology And Finance', path: '/urunler/farm-technology-and-finance' },
        ]),
      ],
    }),
  },
  {
    path: 'iletisim',
    title: 'İletişim | Stark Kod',
    loadComponent: () => import('./features/public/pages/contact').then((m) => m.ContactPage),
    data: seo({
      path: '/iletisim',
      description:
        "Stark Kod ile iletişime geçin: iş birliği, FTF demo talebi ve kariyer. Ofisimiz Teknopark İstanbul, Pendik'te.",
      jsonLd: [breadcrumbJsonLd([{ name: 'İletişim', path: '/iletisim' }])],
    }),
  },
  {
    path: 'kvkk',
    title: 'KVKK Aydınlatma Metni | Stark Kod',
    loadComponent: () => import('./features/public/pages/legal').then((m) => m.LegalPage),
    data: {
      doc: KVKK,
      ...seo({
        path: '/kvkk',
        description: '6698 sayılı KVKK kapsamında Stark Kod kişisel veri aydınlatma metni.',
      }),
    },
  },
  {
    path: 'gizlilik',
    title: 'Gizlilik Politikası | Stark Kod',
    loadComponent: () => import('./features/public/pages/legal').then((m) => m.LegalPage),
    data: {
      doc: PRIVACY,
      ...seo({
        path: '/gizlilik',
        description:
          'Stark Kod gizlilik politikası: çerez kullanmayız, anonim ziyaret istatistikleri tutarız ve IP adresinizi saklamayız.',
      }),
    },
  },
  {
    path: 'panel',
    data: seo({ path: '/panel', description: 'Stark Kod yönetici paneli.', noindex: true }),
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
    // Prerender edilir ve build sonrası 404.html olarak kopyalanır (scripts/postbuild.mjs).
    path: '404',
    title: 'Sayfa bulunamadı | Stark Kod',
    loadComponent: () => import('./features/public/pages/not-found').then((m) => m.NotFoundPage),
    data: seo({ path: '/404', description: 'Aradığınız sayfa bulunamadı.', noindex: true }),
  },
  {
    path: '**',
    title: 'Sayfa bulunamadı | Stark Kod',
    loadComponent: () => import('./features/public/pages/not-found').then((m) => m.NotFoundPage),
    data: seo({ path: '/404', description: 'Aradığınız sayfa bulunamadı.', noindex: true }),
  },
];
