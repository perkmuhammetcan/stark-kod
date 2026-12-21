/**
 * Haberler (Faz 6, karar 0011; iki dil: karar 0013). Yeni haber = POSTS dizisine tek kayıt (tr + en);
 * rota, sitemap, hreflang ve JSON-LD otomatik üretilir. Kural: yalnızca doğrulanmış bilgi yazılır;
 * tarih ve rakam uydurulmaz. Liste tarihe göre (yeniden eskiye) sıralanır.
 */
import { type Lang, type Localized, registerPathPair } from '../../../core/i18n/i18n';

export interface NewsBlock {
  /** Ara başlık (h2) ya da paragraf. */
  kind: 'h2' | 'p';
  text: string;
}

export interface NewsLink {
  label: string;
  /** Uygulama içi Türkçe yol ("/...", dile göre çevrilir) ya da https adresi. */
  href: string;
}

interface NewsText {
  slug: string;
  title: string;
  tag: string;
  /** Liste kartı ve meta description (≤ 160 karakter). */
  summary: string;
  body: NewsBlock[];
  links?: NewsLink[];
}

interface NewsEntry {
  id: string;
  /** yyyy-MM-dd (Europe/Istanbul) */
  date: string;
  /** FTF haberleri ürün vurgu renkleriyle görünür. */
  brand?: 'ftf';
  tr: NewsText;
  en: NewsText;
}

/** Bir dildeki haber: dilden bağımsız alanlar + o dilin metni. */
export interface NewsPost extends NewsText {
  id: string;
  date: string;
  brand?: 'ftf';
  lang: Lang;
}

const POSTS: NewsEntry[] = [
  {
    id: 'site-launch',
    date: '2026-12-20',
    tr: {
      slug: 'stark-kod-web-sitesi-yayinda',
      title: 'Stark Kod web sitesi yayında',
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
    en: {
      slug: 'stark-kod-website-is-live',
      title: 'The Stark Kod website is live',
      tag: 'Company',
      summary:
        'Our new website brings together Stark Kod, our flagship product FTF and the ways you can reach us.',
      body: [
        {
          kind: 'p',
          text: 'As a software startup founded at Teknopark Istanbul, we have launched our website. Here you can find out who we are, what we build and how to get in touch with us.',
        },
        { kind: 'h2', text: 'What is on the site?' },
        {
          kind: 'p',
          text: 'The Products section describes our flagship product, Farm Technology And Finance (FTF), in detail. You can use the form on the Contact page to write to us about partnerships, FTF demo requests or careers.',
        },
        { kind: 'h2', text: 'Respecting your privacy' },
        {
          kind: 'p',
          text: 'Our site uses no cookies. We keep visit statistics anonymous and do not store your IP address. Details are in our Privacy Policy (in Turkish).',
        },
      ],
      links: [
        { label: 'Explore our products', href: '/urunler' },
        { label: 'Privacy Policy (in Turkish)', href: '/gizlilik' },
      ],
    },
  },
  {
    id: 'ftf-status',
    date: '2026-12-20',
    brand: 'ftf',
    tr: {
      slug: 'ftf-web-uygulamasi-kullanimda-mobil-uygulama-yolda',
      title: 'FTF web uygulaması kullanımda, mobil uygulama yolda',
      tag: 'Ürün',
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
    en: {
      slug: 'ftf-web-app-available-mobile-app-on-the-way',
      title: 'FTF web app available, mobile app on the way',
      tag: 'Product',
      summary:
        'The Farm Technology And Finance web app is available; we continue to work on its mobile app.',
      body: [
        {
          kind: 'p',
          text: 'Farm Technology And Finance (FTF) is a decision support app for agricultural technology and finance, developed by Stark Kod. The FTF web app is available to use.',
        },
        { kind: 'h2', text: 'What does FTF do?' },
        {
          kind: 'p',
          text: 'FTF keeps the information about a field in a single record, monitors its condition and shows the farmer the options together with their assumptions. The farmer always makes the decision; FTF only supports it with data.',
        },
        { kind: 'h2', text: "What's next?" },
        {
          kind: 'p',
          text: 'We are building the FTF mobile app so that it can be used on a phone in the field. We will announce it on this page when it launches.',
        },
      ],
      links: [
        { label: 'Explore FTF', href: '/urunler/farm-technology-and-finance' },
        { label: 'Open the web app', href: 'https://farmtechnologyandfinance.vercel.app/' },
      ],
    },
  },
];

const BASE: Localized<string> = { tr: '/haberler', en: '/en/news' };

export const newsPath = (p: Pick<NewsPost, 'slug' | 'lang'>) => `${BASE[p.lang]}/${p.slug}`;

function inLang(lang: Lang): NewsPost[] {
  return [...POSTS]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(({ id, date, brand, ...texts }) => ({
      id,
      date,
      ...(brand ? { brand } : {}),
      lang,
      ...texts[lang],
    }));
}

/** Dile göre haberler, yeniden eskiye; aynı gün içinde dizideki sıra korunur. */
export const NEWS: Localized<readonly NewsPost[]> = { tr: inLang('tr'), en: inLang('en') };

// Dil değiştirici ve hreflang için haber yollarını eşle.
for (const [i, post] of NEWS.tr.entries()) registerPathPair(newsPath(post), newsPath(NEWS.en[i]));

const longDate: Localized<Intl.DateTimeFormat> = {
  tr: new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }),
  en: new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }),
};

/** "20 Aralık 2026" / "20 December 2026" — tarih saat diliminden bağımsız gösterilir. */
export const newsDate = (date: string, lang: Lang = 'tr') =>
  longDate[lang].format(new Date(`${date}T00:00:00Z`));
