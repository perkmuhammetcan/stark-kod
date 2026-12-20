# 0003 — Faz 2 kararları

- **Tarih:** 2026-12-20
- **Durum:** Kabul edildi (kullanıcı onayı, Faz 2 başlangıcı)
- **İlgili spec bölümleri:** §2, §8, §9, §16 (Faz 2)

## Kararlar

1. **21st referans seçimi:** Spec'teki Faz 2 promptu her bölüm için 2–3 seçeneğin kullanıcıya
   gösterilip seçim beklenmesini istiyor. Kullanıcı bunun yerine **seçimi Claude'un yapıp
   raporlamasını** tercih etti (Faz 1'deki gibi). Seçilen referanslar ve gerekçeleri
   `docs/decisions/design-system.md` → "Faz 2 bölüm referansları" tablosuna yazılır.
2. **Google Maps değerleri henüz yok:** API anahtarı, Map ID ve `COMPANY_LAT/LNG` gelene kadar
   harita bileşeni tam kurulur ama değerler boştur; bu durumda statik konum kartı ve adres
   üzerinden yol tarifi bağlantısı gösterilir. "Pin doğru konumda" kabul kriteri değerler
   `apps/web/.env`'ye girildiğinde doğrulanır.

## Uygulama sırasında alınan teknik kararlar (mobil performans, spec §15 hedefleri)

Lighthouse (mobil, yerel prod build) ilk ölçümde Perf 59–94 idi. Kök nedenler ve çözümler:

3. **CLS ≈ 1:** beasties'in satır içi "kritik CSS"i Tailwind v4 katmanlarını eksik çıkarıyordu;
   asıl stil dosyası yüklenince tüm `main` kayıyordu. → `inlineCritical: false` ve
   `scripts/postbuild.mjs` global CSS'i (~10 kB gzip) her prerender HTML'ine **tam** gömer.
4. **Yazı tipi baytları (FCP kritik yolu):** Fontsource `latin-ext` (Inter ~84 kB) yalnızca
   Ğ ğ İ Ş ş için iniyordu. → `npm run brand:fonts` latin dosyasını kopyalar, latin-ext'ten
   yalnızca Türkçe harfleri (değişken wght ekseni korunarak) ~3 kB'lık alt küme olarak üretir;
   `src/styles/fonts.css` kendi `@font-face` tanımlarıdır. Tipografi değişmedi.
5. **Ana iş parçacığı (TBT):** Uzun sayfaların ekran altı bölümleri
   `@defer (on immediate; hydrate on idle)` ile artımlı hidrate edilir
   (`withIncrementalHydration`). İçerik prerender HTML'de durur (JS'siz görünür).
   `hydrate on viewport` denendi; hidrasyondan önceki ilk tıklama (Lenis etkinken) yeniden
   oynatılmadığı için bırakıldı. Çapa hedefi olan bölümler (FTF modülleri) ertelenmez.
6. **SplitText yalnızca masaüstü + hassas işaretçide** (`MEDIA.heavy`): mobilde hero başlığı
   (LCP öğesi) prerender hâliyle kalır.
7. **Çapa ofseti:** Router çapa kaydırması (`ViewportScroller`) CSS scroll-margin'i dikkate
   almaz → `setOffset` header altına 1rem. Doğrudan yüklemede tarayıcı `scroll-padding-top`
   kullanır; öğelerdeki `scroll-mt-*` çift ofset yarattığı için kaldırıldı. Reveal, URL
   çapasının hedefini anime etmez (başlangıç y kayması ölçümü bozuyordu).

Sonuç: Perf 90–94, A11y 100, Best Practices 100, SEO 100 (bkz. `docs/reports/faz2-lighthouse.md`).
