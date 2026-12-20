# Tasarım sistemi, layout ve motion altyapısı (Faz 1)

Durum: kabul edildi · Tarih: 2026-12-20 · İlgili: spec §4.1, §7, §8.1, §16 (Faz 1)

## 1. Yön

ui-ux-pro-max `--design-system` çıktısı: **Trust & Authority + Conversion** deseni, kurumsal
lacivert/mavi palet. Teknopark kökenli bir yazılım şirketine uygun: sakin, güven veren, ama
hareket efektleriyle (Threads, SplitText) "teknoloji" hissi veren bir yüzey.

İki katmanlı kimlik (CLAUDE.md "Kimlik"):

- **Stark Kod** (şirket) — logo renkleri: mavi `#016299`, lacivert `#1D333E`, krem `#F8F4EB`.
- **FTF** (ürün) — `data-brand="ftf"` kapsamında orman yeşili + buğday. Her zaman
  "Bir Stark Kod ürünü" ifadesiyle; şirket gibi anlatılmaz.

## 2. Yazı tipleri

| Rol | Font | Neden |
|---|---|---|
| Başlık | **Outfit Variable** | Geometrik, Bauhaus kökenli; logodaki "STARK KOD" yazısının geometrik karakterine en yakın. |
| Gövde | **Inter Variable** | Ekranda okunabilirlik, `tnum`/`cv11` özellikleri, panel tabloları için eşit genişlikli rakamlar. |

- ui-ux-pro-max'ın önerdiği **EB Garamond reddedildi**: serif klasik ton, logonun geometrik
  amblemiyle ve "yazılım" konumlandırmasıyla çelişiyor.
- `@fontsource-variable/*` ile kendi sunucumuzdan; **latin-ext** alt kümesi dahil (ğ, ş, ı, İ).
  `font-display: swap`. Styleguide'da 300–800 tüm ağırlıklarda Türkçe karakter kontrolü var.

## 3. Token mimarisi (`apps/web/src/styles/tokens.css`)

1. **`@theme static`** — ham paletler (brand, navy, cream, ftf-forest, ftf-wheat, danger,
   success), fontlar, akışkan `text-display-*` ölçeği (clamp), `text-nav`, easing'ler
   (`ease-out-expo` …), gölge ölçeği, `--container-page: 76rem`, header yükseklikleri.
   `static`: tüm değişkenler kullanılmasa da `:root`'a yazılır — Threads rengi ve styleguide
   runtime'da `var(--color-…)` okur (maliyeti gzip'te ~1 kB).
2. **Semantik katman** (`:root`, `.dark`, `[data-brand='ftf']` ve birleşimleri) — spartan/ui
   adlarıyla (`--primary`, `--muted-foreground`, `--ring` …). Bileşenler **yalnızca** bunları
   kullanır; bu sayede aynı bileşen 4 kapsamda (Stark/FTF × açık/koyu) kendiliğinden döner.
3. `@theme inline` — `surface`, `highlight`, `cta`, `primary-hover`, `success` gibi proje
   rolleri Tailwind utility'lerine bağlanır.

`.dark` herhangi bir öğeye konabilir (koyu hero, footer, mobil menü); site genelinde
kullanıcı temalı karanlık mod Faz 1 kapsamında değil.

### Renk ayarlamaları

- FTF orman yeşili **#1F5A3F → #1D5A42**: krem zeminde biraz daha serin, Stark mavisiyle yan
  yana geldiğinde daha uyumlu; kontrast 7.38:1.
- Koyu zeminde hata metni için **danger-300 #F28B7A** eklendi: danger-500 navy-950 üzerinde
  yalnızca 3.89:1 veriyordu (styleguide incelemesinde bulundu).

### Kontrast tablosu (`npm run check:contrast`, CI'da çalışır)

38 çiftin tamamı WCAG 2.1 AA'yı karşılıyor (metin 4.5:1, arayüz bileşeni 3:1).

| Kullanım | Ön plan | Arka plan | Oran | Hedef |
|---|---|---|---|---|
| Ana metin / başlıklar (krem zemin) | navy-800 #1d333e | cream-50 #f8f4eb | 11.99 | 4.5 |
| İkincil metin (krem zemin) | navy-600 #44575f | cream-50 #f8f4eb | 6.90 | 4.5 |
| İkincil metin (muted zemin) | navy-600 #44575f | cream-100 #f0e9da | 6.26 | 4.5 |
| Kart metni | navy-800 #1d333e | white | 13.16 | 4.5 |
| Kart ikincil metni | navy-600 #44575f | white | 7.57 | 4.5 |
| Bağlantı (krem zemin) | brand-600 #016299 | cream-50 #f8f4eb | 5.96 | 4.5 |
| Bağlantı (kart) | brand-600 #016299 | white | 6.55 | 4.5 |
| Bağlantı hover (krem zemin) | brand-700 #014e7b | cream-50 #f8f4eb | 8.05 | 4.5 |
| Birincil buton metni | white | brand-600 #016299 | 6.55 | 4.5 |
| Birincil buton hover | white | brand-700 #014e7b | 8.83 | 4.5 |
| İkincil buton metni | navy-800 #1d333e | navy-100 #e3e9ec | 10.74 | 4.5 |
| Badge (mavi) | brand-700 #014e7b | brand-50 #eef6fb | 8.08 | 4.5 |
| Hata metni | danger-600 #b42318 | cream-50 #f8f4eb | 5.99 | 4.5 |
| Tehlikeli buton | white | danger-600 #b42318 | 6.57 | 4.5 |
| Başarı metni | success-700 #1b6b40 | cream-50 #f8f4eb | 5.93 | 4.5 |
| Form alanı kenarlığı | navy-400 #758995 | cream-50 #f8f4eb | 3.32 | 3 |
| Odak halkası | brand-600 #016299 | cream-50 #f8f4eb | 5.96 | 3 |
| Metin (koyu zemin) | cream-50 #f8f4eb | navy-950 #0e1a22 | 16.08 | 4.5 |
| İkincil metin (koyu zemin) | navy-300 #a0b0ba | navy-950 #0e1a22 | 7.91 | 4.5 |
| İkincil metin (koyu kart) | navy-300 #a0b0ba | navy-900 #152731 | 6.89 | 4.5 |
| Bağlantı / vurgu (koyu zemin) | brand-300 #4fa3d9 | navy-950 #0e1a22 | 6.37 | 4.5 |
| Birincil buton metni (koyu zemin) | navy-950 #0e1a22 | brand-300 #4fa3d9 | 6.37 | 4.5 |
| Hata metni (koyu zemin) | danger-300 #f28b7a | navy-950 #0e1a22 | 7.36 | 4.5 |
| Hata metni (koyu kart) | danger-300 #f28b7a | navy-900 #152731 | 6.40 | 4.5 |
| Form alanı kenarlığı (koyu zemin) | navy-500 #5a6f7c | navy-950 #0e1a22 | 3.36 | 3 |
| Odak halkası (koyu zemin) | brand-300 #4fa3d9 | navy-950 #0e1a22 | 6.37 | 3 |
| FTF birincil (krem zemin) | ftf-forest-700 #1d5a42 | cream-50 #f8f4eb | 7.38 | 4.5 |
| FTF birincil buton metni | white | ftf-forest-700 #1d5a42 | 8.10 | 4.5 |
| FTF birincil buton hover | white | ftf-forest-800 #184a37 | 10.13 | 4.5 |
| FTF badge | ftf-forest-800 #184a37 | ftf-forest-50 #edf5f0 | 9.12 | 4.5 |
| FTF vurgu butonu metni (buğday) | navy-800 #1d333e | ftf-wheat-500 #c9a24a | 5.49 | 4.5 |
| FTF vurgu metni (krem zemin) | ftf-wheat-700 #7d6120 | cream-50 #f8f4eb | 5.31 | 4.5 |
| Metin (FTF koyu zemin) | cream-50 #f8f4eb | ftf-forest-950 #0b231a | 15.07 | 4.5 |
| İkincil metin (FTF koyu zemin) | ftf-forest-200 #a9d2bb | ftf-forest-950 #0b231a | 9.94 | 4.5 |
| FTF vurgu (koyu zemin) | ftf-forest-300 #7cb999 | ftf-forest-950 #0b231a | 7.29 | 4.5 |
| FTF buton metni (koyu zemin) | ftf-forest-950 #0b231a | ftf-forest-300 #7cb999 | 7.29 | 4.5 |
| Buğday rakam / vurgu (FTF koyu zemin) | ftf-wheat-400 #d6b566 | ftf-forest-950 #0b231a | 8.40 | 4.5 |
| Buğday vurgu (Stark koyu zemin) | ftf-wheat-400 #d6b566 | navy-950 #0e1a22 | 8.96 | 4.5 |

## 4. Marka varlıkları

- `<sk-logo>`: `full | mark | wordmark | lockup`, `tone="light|dark|current"`. Açık tonda
  orijinal SVG'ler `<img>` ile; koyu tonda CSS mask + token rengi (SVG'ler değiştirilmedi).
  `label=""` verilirse dekoratif (aria-hidden) — erişilebilir adı çevreleyen bağlantı taşır.
- Favicon seti `scripts/generate-favicons.mjs` (sharp) ile amblemden üretilir: `favicon.svg`
  (koyu tarayıcı temasında brand-300), `favicon.ico` (32+48), `apple-touch-icon.png`,
  192/512 maskable PNG, `site.webmanifest`.
- `<sk-ftf-wordmark>`: **geçici** tipografik FTF işareti — `TODO(STARK): FTF ürün logosu`.

## 5. Bileşenler (`shared/ui`)

spartan/ui 1.11.3 Angular 22 ile uyumlu (`>=21 <23`); Angular CDK yedeğine gerek kalmadı.
Bileşenler spartan/helm deseniyle (host `class` + `cn()` birleştirme, semantik token'lar)
proje içinde yazıldı; `brain` primitive'leri ihtiyaç doğdukça (dialog, select …) eklenecek.

- `skButton` (primary · secondary · outline · ghost · cta · link; sm · md · lg · icon — md/lg ≥ 44px)
- `skBadge`, `skCard`, `skContainer`, `<sk-section-heading>`
- `skInput`, `skTextarea`, `skCheckbox` (yerel input, özel görünüm), `skLabel`, `<sk-form-field>`
  (görünür etiket, yardım metni, `role="alert"` hata, zorunlu işareti)
- ESLint: `no-input-rename` yalnızca `class` adı için serbest (helm deseni).

## 6. Layout — 21st.dev referansları

Her parça için 21st `find` ile adaylar tarandı, yapı ve davranış alındı, görünüm proje
token'larına uyarlandı (React kodu eklenmedi; Angular'a port edildi).

| Parça | Seçilen referans | Alınan | Elenen adaylar |
|---|---|---|---|
| Header | [Navbar with Dropdowns — shadcnblocks](https://21st.dev/@shadcnblockscom/components/shadcnblocks-com-navbar1) | Logo · menü · CTA dizilimi, açıklamalı açılır menü öğeleri | Monochrome Mega Navbar (FTF tek ürünken mega menü fazla), Elevate Navbar (ajans estetiği) |
| Mobil menü | [Immersive Full Screen Navigation — Hyperiux](https://21st.dev/@hyperiux/components/immersive-full-screen-nav) | clip-path açılış, kademeli link girişi, odak kilidi, Escape, reduced-motion'da fade | Drawer (coss), Motion Navigation Menu (paceui) — tam ekran değil |
| Footer | [Agency Footer — shadcnspace](https://21st.dev/@shadcnspace/components/footer-01) | Marka sütunu + site haritası / ürünler / iletişim + alt telif satırı | Footer Two (tailark), Newsletter Footer — bülten yok, sosyal bağlantılar henüz bilinmiyor |

Davranışlar:

- Header sabit; kaydırınca arka plan görünür ve **yalnızca transform** ile küçülür
  (scaleY / translateY / scale). Rota `data.headerTone: 'dark'` ise koyu hero üzerinde açık renk.
- "Ürünlerimiz" açılır menüsü: fareyle hover (gecikmeli), tıklama, klavye; Escape odağı
  tetikleyiciye döndürür; kapalıyken `inert`.
- Mobil menü: `inert` + `aria-expanded`, odak kilidi (menü düğmesi dahil), kaydırma kilidi
  (Lenis `stop()`), lg'ye geçince kapanır. Kapanış açılıştan kısa.
- "İçeriğe atla" bağlantısı → `main#icerik`; `scroll-padding-top` ile sabit header odaklanan
  öğeyi örtmez (WCAG 2.4.11).
- Footer'da bilinmeyen iletişim alanları (`null`) hiç gösterilmez — `features/public/content/company.ts`.

## 7. Motion altyapısı

| Paket | Sürüm |
|---|---|
| gsap (ScrollTrigger, SplitText — ücretsiz) | 3.15.1 |
| lenis | 1.3.32 |
| ogl | 1.0.11 |

- `core/motion/gsap.ts`: GSAP + eklentiler **dinamik import** (ilk yük paketine girmez),
  tek kayıt; `MOTION` süre/easing token'ları, `MEDIA` matchMedia sorguları.
- `MotionPreferences`: `reducedMotion`, `isDesktop` (fine pointer), `saveData`,
  `allowHeavyEffects` sinyalleri; sunucuda reduced varsayılır.
- `SmoothScrollService`: Lenis ↔ ScrollTrigger senkronu (gsap.ticker), rota değişiminde başa
  kaydırma, `/panel` ve reduced-motion'da kapalı. Router `withInMemoryScrolling` yedek olarak açık.
- `[skReveal]`: `gsap.matchMedia` ile yalnızca motion-ok iken; ilk ekranda görünenler animasyonsuz.
- Tüm GSAP/ScrollTrigger/Lenis örnekleri `DestroyRef` ile temizlenir; yalnızca transform/opacity.

## 8. React Bits port'ları (`shared/bits`, MIT © David Haz)

| Bileşen | Not |
|---|---|
| **Threads** (Silk yerine) | ogl + orijinal shader. Silk'in tam ekran gürültü dokusu metin okunabilirliğini düşürüyordu; Threads ince çizgilerle hero metnini arka planda bırakıyor ve marka rengini tek bir uniform ile alıyor. Görünür değilken / sekme gizliyken rAF durur; `allowHeavyEffects` yanlışsa statik radyal gradyan. |
| SplitText | GSAP SplitText (`aria: 'auto'`), satır modunda mask; bitince revert. |
| CountUp | rAF + easeOutExpo, `tr-TR` biçimi; görünen sayı aria-hidden, son değer sr-only. |
| SpotlightCard | `[skSpotlight]` direktifi; CSS değişkenleriyle konum, yalnızca opacity. |
| Magnet | `[skMagnet]` direktifi; yalnızca fine pointer + motion-ok. |
| LogoLoop | CSS transform marquee; Durdur/Oynat düğmesi, hover/odakta durma, reduced-motion'da statik (WCAG 2.2.2). |

## 9. Styleguide ve doğrulama

- `/_styleguide` yalnızca dev build'de: `dev-routes.ts` → production'da `fileReplacements` ile
  `dev-routes.prod.ts` (boş). Production çıktısında styleguide izi olmadığı doğrulandı.
- Playwright (`e2e/`, @playwright/test 1.66.1): reduced-motion'da Lenis/WebGL/SplitText/
  LogoLoop/reveal kapalı; normalde Lenis açık, `/panel`'de kapalı; mobil menü Escape + odak dönüşü.
- İncelemeler: 21st `check` (devre dışı buton imleci, tek seferlik yazı boyutu → `text-nav`
  token'ı düzeltildi), ui-ux-pro-max (focus-not-obscured → `scroll-padding-top` eklendi).

## 10. Faz 2 bölüm referansları

Seçim Claude tarafından yapıldı (karar 0003). 21st kod kotası dolduğu için yapı küçük
resimlerden alındı; görsel dil tamamen Stark Kod / FTF token'larıyla yeniden yazıldı.

| Bölüm | Referans (21st.dev) | Alınan fikir |
|---|---|---|
| Ana sayfa hero | Effect, Depot hero bölümleri | Koyu tam ekran, ortalanmış başlık + iki CTA, kaydırma ipucu |
| FTF vitrini | CodeRabbit ürün bölümü | Ürün kimliği + değer önerisi solda, arayüz maketi sağda |
| Tarladan Finansa | "Story scroll" (@boudjadjasamira), Process Stepper | Pin + yatay ilerleyen adım şeridi, ilerleme çubuğu |
| Hakkımızda zaman çizelgesi | "Steps" (@adit-firdaus) | Dikey çizgi + numaralı düğümler |
| İletişim | Civo iletişim sayfası | Sol bilgi kartı + sağ form, altta tam genişlik harita |
| CTA bandı | Optimizely CTA | Koyu yuvarlak panel, tek ana eylem |

Kontroller: 21st `check` (0 hata, 0 uyarı; büyük harfli eyebrow önerisi tasarım kararı olarak
bırakıldı), ui-ux-pro-max §1–§3 (odak görünürlüğü, 44px hedefler, CLS, kontrast — dekoratif
adım numaraları `text-muted-foreground`'a çekildi).

## Açık noktalar

- `TODO(STARK)`: FTF logosu, ticari unvan, telefon, e-posta, adres blok/kapı no, sosyal bağlantılar.
- İlk yük ~112 kB (gzip), büyük kısmı Angular çekirdeği. `cn` paketi ~33 kB ham ekliyor,
  gerekirse `cn/lite` veya `tailwind-merge`'e geçiş değerlendirilir.
