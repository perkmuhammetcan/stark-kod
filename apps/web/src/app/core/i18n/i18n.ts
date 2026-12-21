import { DOCUMENT, Injectable, Pipe, PipeTransform, inject, signal } from '@angular/core';
import { Router, RoutesRecognized } from '@angular/router';
import { filter } from 'rxjs';

/**
 * İki dilli site (Faz 6, karar 0013). Dil adresten gelir: /en ve /en/... İngilizce, diğer her yol Türkçe.
 * Kütüphane yok: içerik dosyaları `Localized<T>` paketleri, şablonlar `t('tr', 'en')` kullanır.
 * Panel yalnızca Türkçedir.
 */
export type Lang = 'tr' | 'en';
export type Localized<T> = Record<Lang, T>;

/** Türkçe yol → İngilizce yol. Haritada olmayan yolların (KVKK, Gizlilik) İngilizcesi yoktur. */
const EN_PATHS = new Map<string, string>([
  ['/', '/en'],
  ['/hakkimizda', '/en/about'],
  ['/urunler', '/en/products'],
  ['/urunler/farm-technology-and-finance', '/en/products/farm-technology-and-finance'],
  ['/haberler', '/en/news'],
  ['/iletisim', '/en/contact'],
]);
const TR_PATHS = new Map<string, string>();
for (const [tr, en] of EN_PATHS) TR_PATHS.set(en, tr);

/** Haber gibi içerikten üretilen yol çiftlerini kaydeder (content/news.ts). */
export function registerPathPair(tr: string, en: string): void {
  EN_PATHS.set(tr, en);
  TR_PATHS.set(en, tr);
}

export function langOfPath(url: string): Lang {
  return /^\/en(?:[/?#]|$)/.test(url) ? 'en' : 'tr';
}

function splitUrl(url: string): [string, string] {
  const i = url.search(/[?#]/);
  return i === -1 ? [url, ''] : [url.slice(0, i), url.slice(i)];
}

/**
 * Türkçe yolu istenen dile çevirir; sorgu ve çapa korunur. İngilizcesi olmayan yol (ör. /kvkk)
 * Türkçe olarak döner — bağlantı yine çalışır.
 */
export function localizePath(trUrl: string, lang: Lang): string {
  if (lang === 'tr' || /^(https?:|mailto:|tel:)/.test(trUrl)) return trUrl;
  const [path, rest] = splitUrl(trUrl);
  return (EN_PATHS.get(path) ?? path) + rest;
}

/** Bir sayfanın iki dildeki karşılıkları (hreflang ve dil değiştirici için). */
export function alternatesOf(url: string): { tr: string; en: string | null } {
  const [path] = splitUrl(url);
  if (langOfPath(path) === 'en') return { tr: TR_PATHS.get(path) ?? '/', en: path };
  return { tr: path, en: EN_PATHS.get(path) ?? null };
}

/** Geçerli dil. Rota tanındığında (bileşenler oluşturulmadan önce) güncellenir. */
@Injectable({ providedIn: 'root' })
export class LangService {
  private readonly current = signal<Lang>('tr');
  readonly lang = this.current.asReadonly();

  constructor() {
    // İlk değer adresten (prerender'da istek yolu); sonraki gezinmelerde rota tanınınca güncellenir.
    const initial = inject(DOCUMENT).location?.pathname;
    if (initial) this.current.set(langOfPath(initial));
    inject(Router)
      .events.pipe(filter((e): e is RoutesRecognized => e instanceof RoutesRecognized))
      .subscribe((e) => this.current.set(langOfPath(e.urlAfterRedirects)));
  }

  /** Satır içi metin: t('Ana Sayfa', 'Home'). */
  t(tr: string, en: string): string {
    return this.current() === 'en' ? en : tr;
  }

  pick<T>(value: Localized<T>): T {
    return value[this.current()];
  }

  /** Türkçe uygulama yolunu geçerli dile çevirir. */
  path(trUrl: string): string {
    return localizePath(trUrl, this.current());
  }
}

/** Şablonda: [routerLink]="'/iletisim' | loc". Dil sinyalini okuduğu için dil değişince güncellenir. */
@Pipe({ name: 'loc', pure: false })
export class LocalizePipe implements PipeTransform {
  private readonly i18n = inject(LangService);
  transform(trUrl: string): string {
    return this.i18n.path(trUrl);
  }
}
