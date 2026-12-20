/** Site menüsü — spec §8: Ana Sayfa · Hakkımızda · Ürünlerimiz (açılır: FTF) · Haberler (Faz 6) · İletişim + "Bize Ulaşın". */
export interface NavLink {
  label: string;
  path: string;
  /** Analitik için tıklama kimliği (spec §10.1). */
  track: string;
  description?: string;
  exact?: boolean;
  children?: NavLink[];
}

export const MAIN_NAV: NavLink[] = [
  { label: 'Ana Sayfa', path: '/', track: 'nav-home', exact: true },
  { label: 'Hakkımızda', path: '/hakkimizda', track: 'nav-about' },
  {
    label: 'Ürünlerimiz',
    path: '/urunler',
    track: 'nav-products',
    children: [
      {
        label: 'Farm Technology And Finance',
        path: '/urunler/farm-technology-and-finance',
        track: 'nav-products-ftf',
        description: 'Çiftçiler için karar destek uygulaması; amiral ürünümüz.',
      },
      {
        label: 'Tüm ürünler',
        path: '/urunler',
        track: 'nav-products-all',
        description: 'Stark Kod ürün ailesine genel bakış.',
        exact: true,
      },
    ],
  },
  { label: 'Haberler', path: '/haberler', track: 'nav-news' },
  { label: 'İletişim', path: '/iletisim', track: 'nav-contact' },
];

export const CONTACT_CTA: NavLink = {
  label: 'Bize Ulaşın',
  path: '/iletisim',
  track: 'nav-cta-contact',
};

export const LEGAL_NAV: NavLink[] = [
  { label: 'KVKK Aydınlatma Metni', path: '/kvkk', track: 'footer-kvkk' },
  { label: 'Gizlilik Politikası', path: '/gizlilik', track: 'footer-privacy' },
];
