import { Route, Routes } from '@angular/router';

import { type Lang, type Localized, localizePath } from './core/i18n/i18n';
import { breadcrumbJsonLd, ftfJsonLd, newsArticleJsonLd } from './core/seo/json-ld';
import type { PageSeo } from './core/seo/seo';
import { KVKK, PRIVACY } from './features/public/content/legal';
import { NEWS, newsPath } from './features/public/content/news';
import { DEV_ROUTES } from './dev-routes';

const seo = (s: PageSeo) => ({ seo: s });

/**
 * Kamuya açık sayfalar iki dilde üretilir (karar 0013): Türkçe kökte, İngilizcesi /en altında.
 * Yollar Türkçe yazılır; İngilizce yol core/i18n haritasından gelir.
 */
interface PageDef {
  /** Türkçe yol, ör. "/hakkimizda". */
  path: string;
  title: Localized<string>;
  description: Localized<string>;
  /** İçerik yolu adı (Ana Sayfa hariç). */
  crumb?: Localized<string>;
  load: Route['loadComponent'];
  data?: Record<string, unknown>;
  jsonLd?: (lang: Lang) => object[];
}

const PRODUCTS_CRUMB: Localized<string> = { tr: 'Ürünlerimiz', en: 'Products' };
const NEWS_CRUMB: Localized<string> = { tr: 'Haberler', en: 'News' };

const PAGES: PageDef[] = [
  {
    path: '/',
    title: {
      tr: 'Stark Kod | Teknopark İstanbul yazılım şirketi',
      en: 'Stark Kod | Software company at Teknopark Istanbul',
    },
    description: {
      tr: "Stark Kod, Teknopark İstanbul'da kurulan bir yazılım girişimi. Amiral ürünümüz Farm Technology And Finance (FTF) ile tarımı teknoloji ve finansla buluşturuyoruz.",
      en: 'Stark Kod is a software startup founded at Teknopark Istanbul. With our flagship product Farm Technology And Finance (FTF), we bring technology and finance to agriculture.',
    },
    load: () => import('./features/public/pages/home').then((m) => m.HomePage),
    data: { headerTone: 'dark' },
  },
  {
    path: '/hakkimizda',
    title: { tr: 'Hakkımızda | Stark Kod', en: 'About Us | Stark Kod' },
    description: {
      tr: "Stark Kod'un hikâyesi, misyonu, değerleri ve Teknopark İstanbul'daki yolculuğu. FTF, Stark Kod'un geliştirdiği ilk üründür.",
      en: "Stark Kod's story, mission, values and journey at Teknopark Istanbul. FTF is the first product developed by Stark Kod.",
    },
    crumb: { tr: 'Hakkımızda', en: 'About Us' },
    load: () => import('./features/public/pages/about').then((m) => m.AboutPage),
  },
  {
    path: '/urunler',
    title: { tr: 'Ürünlerimiz | Stark Kod', en: 'Products | Stark Kod' },
    description: {
      tr: "Stark Kod'un geliştirdiği yazılım ürünleri. Amiral ürünümüz Farm Technology And Finance (FTF): tarım teknolojisi ve finansı tek platformda buluşturur.",
      en: 'Software products developed by Stark Kod. Our flagship product, Farm Technology And Finance (FTF), brings agricultural technology and finance together in one platform.',
    },
    crumb: PRODUCTS_CRUMB,
    load: () => import('./features/public/pages/products').then((m) => m.ProductsPage),
  },
  {
    path: '/urunler/farm-technology-and-finance',
    title: {
      tr: 'Farm Technology And Finance (FTF) | Stark Kod',
      en: 'Farm Technology And Finance (FTF) | Stark Kod',
    },
    description: {
      tr: "Farm Technology And Finance (FTF), Stark Kod'un geliştirdiği tarımda karar destek uygulaması: yapay zekâ asistanı, akıllı uyarılar, kâr paneli, ekim senaryoları ve uydu takibi.",
      en: 'Farm Technology And Finance (FTF) is a decision support app for farming developed by Stark Kod: AI assistant, smart alerts, profit dashboard, planting scenarios and satellite monitoring.',
    },
    load: () => import('./features/public/pages/ftf').then((m) => m.FtfPage),
    jsonLd: (lang) => [
      ftfJsonLd(lang),
      breadcrumbJsonLd([
        { name: PRODUCTS_CRUMB[lang], path: localizePath('/urunler', lang) },
        {
          name: 'Farm Technology And Finance',
          path: localizePath('/urunler/farm-technology-and-finance', lang),
        },
      ]),
    ],
  },
  {
    path: '/haberler',
    title: { tr: 'Haberler | Stark Kod', en: 'News | Stark Kod' },
    description: {
      tr: "Stark Kod'dan haberler: şirketimizden ve amiral ürünümüz FTF'den duyurular.",
      en: 'News from Stark Kod: announcements about our company and our flagship product FTF.',
    },
    crumb: NEWS_CRUMB,
    load: () => import('./features/public/pages/news').then((m) => m.NewsPage),
  },
  {
    path: '/iletisim',
    title: { tr: 'İletişim | Stark Kod', en: 'Contact | Stark Kod' },
    description: {
      tr: "Stark Kod ile iletişime geçin: iş birliği, FTF demo talebi ve kariyer. Ofisimiz Teknopark İstanbul, Pendik'te.",
      en: 'Get in touch with Stark Kod about partnerships, FTF demo requests and careers. Our office is at Teknopark Istanbul, Pendik.',
    },
    crumb: { tr: 'İletişim', en: 'Contact' },
    load: () => import('./features/public/pages/contact').then((m) => m.ContactPage),
  },
];

/** Router yolu: "/en/about" → "about" (en dalının içinde), "/hakkimizda" → "hakkimizda". */
function routePath(fullPath: string, lang: Lang): string {
  const prefix = lang === 'en' ? /^\/en\/?/ : /^\//;
  return fullPath.replace(prefix, '');
}

function pageRoute(def: PageDef, lang: Lang): Route {
  const path = localizePath(def.path, lang);
  return {
    path: routePath(path, lang),
    title: def.title[lang],
    loadComponent: def.load,
    data: {
      ...def.data,
      ...seo({
        path,
        description: def.description[lang],
        jsonLd:
          def.jsonLd?.(lang) ??
          (def.crumb ? [breadcrumbJsonLd([{ name: def.crumb[lang], path }])] : []),
      }),
    },
  };
}

// Her haber için ayrı statik rota: prerender, sitemap ve SEO verisi otomatik (karar 0011).
function newsRoutes(lang: Lang): Route[] {
  return NEWS[lang].map((post) => {
    const path = newsPath(post);
    return {
      path: routePath(path, lang),
      title: `${post.title} | Stark Kod`,
      loadComponent: () => import('./features/public/pages/news-post').then((m) => m.NewsPostPage),
      data: {
        post,
        ...seo({
          path,
          description: post.summary,
          jsonLd: [
            newsArticleJsonLd({ ...post, path }),
            breadcrumbJsonLd([
              { name: NEWS_CRUMB[lang], path: localizePath('/haberler', lang) },
              { name: post.title, path },
            ]),
          ],
        }),
      },
    };
  });
}

const notFound = (lang: Lang): Route => ({
  path: '**',
  title: lang === 'en' ? 'Page not found | Stark Kod' : 'Sayfa bulunamadı | Stark Kod',
  loadComponent: () => import('./features/public/pages/not-found').then((m) => m.NotFoundPage),
  data: seo({
    path: lang === 'en' ? '/en/404' : '/404',
    description:
      lang === 'en'
        ? 'The page you are looking for was not found.'
        : 'Aradığınız sayfa bulunamadı.',
    noindex: true,
  }),
});

export const routes: Routes = [
  ...PAGES.map((p) => pageRoute(p, 'tr')),
  ...newsRoutes('tr'),
  {
    path: 'en',
    children: [...PAGES.map((p) => pageRoute(p, 'en')), ...newsRoutes('en'), notFound('en')],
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
    // Yönetici paneli (spec §13): tamamı lazy, noindex, analitik ve Lenis kapalı. Yalnızca Türkçe.
    path: 'panel',
    data: seo({ path: '/panel', description: 'Stark Kod yönetici paneli.', noindex: true }),
    loadChildren: () => import('./features/admin/admin.routes').then((m) => m.ADMIN_ROUTES),
  },
  ...DEV_ROUTES,
  {
    // Prerender edilir ve build sonrası 404.html olarak kopyalanır (scripts/postbuild.mjs).
    ...notFound('tr'),
    path: '404',
  },
  notFound('tr'),
];
