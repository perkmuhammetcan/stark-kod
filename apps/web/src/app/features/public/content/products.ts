import { type Localized, localizePath } from '../../../core/i18n/i18n';

/**
 * Stark Kod ürün kataloğu (spec §8.2). Yeni ürün = bu diziye tek kayıt + (varsa) ürün sayfası rotası.
 * Ürünler Stark Kod'un ürünleridir; hiçbiri şirket gibi anlatılmaz.
 */
export type ProductStatus = 'gelistiriliyor' | 'pilot' | 'yayinda';

export interface Product {
  slug: string;
  name: string;
  shortName: string;
  /** Tek cümlelik değer önerisi. */
  tagline: string;
  summary: string;
  status: ProductStatus;
  /** Durum etiketinin yanında gösterilen kısa not (ör. mobil uygulama durumu). */
  statusNote?: string;
  /** Ürün sayfası yolu. */
  path: string;
  /** Kapsam: data-brand değeri (tokens.css). */
  brand: 'ftf' | null;
  highlights: string[];
  featured: boolean;
}

export const STATUS_LABEL: Record<ProductStatus, string> = {
  gelistiriliyor: 'Geliştiriliyor',
  pilot: 'Pilot aşamada',
  yayinda: 'Yayında',
};

export const PRODUCTS: Product[] = [
  {
    slug: 'farm-technology-and-finance',
    name: 'Farm Technology And Finance',
    shortName: 'FTF',
    tagline: 'Tarım teknolojisi ve finans alanında karar destek uygulaması.',
    summary:
      'FTF; tarla kaydı, yapay zekâ asistanı, akıllı uyarılar, kâr paneli, ekim senaryoları ve uydu takibini çiftçi için tek uygulamada bir araya getirir.',
    // Karar 0004: web uygulaması yayında, mobil uygulama geliştiriliyor.
    status: 'yayinda',
    statusNote: 'Mobil uygulama geliştiriliyor',
    path: '/urunler/farm-technology-and-finance',
    brand: 'ftf',
    highlights: [
      'Yapay zekâ tarım asistanı',
      'Hava durumuna göre akıllı uyarılar',
      'Kâr paneli ve "Ne ekmeliyim?" senaryoları',
      'Uydu ile tarla takibi',
    ],
    featured: true,
  },
];

/** İngilizce ürün metinleri (karar 0013); yapı ve kimlikler Türkçeyle aynıdır. */
const STATUS_LABEL_EN: Record<ProductStatus, string> = {
  gelistiriliyor: 'In development',
  pilot: 'In pilot',
  yayinda: 'Live',
};

const PRODUCTS_EN: Product[] = PRODUCTS.map((p) =>
  p.slug === 'farm-technology-and-finance'
    ? {
        ...p,
        tagline: 'A decision support app for agricultural technology and finance.',
        summary:
          'FTF brings field records, an AI assistant, smart alerts, a profit dashboard, planting scenarios and satellite monitoring together in a single app for farmers.',
        statusNote: 'Mobile app in development',
        path: localizePath(p.path, 'en'),
        highlights: [
          'AI farming assistant',
          'Smart weather-based alerts',
          'Profit dashboard and "What should I plant?" scenarios',
          'Satellite field monitoring',
        ],
      }
    : { ...p, path: localizePath(p.path, 'en') },
);

export const PRODUCT_CONTENT: Localized<{
  products: Product[];
  statusLabel: Record<ProductStatus, string>;
}> = {
  tr: { products: PRODUCTS, statusLabel: STATUS_LABEL },
  en: { products: PRODUCTS_EN, statusLabel: STATUS_LABEL_EN },
};
