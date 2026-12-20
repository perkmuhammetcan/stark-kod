import { Routes } from '@angular/router';

import { breadcrumbJsonLd, ftfJsonLd, newsArticleJsonLd } from './core/seo/json-ld';
import type { PageSeo } from './core/seo/seo';
import { KVKK, PRIVACY } from './features/public/content/legal';
import { NEWS, newsPath } from './features/public/content/news';
import { DEV_ROUTES } from './dev-routes';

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
        "Farm Technology And Finance (FTF), Stark Kod'un geliştirdiği tarımda karar destek uygulaması: yapay zekâ asistanı, akıllı uyarılar, kâr paneli, ekim senaryoları ve uydu takibi.",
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
    path: 'haberler',
    title: 'Haberler | Stark Kod',
    loadComponent: () => import('./features/public/pages/news').then((m) => m.NewsPage),
    data: seo({
      path: '/haberler',
      description: "Stark Kod'dan haberler: şirketimizden ve amiral ürünümüz FTF'den duyurular.",
      jsonLd: [breadcrumbJsonLd([{ name: 'Haberler', path: '/haberler' }])],
    }),
  },
  // Her haber için ayrı statik rota: prerender, sitemap ve SEO verisi otomatik (karar 0011).
  ...NEWS.map((post) => ({
    path: newsPath(post).slice(1),
    title: `${post.title} | Stark Kod`,
    loadComponent: () => import('./features/public/pages/news-post').then((m) => m.NewsPostPage),
    data: {
      post,
      ...seo({
        path: newsPath(post),
        description: post.summary,
        jsonLd: [
          newsArticleJsonLd({ ...post, path: newsPath(post) }),
          breadcrumbJsonLd([
            { name: 'Haberler', path: '/haberler' },
            { name: post.title, path: newsPath(post) },
          ]),
        ],
      }),
    },
  })),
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
    // Yönetici paneli (spec §13): tamamı lazy, noindex, analitik ve Lenis kapalı.
    path: 'panel',
    data: seo({ path: '/panel', description: 'Stark Kod yönetici paneli.', noindex: true }),
    loadChildren: () => import('./features/admin/admin.routes').then((m) => m.ADMIN_ROUTES),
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
