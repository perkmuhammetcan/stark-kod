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
    tagline: 'Tarımı teknoloji ve finansla buluşturan yazılım.',
    summary:
      'FTF; tarladan gelen veriyi, üreticinin finansmana erişimini ve hasat sonrası tedarik zincirini tek bir platformda bir araya getirir.',
    // Karar 0004: web uygulaması yayında, mobil uygulama geliştiriliyor.
    status: 'yayinda',
    statusNote: 'Mobil uygulama geliştiriliyor',
    path: '/urunler/farm-technology-and-finance',
    brand: 'ftf',
    highlights: [
      'Akıllı tarım ve IoT izleme',
      'Tarımsal veri analitiği',
      'Üretici finansmanı ve kredi skorlama',
      'Hasat ve tedarik zinciri finansmanı',
    ],
    featured: true,
  },
];
