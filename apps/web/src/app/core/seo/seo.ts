import { DOCUMENT, DestroyRef, Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRouteSnapshot, NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

import { environment } from '../../../environments/environment';
import { alternatesOf, langOfPath } from '../i18n/i18n';
import { organizationJsonLd } from './json-ld';

/** Bir sayfanın SEO bilgisi — rota `data.seo` ile verilir (spec §8.3). */
export interface PageSeo {
  /** Kalıp dışı tam başlık gerekiyorsa (`Sayfa | Stark Kod` kalıbı rota `title`'ından gelir). */
  description: string;
  /** Kanonik yol, ör. "/hakkimizda". */
  path: string;
  /** Paylaşım görseli (public altında yol). */
  image?: string;
  /** Sayfaya özel ek JSON-LD nesneleri (Organization her sayfada zaten var). */
  jsonLd?: object[];
  /** /panel ve 404 için. */
  noindex?: boolean;
}

const DEFAULT_IMAGE = '/og/stark-kod.png';
const SITE_NAME = 'Stark Kod';

/**
 * Merkezî SEO servisi: description, canonical, Open Graph, Twitter kartı, robots ve JSON-LD.
 * Prerender sırasında da çalışır (DOCUMENT üzerinden), böylece etiketler statik HTML'e yazılır.
 */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly meta = inject(Meta);
  private readonly title = inject(Title);
  private readonly document = inject(DOCUMENT);

  private readonly router = inject(Router);

  /** Kök bileşenden bir kez çağrılır: her gezinmede en derin rotanın `data.seo` değerini uygular. */
  watchRouter(destroyRef: DestroyRef): void {
    const sub = this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe(() => {
        let snap: ActivatedRouteSnapshot = this.router.routerState.snapshot.root;
        let seo: PageSeo | undefined;
        for (;;) {
          seo = (snap.data['seo'] as PageSeo | undefined) ?? seo;
          if (!snap.firstChild) break;
          snap = snap.firstChild;
        }
        if (seo) this.apply(seo);
      });
    destroyRef.onDestroy(() => sub.unsubscribe());
  }

  apply(seo: PageSeo): void {
    const url = absoluteUrl(seo.path);
    const image = absoluteUrl(seo.image ?? DEFAULT_IMAGE);
    const title = this.title.getTitle();
    const lang = langOfPath(seo.path);
    this.document.documentElement.setAttribute('lang', lang);

    this.setName('description', seo.description);
    this.setName('robots', seo.noindex ? 'noindex, nofollow' : 'index, follow');
    this.setProperty('og:type', 'website');
    this.setProperty('og:site_name', SITE_NAME);
    this.setProperty('og:locale', lang === 'en' ? 'en_US' : 'tr_TR');
    this.setProperty('og:title', title);
    this.setProperty('og:description', seo.description);
    this.setProperty('og:url', url);
    this.setProperty('og:image', image);
    this.setProperty('og:image:width', '1200');
    this.setProperty('og:image:height', '630');
    this.setProperty('og:image:alt', `${SITE_NAME} — Teknopark İstanbul`);
    this.setName('twitter:card', 'summary_large_image');
    this.setName('twitter:title', title);
    this.setName('twitter:description', seo.description);
    this.setName('twitter:image', image);

    this.setCanonical(seo.noindex ? null : url);
    this.setAlternates(seo.noindex ? null : alternatesOf(seo.path));
    this.setJsonLd(seo.noindex ? [] : [organizationJsonLd(lang), ...(seo.jsonLd ?? [])]);
  }

  private setName(name: string, content: string): void {
    this.meta.updateTag({ name, content }, `name="${name}"`);
  }

  private setProperty(property: string, content: string): void {
    this.meta.updateTag({ property, content }, `property="${property}"`);
  }

  private setCanonical(url: string | null): void {
    const head = this.document.head;
    let link = head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!url) {
      link?.remove();
      return;
    }
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      head.appendChild(link);
    }
    link.setAttribute('href', url);
  }

  /** hreflang: iki dildeki karşılıklar + x-default (Türkçe). İngilizcesi olmayan sayfada yalnızca tr. */
  private setAlternates(alt: { tr: string; en: string | null } | null): void {
    const head = this.document.head;
    head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((l) => l.remove());
    if (!alt) return;
    const pairs: [string, string][] = [['tr', alt.tr]];
    if (alt.en) pairs.push(['en', alt.en], ['x-default', alt.tr]);
    for (const [hreflang, path] of pairs) {
      const link = this.document.createElement('link');
      link.setAttribute('rel', 'alternate');
      link.setAttribute('hreflang', hreflang);
      link.setAttribute('href', absoluteUrl(path));
      head.appendChild(link);
    }
  }

  private setJsonLd(items: object[]): void {
    const head = this.document.head;
    head.querySelectorAll('script[data-sk-jsonld]').forEach((s) => s.remove());
    for (const item of items) {
      const script = this.document.createElement('script');
      script.setAttribute('type', 'application/ld+json');
      script.setAttribute('data-sk-jsonld', '');
      // </script> kaçışı: JSON içinde "<" karakterini \u003c olarak yaz.
      script.textContent = JSON.stringify(item).replace(/</g, '\\u003c');
      head.appendChild(script);
    }
  }
}

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${environment.siteUrl}${path === '/' ? '/' : path}`;
}
