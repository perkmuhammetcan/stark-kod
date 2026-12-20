/**
 * Yapısal veri (schema.org) — spec §8.3.
 * Organization + LocalBusiness her zaman STARK KOD'dur. FTF yalnızca SoftwareApplication'dır.
 */
import { environment } from '../../../environments/environment';
import { COMPANY } from '../../features/public/content/company';
import { FTF } from '../../features/public/content/ftf';

const site = () => environment.siteUrl;
const orgId = () => `${site()}/#organization`;

export function organizationJsonLd(): object {
  const { address } = COMPANY;
  return {
    '@context': 'https://schema.org',
    '@type': ['Organization', 'LocalBusiness'],
    '@id': orgId(),
    name: COMPANY.name,
    ...(COMPANY.legalName ? { legalName: COMPANY.legalName } : {}),
    url: `${site()}/`,
    logo: `${site()}/brand/stark-kod/stark-kod-logo.svg`,
    image: `${site()}/og/stark-kod.png`,
    description: COMPANY.shortDescription,
    ...(COMPANY.foundingYear ? { foundingDate: String(COMPANY.foundingYear) } : {}),
    address: {
      '@type': 'PostalAddress',
      streetAddress: address.line,
      addressLocality: address.district,
      addressRegion: address.city,
      postalCode: address.postalCode,
      addressCountry: 'TR',
    },
    ...(COMPANY.phone ? { telephone: COMPANY.phone } : {}),
    ...(COMPANY.email ? { email: COMPANY.email } : {}),
    ...(COMPANY.socials.length ? { sameAs: COMPANY.socials.map((s) => s.href) } : {}),
  };
}

export function ftfJsonLd(): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: FTF.name,
    alternateName: FTF.shortName,
    applicationCategory: 'BusinessApplication',
    applicationSubCategory: 'Tarım teknolojisi ve finans',
    operatingSystem: 'Web',
    description: `${FTF.tagline}.`,
    url: `${site()}/urunler/farm-technology-and-finance`,
    ...(FTF.appUrl ? { installUrl: FTF.appUrl } : {}),
    inLanguage: 'tr',
    publisher: { '@id': orgId() },
    creator: { '@id': orgId() },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: `${site()}${item.path}`,
    })),
  };
}

/** Haber yazısı (Faz 6, karar 0011): yayıncı ve yazar Stark Kod'dur. */
export function newsArticleJsonLd(post: {
  title: string;
  summary: string;
  date: string;
  path: string;
}): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: post.title,
    description: post.summary,
    datePublished: `${post.date}T09:00:00+03:00`,
    inLanguage: 'tr',
    mainEntityOfPage: `${site()}${post.path}`,
    image: [`${site()}/og/stark-kod.png`],
    author: { '@id': orgId() },
    publisher: { '@id': orgId() },
  };
}
