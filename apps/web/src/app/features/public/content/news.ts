/**
 * Haberler (Faz 6, karar 0011). Yeni haber = bu diziye tek kayıt; rota, sitemap ve JSON-LD
 * otomatik üretilir. Kural: yalnızca doğrulanmış bilgi yazılır; tarih ve rakam uydurulmaz.
 * Sıra önemsizdir, liste tarihe göre (yeniden eskiye) sıralanır.
 */

export type NewsTag = 'Şirket' | 'Ürün';

export interface NewsBlock {
  /** Ara başlık (h2) ya da paragraf. */
  kind: 'h2' | 'p';
  text: string;
}

export interface NewsLink {
  label: string;
  /** Uygulama içi yol ("/...") ya da https adresi. */
  href: string;
}

export interface NewsPost {
  slug: string;
  title: string;
  /** yyyy-MM-dd (Europe/Istanbul) */
  date: string;
  tag: NewsTag;
  /** Liste kartı ve meta description (≤ 160 karakter). */
  summary: string;
  /** FTF haberleri ürün vurgu renkleriyle görünür. */
  brand?: 'ftf';
  body: NewsBlock[];
  links?: NewsLink[];
}

const POSTS: NewsPost[] = [
  {
    slug: 'stark-kod-web-sitesi-yayinda',
    title: 'Stark Kod web sitesi yayında',
    date: '2026-12-20',
    tag: 'Şirket',
    summary:
      "Yeni web sitemizde Stark Kod'u, amiral ürünümüz FTF'yi ve bize nasıl ulaşabileceğinizi tek yerde topladık.",
    body: [
      {
        kind: 'p',
        text: "Teknopark İstanbul'da kurulan bir yazılım girişimi olarak web sitemizi yayına aldık. Sitede kim olduğumuzu, neler geliştirdiğimizi ve bizimle nasıl iletişime geçebileceğinizi bulabilirsiniz.",
      },
      { kind: 'h2', text: 'Sitede neler var?' },
      {
        kind: 'p',
        text: 'Ürünlerimiz bölümünde amiral ürünümüz Farm Technology And Finance (FTF) ayrıntılı olarak anlatılıyor. İletişim sayfasındaki formdan iş birliği, FTF demo talebi ya da kariyer konularında bize yazabilirsiniz.',
      },
      { kind: 'h2', text: 'Gizliliğinize saygı' },
      {
        kind: 'p',
        text: 'Sitemizde çerez kullanmıyoruz. Ziyaret istatistiklerini anonim tutuyoruz ve IP adresinizi saklamıyoruz. Ayrıntılar Gizlilik Politikası sayfamızda.',
      },
    ],
    links: [
      { label: 'Ürünlerimizi inceleyin', href: '/urunler' },
      { label: 'Gizlilik Politikası', href: '/gizlilik' },
    ],
  },
  {
    slug: 'ftf-web-uygulamasi-kullanimda-mobil-uygulama-yolda',
    title: 'FTF web uygulaması kullanımda, mobil uygulama yolda',
    date: '2026-12-20',
    tag: 'Ürün',
    brand: 'ftf',
    summary:
      "Farm Technology And Finance'in web uygulaması kullanıma açık; mobil uygulaması üzerinde çalışmaya devam ediyoruz.",
    body: [
      {
        kind: 'p',
        text: "Farm Technology And Finance (FTF), Stark Kod'un geliştirdiği, tarım teknolojisi ve finans alanında bir karar destek uygulaması. FTF'nin web uygulaması kullanıma açık.",
      },
      { kind: 'h2', text: 'FTF ne yapıyor?' },
      {
        kind: 'p',
        text: 'FTF tarlanın bilgisini tek kayıtta topluyor, durumu izliyor ve çiftçiye seçenekleri varsayımlarıyla birlikte gösteriyor. Kararı her zaman çiftçi veriyor; FTF yalnızca bu kararı veriyle destekliyor.',
      },
      { kind: 'h2', text: 'Sırada ne var?' },
      {
        kind: 'p',
        text: "Tarlada telefondan kullanılabilmesi için FTF'nin mobil uygulamasını geliştiriyoruz. Yayına girdiğinde bu sayfadan duyuracağız.",
      },
    ],
    links: [
      { label: "FTF'yi inceleyin", href: '/urunler/farm-technology-and-finance' },
      { label: 'Web uygulamasına git', href: 'https://farmtechnologyandfinance.vercel.app/' },
    ],
  },
];

/** Yeniden eskiye; aynı gün içinde dizideki sıra korunur. */
export const NEWS: readonly NewsPost[] = [...POSTS].sort((a, b) => b.date.localeCompare(a.date));

export const newsPath = (p: Pick<NewsPost, 'slug'>) => `/haberler/${p.slug}`;

const longDate = new Intl.DateTimeFormat('tr-TR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

/** "20 Aralık 2026" — tarih saat diliminden bağımsız gösterilir. */
export const newsDate = (date: string) => longDate.format(new Date(`${date}T00:00:00Z`));
