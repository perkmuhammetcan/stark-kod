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
  socials: { label: string; href: string; icon: 'linkedin' | 'x' | 'instagram' }[];
}

export const COMPANY: CompanyInfo = {
  name: 'Stark Kod',
  // TODO(STARK): ticari unvan (ör. "Stark Kod Yazılım A.Ş.")
  legalName: null,
  tagline: 'Gerçek sektör sorunlarına kalıcı yazılımlar.',
  shortDescription:
    "Stark Kod, Teknopark İstanbul'da kurulan bir yazılım girişimi. İlk ürünümüz Farm Technology And Finance ile tarımı teknoloji ve finansla buluşturuyoruz.",
  address: {
    // TODO(STARK): blok / kat / kapı numarası (spec §2 COMPANY_ADDRESS)
    line: 'Sanayi Mah. Teknopark Bulvarı No:1',
    district: 'Pendik',
    city: 'İstanbul',
    postalCode: '34906',
    full: 'Sanayi Mah. Teknopark Bulvarı No:1, 34906 Pendik/İstanbul',
  },
  location: 'Teknopark İstanbul, Pendik',
  // TODO(STARK): telefon
  phone: null,
  // TODO(STARK): e-posta
  email: null,
  // TODO(STARK): LinkedIn, X, Instagram bağlantıları
  socials: [],
};
