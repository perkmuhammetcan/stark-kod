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
