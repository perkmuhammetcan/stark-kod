import { type Lang, localizePath } from '../core/i18n/i18n';

/**
 * Site menüsü — spec §8: Ana Sayfa · Hakkımızda · Ürünlerimiz (açılır: FTF) · Haberler (Faz 6) · İletişim
 * + "Bize Ulaşın". İki dilli (karar 0013): yollar Türkçe yazılır, dile göre çevrilir.
 */
export interface NavLink {
  label: string;
  path: string;
  /** Analitik için tıklama kimliği (spec §10.1). Dilden bağımsızdır. */
  track: string;
  description?: string;
  exact?: boolean;
  children?: NavLink[];
}

interface NavDef {
  label: [tr: string, en: string];
  path: string;
  track: string;
  description?: [tr: string, en: string];
  exact?: boolean;
  children?: NavDef[];
}

const MAIN: NavDef[] = [
  { label: ['Ana Sayfa', 'Home'], path: '/', track: 'nav-home', exact: true },
  { label: ['Hakkımızda', 'About'], path: '/hakkimizda', track: 'nav-about' },
  {
    label: ['Ürünlerimiz', 'Products'],
    path: '/urunler',
    track: 'nav-products',
    children: [
      {
        label: ['Farm Technology And Finance', 'Farm Technology And Finance'],
        path: '/urunler/farm-technology-and-finance',
        track: 'nav-products-ftf',
        description: [
          'Çiftçiler için karar destek uygulaması; amiral ürünümüz.',
          'A decision support app for farmers; our flagship product.',
        ],
      },
      {
        label: ['Tüm ürünler', 'All products'],
        path: '/urunler',
        track: 'nav-products-all',
        description: ['Stark Kod ürün ailesine genel bakış.', 'An overview of Stark Kod products.'],
        exact: true,
      },
    ],
  },
  { label: ['Haberler', 'News'], path: '/haberler', track: 'nav-news' },
  { label: ['İletişim', 'Contact'], path: '/iletisim', track: 'nav-contact' },
];

const CTA: NavDef = {
  label: ['Bize Ulaşın', 'Contact Us'],
  path: '/iletisim',
  track: 'nav-cta-contact',
};

/** KVKK ve Gizlilik yalnızca Türkçedir (karar 0013); İngilizce sitede "(Türkçe)" notuyla bağlanır. */
const LEGAL: NavDef[] = [
  {
    label: ['KVKK Aydınlatma Metni', 'Privacy Notice (KVKK, in Turkish)'],
    path: '/kvkk',
    track: 'footer-kvkk',
  },
  {
    label: ['Gizlilik Politikası', 'Privacy Policy (in Turkish)'],
    path: '/gizlilik',
    track: 'footer-privacy',
  },
];

function resolve(def: NavDef, lang: Lang): NavLink {
  const i = lang === 'en' ? 1 : 0;
  return {
    label: def.label[i],
    path: localizePath(def.path, lang),
    track: def.track,
    ...(def.description ? { description: def.description[i] } : {}),
    ...(def.exact ? { exact: true } : {}),
    ...(def.children ? { children: def.children.map((c) => resolve(c, lang)) } : {}),
  };
}

const cache = new Map<string, unknown>();
function memo<T>(key: string, build: () => T): T {
  if (!cache.has(key)) cache.set(key, build());
  return cache.get(key) as T;
}

export const mainNav = (lang: Lang): NavLink[] =>
  memo(`main-${lang}`, () => MAIN.map((d) => resolve(d, lang)));
export const contactCta = (lang: Lang): NavLink => memo(`cta-${lang}`, () => resolve(CTA, lang));
export const legalNav = (lang: Lang): NavLink[] =>
  memo(`legal-${lang}`, () => LEGAL.map((d) => resolve(d, lang)));
