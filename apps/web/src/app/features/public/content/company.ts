import type { Localized } from '../../../core/i18n/i18n';

/**
 * Stark Kod şirket bilgileri — tek kaynak (spec §2). Bilinmeyen alanlar `null` ve TODO(STARK) ile işaretli;
 * `null` olan alanlar arayüzde hiç gösterilmez (uydurma iletişim bilgisi yazılmaz).
 */
export interface CompanyInfo {
  name: string;
  legalName: string | null;
  tagline: string;
  shortDescription: string;
  address: { line: string; district: string; city: string; postalCode: string; full: string };
  location: string;
  phone: string | null;
  email: string | null;
  /** Görünen ad + bağlantı (ör. { label: 'LinkedIn', href: 'https://…' }). */
  socials: { label: string; href: string }[];
  /** TODO(STARK): kuruluş yılı (JSON-LD foundingDate). */
  foundingYear: number | null;
}

export const COMPANY: CompanyInfo = {
  name: 'Stark Kod',
  // TODO(STARK): ticari unvan (ör. "Stark Kod Yazılım A.Ş.")
  legalName: null,
  tagline: 'Gerçek sektör sorunlarına kalıcı yazılımlar.',
  shortDescription:
    "Stark Kod, Teknopark İstanbul'da kurulan bir yazılım girişimi. İlk ürünümüz Farm Technology And Finance ile tarımı teknoloji ve finansla buluşturuyoruz.",
  address: {
    // Karar 0004: Teknopark İstanbul'un genel adresi yeterli; blok/kat gösterilmez.
    line: 'Sanayi Mah. Teknopark Bulvarı No:1',
    district: 'Pendik',
    city: 'İstanbul',
    postalCode: '34906',
    full: 'Sanayi Mah. Teknopark Bulvarı No:1, 34906 Pendik/İstanbul',
  },
  location: 'Teknopark İstanbul, Pendik',
  // TODO(STARK): telefon — kullanıcı daha sonra verecek (karar 0004). Boşken gösterilmez.
  phone: null,
  // Karar 0004: kurumsal e-posta gelene kadar bu adres kullanılır.
  email: 'starkkod36@gmail.com',
  // TODO(STARK): sosyal bağlantılar — kullanıcı daha sonra verecek (karar 0004). Boşken gösterilmez.
  socials: [],
  // TODO(STARK): kuruluş yılı — kullanıcı daha sonra verecek (karar 0004). Boşken gösterilmez.
  foundingYear: null,
};

/** Dile göre değişen şirket metinleri (karar 0013); adres ve iletişim bilgileri dilden bağımsızdır. */
export const COMPANY_TEXT: Localized<Pick<CompanyInfo, 'tagline' | 'shortDescription'>> = {
  tr: { tagline: COMPANY.tagline, shortDescription: COMPANY.shortDescription },
  en: {
    tagline: 'Lasting software for real industry problems.',
    shortDescription:
      'Stark Kod is a software startup founded at Teknopark Istanbul. With our first product, Farm Technology And Finance, we bring technology and finance to agriculture.',
  },
};

/** Teknopark İstanbul'a Google Haritalar yol tarifi (karar 0004: gömülü harita yok). */
export const DIRECTIONS_URL = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
  `Teknopark İstanbul, ${COMPANY.address.full}`,
)}`;
