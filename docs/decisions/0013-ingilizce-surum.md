# 0013 — İngilizce sürüm (Faz 6)

Tarih: 2026-12-21

1. **Kapsam.** Kamuya açık sayfaların İngilizcesi `/en` altında yayınlanır:
   `/en`, `/en/about`, `/en/products`, `/en/products/farm-technology-and-finance`, `/en/news`
   (ve her haber), `/en/contact`. Türkçe yollar değişmedi; Türkçe varsayılan dildir (`x-default`).
   - **KVKK ve Gizlilik yalnızca Türkçe.** Hukuki metnin çevirisi ayrı bir hukuk onayı ister.
     İngilizce sayfalarda bu bağlantılar "(in Turkish)" notuyla Türkçe sayfaya gider.
   - **Panel yalnızca Türkçe** (iç kullanım).
   - **FTF ekran çizimleri Türkçe kalır.** Uygulamanın kendisi Türkçe olduğu için görseller ürünü
     olduğu gibi gösterir; `lang="tr"` ile işaretlidir ve İngilizce altyazıda bu belirtilir.
2. **Kütüphane yok.** Angular i18n her dil için ayrı build ister; Transloco ise çalışma zamanında
   JSON yükler ve prerender'ı karmaşıklaştırır. Bunların yerine:
   - `core/i18n/i18n.ts`: `Lang`, `Localized<T>`, TR↔EN yol eşlemesi (`localizePath`, `alternatesOf`),
     sinyal tabanlı `LangService` (`t(tr, en)`, `pick(localized)`) ve `loc` pipe'ı.
   - Dil URL'den gelir: ilk değer istek yolundan, sonraki gezinmelerde `RoutesRecognized` ile
     (bileşenler oluşturulmadan önce) güncellenir. Çerez ya da tarayıcı dili kullanılmaz;
     otomatik yönlendirme yapılmaz.
   - İçerik dosyaları (`home.ts`, `about.ts`, `products.ts`, `ftf.ts`, `news.ts`, `company.ts`)
     her iki dili yan yana tutar. Bileşenlerdeki kısa metinler `t('…', '…')` ile yazılır.
   - Uygulama içi bağlantılar Türkçe yolla yazılır ve `| loc` ile dile çevrilir.
3. **Rotalar tek tanımdan üretilir** (`app.routes.ts`, `PAGES`): başlık, açıklama ve içerik yolu
   her iki dilde; prerender ve sitemap İngilizce sayfaları otomatik içerir (19 statik sayfa).
4. **SEO.** `<html lang>`, `og:locale` (`tr_TR` / `en_US`), canonical ve karşılıklı `hreflang`
   (`tr`, `en`, `x-default`) her sayfada. JSON-LD (Organization, SoftwareApplication, NewsArticle,
   BreadcrumbList) sayfa diliyle üretilir.
5. **Dil değiştirici** header'dadır (TR/EN); karşılığı olan sayfaya, yoksa diğer dilin ana sayfasına gider.
6. **İletişim formu** İngilizcede de aynı API'ye gider. Konu kodları (`genel`, `ftf-demo`…) ve
   `?konu=` parametresi değişmedi; yalnızca etiketler çevrildi. Otomatik yanıt e-postası şimdilik Türkçe.
7. **Paket bütçesi.** İki dilli menü, rota ve SEO metinleri ilk paketi ~514 kB'a çıkardı (gzip ile
   ~4 kB artış). `angular.json` uyarı eşiği 500 kB → 550 kB; hata eşiği (1 MB) değişmedi.
   Lighthouse mobil Perf ≥ 90 hedefi asıl ölçüttür.
