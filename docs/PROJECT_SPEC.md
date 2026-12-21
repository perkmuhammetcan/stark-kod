# Stark Kod — Kurumsal Web Sitesi (amiral ürün: Farm Technology And Finance)

> **Claude Code için proje şartnamesi ve fazlı uygulama planı**
> Sürüm: 1.2 (logo ve marka renkleri eklendi) · Tarih: 20 Aralık 2026 · Proje kod adı: `stark-kod`

---

## 0. Bu dosya nasıl kullanılır?

1. Boş bir klasör aç (`stark-kod/`) ve bu dosyayı `docs/PROJECT_SPEC.md` olarak kaydet.
2. Aşağıdaki **§16 "Ön Hazırlık"** adımlarını elle tamamla (skill, MCP ve hesap kurulumları).
3. Claude Code'u proje kökünde başlat ve **fazları sırayla** çalıştır. Her fazın sonunda o faza ait hazır bir **"Claude Code Promptu"** var. Promptu kopyala, yapıştır.
4. Her faza **Plan Mode** ile başla (Shift+Tab). Claude Code'un planını onayla, sonra uygulamasına izin ver.
5. Faz bitince o fazın **Kabul Kriterleri**'ni kontrol et, commit at ve ancak ondan sonra bir sonraki faza geç. Mümkünse her faz için yeni bir oturum aç (`/clear`), çünkü bağlam her seferinde bu dosyadan yeniden yüklenecek.

> Bu dosya projenin **tek doğruluk kaynağıdır**. Uygulama sırasında bir karar değişirse önce bu dosya güncellenmeli.

---

## 1. Proje Özeti

| Alan | Değer |
|---|---|
| Proje (repo) adı | `stark-kod` |
| Şirket | **Stark Kod** — Teknopark İstanbul'da yeni kurulmuş bir yazılım girişimi |
| Ürün | **Farm Technology And Finance (FTF)** — Stark Kod'un geliştirdiği, tarım teknolojisi ile finansı birleştiren yazılım |
| Konum | Teknopark İstanbul, Pendik / İstanbul |
| Amaç | **Stark Kod'u** tanıtan ve amiral ürünü **FTF'yi** öne çıkaran **kurumsal, modern ve şık** bir web sitesi + Stark Kod'a özel **ziyaretçi analitiği paneli** |
| Hedef kitle | FTF'nin kullanıcıları (üretim yapan çiftçiler ve tarıma yeni başlayacak çiftçi adayları), yatırımcılar, iş ortakları, olası çalışanlar |
| Birincil dil | Türkçe; İngilizce sürüm `/en/...` altında (KVKK, Gizlilik ve panel yalnızca Türkçe; karar 0013) |

> **Kimlik ayrımı — Claude Code bunu her yerde korumalı:**
> - **Stark Kod = şirket.** Sitenin sahibi, logosu, iletişim bilgileri, haritadaki konum, KVKK'daki veri sorumlusu, `Organization` JSON-LD, footer'daki telif ve "Hakkımızda" sayfası Stark Kod'a aittir.
> - **FTF = Stark Kod'un ürünü.** Sitede amiral ürün olarak öne çıkar, kendi ürün sayfası vardır ve `SoftwareApplication` olarak işaretlenir. FTF'nin bir alt marka görünümü (ürün logosu, ürün rengi) olabilir, ama site kimliği her zaman Stark Kod'dur.
> - Site, ileride Stark Kod'un başka ürünlerini de ekleyebilecek şekilde kurulur (`/urunler` yapısı). Bugün listede tek ürün var: FTF.
> - Metinlerde "biz" = Stark Kod. Örnek: "Stark Kod olarak FTF'yi geliştirdik", **"FTF şirketi" değil.**

### 1.1 Temel gereksinimler

- **R1 — Kurumsal site:** Stark Kod'u ve ürünü FTF'yi anlatan, kurumsal, modern ve şık bir tasarım. Akıcı kaydırma (Lenis), sinematik ama ölçülü animasyonlar (GSAP), etkileyici görsel efektler (React Bits'ten uyarlanmış).
- **R2 — Konum:** Stark Kod'un Teknopark İstanbul'daki konumu dekoratif bir konum kartı ve Google Haritalar yol tarifi bağlantısıyla gösterilecek (gömülü harita yok, karar 0004).
- **R3 — Analitik paneli (dashboard):** Yalnızca Stark Kod yöneticilerinin girebildiği bir panelde şunlar görülecek:
  - Sitenin **kaç kez tıklandığı** (toplam ve öğe bazında tıklama sayısı)
  - Siteye **giren** kişi sayısı (oturum başlangıcı, tekil ziyaretçi)
  - Siteden **çıkan** kişi sayısı (oturum sonu)
  - **Şu an sitede** olan kişi sayısı (canlı)
  - Destekleyici metrikler: sayfa görüntüleme, ortalama oturum süresi, hemen çıkma oranı, en çok görüntülenen sayfalar, giriş/çıkış sayfaları, trafik kaynakları, cihaz dağılımı, ülke/şehir.

---

## 2. Doldurulması gereken bilgiler (yer tutucular)

Claude Code bu değerleri bilmiyor. Kod içinde `TODO(STARK):` etiketiyle yer tutucu kullanılacak. Bunları sen dolduracaksın:

| Anahtar | Açıklama | Değer |
|---|---|---|
| `COMPANY_LEGAL_NAME` | Stark Kod'un ticari unvanı (ör. "Stark Kod Yazılım A.Ş.") | `TODO` |
| `COMPANY_ADDRESS` | Stark Kod'un Teknopark içindeki tam adresi (blok/kat/no) | `Sanayi Mah. Teknopark Bulvarı No:1/__ 34906 Pendik/İstanbul` |
| `COMPANY_PHONE`, `COMPANY_EMAIL` | Stark Kod iletişim bilgileri | `TODO` |
| `DOMAIN` | Stark Kod alan adı (ör. `starkkod.com`) | Şimdilik Vercel alan adı (`*.vercel.app`); özel alan adı ileride |
| Stark Kod logosu | ✅ **Teslim edildi** (kurt amblemi + "STARK KOD" yazısı). SVG sürümleri hazır, bkz. §7.6 | `apps/web/public/brand/stark-kod/` |
| FTF ürün logosu | Orijinal: `ftf-logo-original.jpg`; yeniden çizilmiş SVG işaret: `ftf-mark.svg` (karar 0008) | `apps/web/public/brand/ftf/` |
| FTF ürün bilgisi | FTF'nin modülleri, kimlere hitap ettiği, durumu (beta / yayında / yakında), demo veya giriş bağlantısı | Web uygulaması yayında: https://farmtechnologyandfinance.vercel.app/ · mobil uygulama geliştiriliyor |
| Stark Kod hizmetleri | Ürün dışında yazılım hizmeti sunuluyorsa (ör. özel yazılım geliştirme) | Yoksa bu bölüm hiç eklenmez |
| Ekip | Kurucular, unvanlar, fotoğraflar (isteğe bağlı) | `TODO` |
| Sosyal medya | LinkedIn, X, Instagram bağlantıları | `TODO` |

---

## 3. Teknoloji yığını

| Katman | Teknoloji | Not |
|---|---|---|
| Frontend | **Angular 22** (standalone components, signals, zoneless, yeni control flow `@if/@for`) | Haziran 2026'da çıktı. Kurulumda `@latest` kullan, 22.x olmalı |
| Stil | **Tailwind CSS v4** + **spartan/ui** (Angular için shadcn karşılığı) | 21st.dev bileşenleri shadcn + Tailwind tabanlı olduğu için bu ikili, port etmeyi kolaylaştırır |
| Animasyon | **GSAP 3** (core + ScrollTrigger + SplitText + gerekirse Flip) | GSAP'ın tüm eklentileri artık ücretsiz |
| Kaydırma | **Lenis** (`lenis` npm paketi) | GSAP ScrollTrigger ile senkronize |
| Görsel efektler | **React Bits** bileşenleri → **Angular'a port edilmiş** hâlleri | Bkz. §4.1 |
| Bileşen ilhamı | **21st.dev** (21st MCP) | React kodu referans alınır, Angular'a çevrilir |
| UX zekâsı | **ui-ux-pro-max** skill | Tasarım sistemi, renk, tipografi, UX kuralları |
| Konum | Statik konum kartı + Google Haritalar yol tarifi bağlantısı (karar 0004) | |
| Grafikler (panel) | **Apache ECharts** + `ngx-echarts` | |
| Backend | **.NET 10** (LTS), ASP.NET Core **Minimal API** | |
| Veri erişimi | **Npgsql + Dapper** | Şemanın tek kaynağı Supabase SQL migration'ları |
| Veritabanı | **Supabase** (PostgreSQL, Auth, pg_cron) | |
| Kimlik doğrulama | **Supabase Auth** (e-posta + şifre, yalnızca davetle eklenen yöneticiler) | .NET API, Supabase JWT'sini JWKS ile doğrular |
| Dağıtım | **Vercel**: Angular → statik/prerender, .NET → **container** (Dockerfile.vercel) | Bkz. §4.2 |
| Test | Vitest (Angular), xUnit (.NET), Playwright (E2E) | |

---

## 4. Önemli mimari kararlar

### 4.1 Angular kullanıyoruz, ama 21st.dev ve React Bits React tabanlı

21st.dev ve React Bits bileşenleri **React** ile yazılmıştır. Bu bileşenler Angular'da doğrudan çalışmaz. Karar:

- **React'ı projeye EKLEMİYORUZ.** React'ı Angular içine gömmek paket boyutunu ikiye katlar ve iki ayrı değişiklik algılama döngüsü yaratır.
- **21st.dev → referans + port:** Claude Code, 21st MCP'nin `find` aracıyla uygun bileşeni bulur, kodunu inceler ve **aynı tasarımı Angular standalone component + Tailwind + spartan/ui ile yeniden yazar**. Tailwind sınıfları büyük ölçüde aynen taşınabilir. Yalnızca JSX → Angular template, `useState` → `signal`, `useEffect` → `afterNextRender`/`effect` dönüşümü yapılır.
- **React Bits → port:** React Bits efektlerinin çoğu aslında framework'ten bağımsız çalışan Canvas/WebGL (ör. `ogl`) ya da GSAP kodudur. Bu çekirdek mantık bir Angular bileşenine taşınır:
  - `useRef` → `viewChild()` / `ElementRef`
  - `useEffect` + temizlik → `afterNextRender()` + `DestroyRef.onDestroy()`
  - props → `input()` sinyalleri
  - Tarayıcıya özgü her kod yalnızca tarayıcıda çalışmalı (`isPlatformBrowser` / `afterNextRender`), çünkü sayfalar prerender ediliyor.
- Port edilen her bileşen `apps/web/src/app/shared/bits/` altında yaşar. Dosya başındaki yorumda kaynak bileşen adı, bağlantısı ve lisansı (MIT) belirtilir.

### 4.2 .NET 10 Vercel'de nasıl çalışacak?

Vercel'in hazır bir .NET runtime'ı yok. Ancak Ağustos 2026'dan beri Vercel, **Dockerfile ile container olarak** ASP.NET Core uygulamalarını Vercel Functions üzerinde çalıştırabiliyor. Bunun için:

- `apps/api/Dockerfile.vercel` dosyası olacak: iki aşamalı build (.NET 10 SDK ile publish, ASP.NET Core runtime imajında çalıştırma).
- Vercel projesinde servisin runtime'ı `container` olarak ayarlanacak.
- Kestrel, Vercel'in verdiği `PORT` ortam değişkenine bağlanacak.
- Container'ın dosya sistemine **hiçbir şey yazılmayacak.** Tüm kalıcı veri Supabase'e gider.
- Resmî rehber: https://vercel.com/kb/guide/dot-net-asp-net-on-vercel-with-docker. Claude Code bu rehberi okuyarak yapılandırmayı birebir uygulamalı.
- **B planı:** Container yaklaşımında beklenmedik bir sorun çıkarsa API aynı Dockerfile ile Render / Railway / Azure Container Apps'e taşınabilir. Frontend'deki rewrite hedefi değiştirmek yeterlidir.

### 4.3 Tek origin: `/api` rewrite

Frontend Vercel projesindeki `vercel.json`, `/api/*` isteklerini API projesine **rewrite** eder. Faydaları:
- CORS gerekmez.
- `navigator.sendBeacon` sorunsuz çalışır.
- Reklam engelleyicilerin üçüncü taraf analitik alan adlarını engellemesinden etkilenilmez.

### 4.4 Analitik: kendi sistemimiz, çerezsiz (cookieless)

Google Analytics gibi bir üçüncü taraf hizmet kullanılmayacak. Sebepler: panel Stark Kod'a özel olacak, veri bizde kalacak ve KVKK yükü daha az olacak.

- **Tekil ziyaretçi** sunucuda hesaplanır: `visitor_hash = SHA256(günlük_tuz + IP + User-Agent)`. Ham IP **asla saklanmaz.** Günlük tuz her gün yenilenir, eskileri silinir. Böylece aynı kişi gün içinde tekil sayılır, ama günler arasında takip edilemez.
- **Oturum kimliği** tarayıcıda `sessionStorage`'da tutulan rastgele bir UUID'dir. Sekme kapanınca silinir.
- Çerez ve `localStorage` kullanılmaz.
- Bunun bedeli şudur: "geri dönen ziyaretçi" metriği **yoktur**. Bu bilinçli bir tercihtir.
- Sitede bir **aydınlatma metni** ve sade bir bilgilendirme bandı olacaktır. *(Not: Bu bir hukuki tavsiye değildir. Yayına almadan önce KVKK metinlerini bir hukukçuya kontrol ettirin.)*

### 4.5 Render stratejisi

- **Kamuya açık sayfalar:** Angular SSR altyapısıyla **build sırasında prerender** edilir (SEO ve hız için). Çıktı statik dosyalardır.
- **`/panel/**`:** Yalnızca istemci tarafında render edilir (`RenderMode.Client`), arama motorlarına kapalıdır (`noindex`).

---

## 5. Mimari

```
                    ┌──────────────────────────────────────────┐
  Ziyaretçi ───────►│  Vercel Projesi #1: stark-kod-web        │
  (tarayıcı)        │  Angular 22 (prerender + CSR panel)      │
                    │  Lenis · GSAP · port edilmiş React Bits  │
                    │  Google Maps JS API                      │
                    │                                          │
                    │  vercel.json:  /api/*  ──rewrite──┐      │
                    └───────────────────────────────────┼──────┘
                                                        ▼
                    ┌──────────────────────────────────────────┐
                    │  Vercel Projesi #2: stark-kod-api        │
                    │  .NET 10 Minimal API (container runtime) │
                    │  /api/collect  /api/contact  /api/admin/*│
                    │  JWT doğrulama (Supabase JWKS)           │
                    └───────────────────┬──────────────────────┘
                                        │ Npgsql (Supavisor pooler, transaction mode :6543)
                                        ▼
                    ┌──────────────────────────────────────────┐
                    │  Supabase                                │
                    │  Postgres: analytics_*, contact_messages │
                    │  Auth: yönetici kullanıcılar             │
                    │  pg_cron: oturum kapatma, temizlik       │
                    └──────────────────────────────────────────┘
  Yönetici ──► /panel/giris ──(Supabase Auth, supabase-js)──► JWT ──► /api/admin/* (Bearer)
```

---

## 6. Repo yapısı (monorepo)

```
stark-kod/
├── CLAUDE.md                     # Claude Code kalıcı kuralları (Faz 0'da oluşturulur, §17)
├── README.md
├── docs/
│   ├── PROJECT_SPEC.md           # BU DOSYA
│   └── decisions/                # Gerekirse ek karar kayıtları
├── apps/
│   ├── web/                      # Angular 22
│   │   ├── public/brand/         # logo, favicon, og-image
│   │   ├── src/app/
│   │   │   ├── core/             # analytics/, consent/, seo/, motion/ (lenis+gsap), auth/, api/
│   │   │   ├── layout/           # header, footer, mobile-nav, page-shell
│   │   │   ├── shared/
│   │   │   │   ├── ui/           # spartan/ui tabanlı temel bileşenler
│   │   │   │   └── bits/         # React Bits'ten port edilen efektler
│   │   │   ├── features/
│   │   │   │   ├── public/       # home, about, products, products/ftf, contact, legal, content/
│   │   │   │   └── admin/        # login, overview, pages, clicks
│   │   │   ├── app.routes.ts
│   │   │   └── app.routes.server.ts
│   │   ├── src/styles/           # tokens.css (Tailwind @theme), globals.css
│   │   └── vercel.json
│   └── api/                      # .NET 10
│       ├── src/StarkKod.Api/
│       │   ├── Endpoints/        # CollectEndpoints, ContactEndpoints, AdminEndpoints, HealthEndpoints
│       │   ├── Analytics/        # VisitorHasher, UserAgentParser, BotFilter, SaltProvider
│       │   ├── Data/             # Dapper sorguları, NpgsqlDataSource kaydı
│       │   ├── Auth/             # Supabase JWT + "admin" policy
│       │   └── Program.cs
│       ├── tests/StarkKod.Api.Tests/
│       ├── Dockerfile.vercel
│       └── StarkKod.sln
├── supabase/
│   ├── config.toml
│   ├── migrations/               # Şemanın TEK kaynağı (SQL)
│   └── seed.sql
├── e2e/                          # Playwright
└── .github/workflows/ci.yml
```

---

## 7. Tasarım yönü (design brief)

> Son kararı **ui-ux-pro-max** skill'i verir. Aşağıdakiler başlangıç yönüdür. Skill bu yönü sorgulayabilir ve iyileştirebilir.

### 7.1 Marka kişiliği (iki katman)
- **Stark Kod (şirket):** Logodaki kurt bu kimliğin özüdür: **kararlılık, keskinlik, güvenilirlik, takım ruhu** (sürü). Mühendislik titizliği ve sadelik. Kurumsal ama soğuk değil; güçlü ama saldırgan değil; şık ama gösterişçi değil. Sitenin ana çerçevesi (header, footer, tipografi, nötr renkler, Hakkımızda, İletişim) bu kimliği taşır.
- **FTF (ürün):** *"Toprak kadar güvenilir, finans kadar kesin."* Tarımın sıcaklığı ile finansın kesinliği. FTF'yi anlatan bölümler ve FTF ürün sayfası, bu alt markanın vurgu renklerini kullanır.
- Kural: Bir ziyaretçi her an **Stark Kod'un sitesinde** olduğunu ve **FTF'nin Stark Kod ürünü** olduğunu anlamalı ("FTF — by Stark Kod" / "Bir Stark Kod ürünü").

### 7.2 Renk önerisi (ui-ux-pro-max ile doğrulanacak, WCAG AA kontrastı zorunlu)

**Stark Kod — çekirdek palet (tüm site).** İlk üç renk **logodan ölçülmüştür** ve değiştirilmez. Diğerleri bu renklerden türetilmiştir.

| Token | Değer | Kaynak | Kullanım | Kontrast |
|---|---|---|---|---|
| `--color-brand-600` | `#016299` | Logo: kurt mavisi | Birincil marka rengi: birincil buton, bağlantılar, vurgular, aktif durumlar | Krem zeminde 5.96:1 · beyaz zeminde 6.55:1 · üzerinde beyaz metin 6.55:1 ✅ AA |
| `--color-navy-800` | `#1D333E` | Logo: yazı laciverti | Başlıklar ve ana metin; koyu bölümler | Krem zeminde 11.99:1 ✅ AAA |
| `--color-cream-50` | `#F8F4EB` | Logo: zemin kremi | Sitenin varsayılan açık zemini (saf beyaz yerine) | — |
| `--color-navy-950` | `#0E1A22` | Türetilmiş | En koyu zemin: hero, footer, koyu bölümler | Üzerinde krem metin 16.08:1 |
| `--color-brand-300` | `#4FA3D9` | Türetilmiş | **Koyu zeminde** mavi vurgu ve logo (koyu zeminde `#016299` yeterince seçilmez) | `#0E1A22` üzerinde 6.37:1 ✅ AA |
| Mavi skala | `brand-50 … brand-900` | `#016299`'dan türetilir | Hover, odak halkası, açık vurgu zeminleri | ui-ux-pro-max üretir |
| Nötr skala | Lacivert tonlu griler | `#1D333E`'dan türetilir | Kenarlıklar, ikincil metin, ayırıcılar | AA doğrulanmalı |

**FTF — ürün vurgu paleti (yalnızca FTF bölümleri ve ürün sayfası):**

| Token | Öneri | Kullanım |
|---|---|---|
| `--color-ftf-forest-700` | `#1F5A3F` | FTF birincil rengi |
| `--color-ftf-forest-950` | `#0B231A` | FTF koyu bölümleri |
| `--color-ftf-wheat-500` | `#C9A24A` | FTF vurgusu (CTA, önemli rakamlar). Az ve bilinçli kullanılır |

> Uygulama: FTF bölümleri `data-brand="ftf"` özniteliğiyle sarılır ve bu kapsamda CSS değişkenleri FTF paletine döner. Böylece aynı bileşenler (Button, Card, SpotlightCard) iki kimlikte de çalışır.
>
> Uyum notu: Stark Kod mavisi ile FTF yeşili aynı ekranda yan yana gelebilir. ui-ux-pro-max, FTF yeşilinin tonunu mavi ile uyumlu olacak şekilde ayarlayabilir (ör. biraz daha serin bir yeşil). FTF bölümlerinde de metin rengi Stark Kod laciverti (`#1D333E`) kalır; böylece iki kimlik tek bir sitede birleşir.

### 7.3 Tipografi önerisi
- Logodaki "STARK KOD" yazısı **kalın, geometrik bir sans-serif**. Site tipografisi bu karakterle uyumlu olmalı.
- **Başlıklar:** geometrik, kalın bir sans (ör. *Montserrat*, *Outfit* veya *Plus Jakarta Sans*; 700–800 ağırlık). Büyük hero başlıklarında hafif negatif harf aralığı (`-0.02em`).
- **Gövde / arayüz:** okunaklı, nötr bir grotesk (ör. *Inter* veya *Geist*; 400–600 ağırlık).
- **Logo yazısı bir font olarak yeniden yazılmaz:** header ve footer'da her zaman SVG logo kullanılır.
- **Rakamlar (panel):** `font-variant-numeric: tabular-nums`.
- **Zorunlu:** Türkçe karakterlerin (ğ, Ğ, ş, Ş, ı, İ, ç, ö, ü) tüm ağırlıklarda düzgün göründüğü doğrulanmalı. Fontlar self-host edilir (`@fontsource` veya `public/fonts`), `font-display: swap` kullanılır.

### 7.4 Hareket (motion) ilkeleri
- Animasyonun amacı **anlatmaktır**, süslemek değildir. Her sayfada en fazla 1–2 "vay" anı olur, gerisi sakin kalır.
- Süreler 0.4–0.9 sn arasında, varsayılan easing `power3.out` / `expo.out`.
- **`prefers-reduced-motion`** açıksa: Lenis devre dışı, GSAP animasyonları anında son durumda, WebGL arka planlar statik görsele döner. (`gsap.matchMedia()` kullan.)
- Yalnızca `transform` ve `opacity` anime edilir; layout tetikleyen özellikler anime edilmez.
- Mobilde ağır WebGL efektleri hafifletilir veya kapatılır.

### 7.5 Hangi araç nerede kullanılacak?

| Araç | Kullanım yeri |
|---|---|
| **ui-ux-pro-max** | Faz 1'de tasarım sistemini (renk, tipografi, boşluk, bileşen durumları) üretmek ve her fazda UX/a11y kontrolü |
| **21st.dev (21st MCP)** | Navbar, hero düzeni, özellik grid'i, istatistik bandı, iletişim bölümü, footer, panel KPI kartları için referans bulmak, ardından Angular'a port etmek |
| **GSAP** | Hero metin girişi (SplitText), bölüm girişleri (ScrollTrigger), FTF'nin "Nasıl çalışır?" pinlenmiş hikâye bölümü, sayaçlar |
| **Lenis** | Kamuya açık sayfalarda global akıcı kaydırma (panelde **kapalı**) |
| **React Bits (port)** | Aşağıdaki aday liste |

**React Bits aday listesi** (Faz 1'de 4–6 tanesi seçilir, hepsi kullanılmaz):
- Hero arka planı: *Silk*, *Threads*, *Aurora* veya *Waves* (çok ince, düşük kontrastlı; ana sayfada Stark Kod tonlarında, FTF sayfasında FTF yeşilinde)
- Metin: *SplitText* / *BlurText* (hero başlığı), *ShinyText* (küçük etiketler, ör. "Bir Stark Kod ürünü")
- Rakamlar: *CountUp* (istatistik bandı)
- Kartlar: *SpotlightCard* (FTF modül kartları)
- Etkileşim: *Magnet* (birincil CTA butonu)
- Logo şeridi: *LogoLoop* (iş ortakları / destekçiler, örn. Teknopark İstanbul)

### 7.6 Logo ve kullanım kuralları

Kaynak: şirketin paylaştığı 1024×1024 JPEG logo. Bu görselden **vektöre çevrilmiş SVG sürümler** hazırlandı. Hepsi `apps/web/public/brand/stark-kod/` klasörüne konur:

| Dosya | İçerik | Nerede kullanılır |
|---|---|---|
| `stark-kod-logo.svg` | Kurt (mavi) + yazı (lacivert) | Açık zeminde tam logo: footer, Hakkımızda, OG görseli |
| `stark-kod-logo-dark-bg.svg` | Kurt (açık mavi `#4FA3D9`) + yazı (krem) | Koyu zeminde tam logo: hero, koyu footer |
| `stark-kod-logo-mono.svg` | Tek renk (`currentColor`) | Baskı, filigran, tek renk ihtiyaçları |
| `stark-kod-mark.svg` | Yalnız kurt amblemi (mavi) | Header (yazıyla yan yana), favicon, harita pini, yükleme animasyonu |
| `stark-kod-mark-mono.svg` | Yalnız kurt (`currentColor`) | Koyu/açık zeminde CSS rengiyle boyanacak yerler |
| `stark-kod-wordmark.svg` | Yalnız "STARK KOD" yazısı | Dar alanlarda yatay kullanım |

**Kurallar**
- **Header:** amblem (kurt) + yanında yatay yerleşimli "STARK KOD" yazısı. Logo dikey yerleşimli olduğu için header'da bu iki SVG yan yana dizilir. Yükseklik 32–40 px.
- **Koruma alanı:** logonun çevresinde en az kurt kulağının yüksekliği kadar boşluk bırakılır.
- **En küçük boyut:** amblem 24 px, tam logo 96 px genişlik.
- **Yapılmayacaklar:** renkleri değiştirmek (ürün renkleri de dahil), gölge/gradyan eklemek, esnetmek, döndürmek, düşük kontrastlı fotoğraf üzerine koymak. FTF sayfalarında da Stark Kod logosu orijinal renkleriyle kalır.
- **Favicon seti:** `stark-kod-mark.svg`'den üretilir: `favicon.svg`, `favicon.ico` (32/48), `apple-touch-icon.png` (180, krem zemin), `icon-192.png`, `icon-512.png`, `site.webmanifest` (`theme_color: #016299`, `background_color: #F8F4EB`).
- **Harita pini (§9):** krem daire içinde mavi kurt amblemi.
- **Hareket:** Sayfa yüklenirken ya da hero'da kurt amblemi için ölçülü bir çizim/belirme animasyonu kullanılabilir (GSAP; DrawSVG yerine maske veya opacity/scale). Logo asla sürekli dönen ya da zıplayan bir animasyonla kullanılmaz.
- ⚠️ **Not:** Bu SVG'ler bir JPEG'den otomatik çevrildi. Web'de temiz görünüyorlar, ancak çok büyük baskılarda (afiş, tabela) kenarlarda küçük kusurlar görülebilir. Logoyu tasarlayan kişiden **orijinal vektör dosyası** (AI/SVG/PDF) alınırsa bu dosyalar onunla değiştirilmeli. `TODO(STARK): orijinal vektör logo`

---

## 8. Site haritası ve sayfa içerikleri

| Rota | Sayfa | Render |
|---|---|---|
| `/` | Ana sayfa | Prerender |
| `/hakkimizda` | Hakkımızda (Stark Kod) | Prerender |
| `/urunler` | Ürünlerimiz (bugün yalnızca FTF kartı; ileride yeni ürünler) | Prerender |
| `/urunler/farm-technology-and-finance` | FTF ürün sayfası | Prerender |
| `/iletisim` | İletişim + Harita (Stark Kod ofisi) | Prerender |
| `/kvkk` | KVKK aydınlatma metni | Prerender |
| `/gizlilik` | Gizlilik politikası | Prerender |
| `/**` | 404 | Prerender |
| `/panel/giris` | Yönetici girişi | Client |
| `/panel` | Analitik genel bakış | Client (korumalı) |
| `/panel/sayfalar` | Sayfa ve giriş/çıkış analizi | Client (korumalı) |
| `/panel/tiklamalar` | Tıklama analizi | Client (korumalı) |
| `/panel/mesajlar` | İletişim formu mesajları, okundu işaretleme | Client (korumalı) |

Menü: **Ana Sayfa · Hakkımızda · Ürünlerimiz (açılır: FTF) · İletişim** + "Bize Ulaşın" CTA.

### 8.1 Ana sayfa bölümleri (Stark Kod çerçevesi, FTF öne çıkar)
1. **Header:** Stark Kod logosu (amblem + yatay yazı, §7.6), menü, "Bize Ulaşın" CTA. Kaydırınca küçülen, yarı saydam (backdrop-blur) bir yapı. Mobilde tam ekran menü.
2. **Hero (Stark Kod):** büyük başlık (SplitText ile satır satır giriş), kısa alt metin, iki CTA ("FTF'yi Keşfedin", "İletişime Geçin"), ince WebGL arka plan, kaydırma ipucu.
   - Örnek başlık: *"Gerçek sektör sorunlarına kalıcı yazılımlar geliştiriyoruz."*
   - Örnek alt metin: *"Stark Kod, Teknopark İstanbul'da kurulan bir yazılım girişimi. İlk ürünümüz Farm Technology And Finance ile tarımı teknoloji ve finansla buluşturuyoruz."*
3. **Güven bandı:** "Teknopark İstanbul'da" rozeti + destekçi/iş ortağı logoları (LogoLoop).
4. **Biz kimiz (kısa):** Stark Kod hakkında 2–3 cümle + "Hakkımızda" bağlantısı.
5. **Amiral ürün vitrini — FTF** (`data-brand="ftf"`): FTF logosu, "Bir Stark Kod ürünü" etiketi, tek cümlelik değer önerisi, ürün ekran görüntüsü/mockup'ı ve "Ürünü İncele" butonu.
6. **FTF özellikleri:** 6 SpotlightCard (iş fikri belgesi, karar 0008):
   - Tarla Ekle (başlangıç kaydı)
   - Yapay zekâ tarım asistanı
   - Akıllı uyarılar
   - Kâr paneli
   - "Ne ekmeliyim?"
   - Uydu ile tarla takibi
7. **FTF nasıl çalışır?:** ScrollTrigger ile pinlenmiş, yatay ilerleyen 3 adım: *Tarlayı tanı → Durumu izle → Seçenekleri gör*. Masaüstünde yatay kaydırma, mobilde dikey kart dizisi. Üç kartın tamamının sığdığı çok geniş ekranlarda (≥110rem) kaydırma yapılmaz; kartlar ortalı ve sabit durur.
8. **Neden Stark Kod?:** 3–4 ilke (ör. yerli geliştirme, güvenlik, sahada test edilmiş ürün, Teknopark Ar-Ge ekosistemi) + CountUp ile 3–4 metrik (örnek değerler `TODO(STARK)` olarak işaretlenir).
9. **Konum önizlemesi:** küçük konum kartı + "Yol tarifi al".
10. **CTA bandı:** "FTF'yi tarlanız için konuşalım" + iletişim butonu.
11. **Footer:** Stark Kod logosu, kısa açıklama, menü, Ürünler (FTF), iletişim, sosyal medya, KVKK/Gizlilik bağlantıları, "© yıl Stark Kod".

### 8.2 Diğer sayfalar
- **Hakkımızda (Stark Kod):** şirketin hikâyesi, misyon, vizyon, değerler (3 kart), kuruluş zaman çizelgesi (FTF'nin geliştirilmesi bu zaman çizelgesinin bir adımıdır), ekip (isteğe bağlı), Teknopark İstanbul'da olmanın anlamı.
- **Ürünlerimiz (`/urunler`):** ürün kartları ızgarası. Bugün tek kart var: FTF. Tasarım, tek kartla da boş görünmeyecek şekilde kurulur (büyük öne çıkan kart + "Yakında yeni ürünler" notu). Ürün verisi `features/public/content/products.ts` dosyasından gelir; yeni ürün eklemek tek bir kayıt eklemek kadar kolay olmalı.
- **FTF ürün sayfası (`/urunler/farm-technology-and-finance`, `data-brand="ftf"`):**
  1. Ürün hero'su: FTF logosu, "Bir Stark Kod ürünü", değer önerisi, CTA'lar ("Demo Talep Et", varsa "Uygulamaya Giriş")
  2. Hangi problemi çözüyor? (birbirine bağlı kararlar ve belirsiz sonuçlar)
  3. Özellikler: her biri için problem → FTF'nin yaklaşımı → fayda; aralarında çapa (anchor) menü
  4. "Nasıl çalışır?" akışı (ana sayfadakinin aynısı)
  5. Çiftçinin bir günü (sabah / öğlen / akşam) + "Yaklaşımımız: karar her zaman çiftçinin"
  6. Kimler için? (çiftçiler, çiftçi adayları)
  7. Ekran görüntüleri / mockup galerisi (kâr paneli, akıllı uyarılar, uydu takibi)
  8. SSS
  9. Demo talep formu → iletişim formuna `konu = "FTF Demo Talebi"` ile yönlendirir
- **İletişim:** iletişim formu (ad, e-posta, kurum, konu [Genel / FTF Demo Talebi / İş Birliği / Kariyer], mesaj, KVKK onay kutusu), Stark Kod adres/telefon/e-posta kartı, **tam genişlik konum bandı** (§9), "Google Haritalar'da yol tarifi al" butonu.

### 8.3 SEO
- Her sayfada benzersiz `title`, `description`, canonical, Open Graph ve Twitter kartı (Angular `Meta`/`Title` servisleri, merkezî bir `SeoService`). Başlık kalıbı: `Sayfa Adı | Stark Kod`; FTF sayfasında `Farm Technology And Finance (FTF) | Stark Kod`.
- JSON-LD: tüm sitede `Organization` + `LocalBusiness` (**Stark Kod**, adres ve koordinatlarla). FTF sayfasında ek olarak `SoftwareApplication` (`name: "Farm Technology And Finance"`, `publisher`/`creator`: Stark Kod).
- Build sırasında `sitemap.xml` ve `robots.txt` üretilir (`/panel` hariç).
- `lang="tr"`.

---

## 9. Konum (Google Maps yerine statik kart)

> **Karar (2026-12-20, 0004):** Gömülü Google haritası kullanılmaz. Yalnızca Teknopark İstanbul'un konumu gösterilir; ofis koordinatı, API anahtarı ve Map ID gerekmez.

- Dekoratif konum çizimi (`sk-location-art`, kurt amblemli pin, `aria-hidden`) + adres metni.
- "Yol tarifi al" bağlantısı: `https://www.google.com/maps/dir/?api=1&destination=Teknopark İstanbul, <adres>` (yeni sekmede).
- Üçüncü taraf script veya çerez yüklenmez; KVKK bandındaki "Bu site çerez kullanmaz" ifadesi geçerli kalır.
- Adres: *Sanayi Mah. Teknopark Bulvarı No:1, 34906 Pendik/İstanbul* (Teknopark İstanbul genel adresi; blok/kat gösterilmez).

---

## 10. Analitik: metrik tanımları

Tüm metrikler **bot trafiği hariç** ve **Europe/Istanbul** saat dilimine göre hesaplanır.

| Metrik (panelde görünen ad) | Tanım |
|---|---|
| **Toplam Tıklama** | Seçili aralıktaki `click` olaylarının sayısı |
| **Sayfa Görüntüleme** | `pageview` olaylarının sayısı |
| **Tekil Ziyaretçi** | Her gün için `COUNT(DISTINCT visitor_hash)`, aralık boyunca toplanmış (hash günlük değiştiği için) |
| **Giriş (Oturum)** | Aralıkta **başlayan** oturum sayısı |
| **Çıkış** | Aralıkta **biten** oturum sayısı (`ended_at` aralıkta) |
| **Şu An Sitede** | `ended_at IS NULL` ve `last_seen_at > now() - 60 sn` olan oturumlar |
| **Ort. Oturum Süresi** | `AVG(COALESCE(ended_at, last_seen_at) - started_at)` |
| **Hemen Çıkma Oranı** | Tek pageview'lı, sıfır tıklamalı ve 10 saniyeden kısa oturumlar ÷ tüm oturumlar |
| **Giriş Sayfaları** | `entry_path` dağılımı |
| **Çıkış Sayfaları** | `exit_path` dağılımı |
| **En Çok Tıklanan Öğeler** | `target_id` (yoksa `target_text`) bazında tıklama sayısı |
| **Trafik Kaynakları** | `referrer_host` + UTM parametreleri. Boşsa "Doğrudan" |
| **Cihaz / Tarayıcı / OS** | User-Agent ayrıştırması |
| **Ülke / Şehir** | Vercel'in `x-vercel-ip-country` / `x-vercel-ip-city` başlıkları |

### 10.1 Oturum yaşam döngüsü
1. Sayfa ilk açıldığında `sessionStorage`'da `sk_sid` yoksa yeni bir UUID üretilir ve `session_start` olayı gönderilir.
2. Her rota değişiminde (`NavigationEnd`) bir `pageview` gönderilir.
3. Tıklama izleme: `data-track="..."` özniteliği taşıyan öğeler **ve** tüm `a`/`button` öğeleri belge seviyesinde tek bir dinleyiciyle yakalanır. Metin en fazla 80 karakterle sınırlanır. Form alanı değerleri **asla** toplanmaz.
4. Sekme görünürken her 15 saniyede bir `heartbeat` gönderilir (yalnızca `last_seen_at` güncellenir, olay satırı oluşturulmaz).
5. `pagehide` veya `visibilitychange → hidden` olduğunda `navigator.sendBeacon` ile `session_end` gönderilir. Kullanıcı aynı sekmeye 30 dakika içinde dönerse oturum yeniden açılır (`ended_at = NULL`).
6. **pg_cron** her 5 dakikada bir, `last_seen_at`'i 30 dakikadan eski ve hâlâ açık olan oturumları `ended_at = last_seen_at`, `end_reason = 'timeout'` ile kapatır.
7. Olaylar istemcide kuyruğa alınır ve en fazla 5 saniyede bir ya da 10 olayda bir toplu gönderilir.
8. `/panel/**` rotaları **izlenmez.**

---

## 11. Veritabanı şeması (Supabase migration)

`supabase/migrations/<timestamp>_init_analytics.sql`:

```sql
create extension if not exists pg_cron;

-- Oturumlar
create table public.analytics_sessions (
  id              uuid primary key,               -- istemcinin ürettiği UUID v4
  visitor_hash    text        not null,           -- sha256(günlük_tuz + ip + ua), hex
  started_at      timestamptz not null default now(),
  last_seen_at    timestamptz not null default now(),
  ended_at        timestamptz,
  end_reason      text check (end_reason in ('pagehide','timeout')),
  entry_path      text        not null,
  exit_path       text,
  referrer_host   text,
  utm_source      text,
  utm_medium      text,
  utm_campaign    text,
  device_type     text check (device_type in ('desktop','mobile','tablet')),
  browser         text,
  os              text,
  country         char(2),
  city            text,
  language        text,
  pageview_count  int         not null default 0,
  click_count     int         not null default 0,
  is_bot          boolean     not null default false
);
create index analytics_sessions_started_at_idx   on public.analytics_sessions (started_at);
create index analytics_sessions_last_seen_idx    on public.analytics_sessions (last_seen_at) where ended_at is null;
create index analytics_sessions_ended_at_idx     on public.analytics_sessions (ended_at);
create index analytics_sessions_visitor_idx      on public.analytics_sessions (visitor_hash, started_at);

-- Olaylar (pageview + click)
create table public.analytics_events (
  id           bigint generated always as identity primary key,
  session_id   uuid        not null references public.analytics_sessions(id) on delete cascade,
  type         text        not null check (type in ('pageview','click')),
  path         text        not null,
  title        text,
  target_id    text,        -- data-track değeri
  target_text  text,        -- en fazla 80 karakter
  target_href  text,
  occurred_at  timestamptz not null default now()
);
create index analytics_events_type_time_idx on public.analytics_events (type, occurred_at);
create index analytics_events_session_idx   on public.analytics_events (session_id);

-- Günlük tuz (ham IP asla saklanmaz)
create table public.analytics_daily_salts (
  day   date primary key,
  salt  text not null
);

-- İletişim formu
create table public.contact_messages (
  id          bigint generated always as identity primary key,
  full_name   text not null check (char_length(full_name) between 2 and 120),
  email       text not null check (char_length(email) <= 254),
  company     text,
  subject     text,
  message     text not null check (char_length(message) between 10 and 5000),
  kvkk_consent boolean not null check (kvkk_consent = true),
  created_at  timestamptz not null default now(),
  is_read     boolean not null default false
);

-- Panel yöneticileri (Supabase Auth kullanıcılarına bağlı)
create table public.admin_users (
  user_id     uuid primary key references auth.users(id) on delete cascade,
  created_at  timestamptz not null default now()
);

-- RLS: tümü açık, politika YOK → anon/authenticated rolleri hiçbir şeye erişemez.
-- Erişim yalnızca .NET API'nin sunucu tarafı bağlantısıyla yapılır.
alter table public.analytics_sessions     enable row level security;
alter table public.analytics_events       enable row level security;
alter table public.analytics_daily_salts  enable row level security;
alter table public.contact_messages       enable row level security;
alter table public.admin_users            enable row level security;

-- Zaman aşımına uğrayan oturumları kapat (her 5 dk)
select cron.schedule('close-stale-sessions', '*/5 * * * *', $$
  update public.analytics_sessions
     set ended_at = last_seen_at, end_reason = 'timeout'
   where ended_at is null and last_seen_at < now() - interval '30 minutes';
$$);

-- Eski tuzları sil (her gün 03:10)
select cron.schedule('purge-old-salts', '10 3 * * *', $$
  delete from public.analytics_daily_salts where day < current_date - 1;
$$);

-- Ham olay saklama süresi: 13 ay (her gün 03:20)
select cron.schedule('purge-old-events', '20 3 * * *', $$
  delete from public.analytics_events   where occurred_at < now() - interval '13 months';
  delete from public.analytics_sessions where started_at  < now() - interval '13 months';
$$);
```

> Metrik sorguları `.NET` tarafında Dapper ile yazılır. Ağır sorgular yavaşlarsa `analytics_daily` adında bir özet tablo (gece pg_cron ile doldurulan) eklenir. Bu, ilk sürüm için gerekli değildir.

---

## 12. API sözleşmesi (.NET 10 Minimal API)

Tüm uç noktalar `/api` altındadır. Yanıtlar `application/json` (camelCase). Hata formatı **ProblemDetails** (RFC 9457). OpenAPI belgesi yerleşik `Microsoft.AspNetCore.OpenApi` ile üretilir, geliştirme ortamında Scalar arayüzü sunulur.

### 12.1 Herkese açık

**`POST /api/collect`** — olay toplama (toplu)
- `Content-Type: application/json` **veya** `text/plain` kabul edilir (`sendBeacon` uyumu için gövde her durumda JSON olarak ayrıştırılır).
- Gövde en fazla 16 KB, istek başına en fazla 25 olay.
- Yanıt: her zaman `204 No Content` (bot veya hatalı istek olsa bile; saldırgana bilgi verilmez, sunucu tarafında loglanır).

```json
{
  "sessionId": "3f6c1c1e-7d0a-4b8e-9a51-2b0f1c9d6e11",
  "events": [
    { "type": "session_start", "path": "/", "referrer": "https://www.google.com/",
      "utm": { "source": "linkedin", "medium": "social", "campaign": "lansman" },
      "language": "tr-TR" },
    { "type": "pageview", "path": "/urunler/farm-technology-and-finance", "title": "Farm Technology And Finance (FTF) | Stark Kod" },
    { "type": "click", "path": "/", "targetId": "hero-cta-contact",
      "text": "İletişime Geçin", "href": "/iletisim" },
    { "type": "heartbeat", "path": "/urunler/farm-technology-and-finance" },
    { "type": "session_end", "path": "/iletisim" }
  ]
}
```

Sunucu tarafı işleyiş:
- IP'yi `x-forwarded-for` başlığından, ülke/şehri `x-vercel-ip-*` başlıklarından alır. **IP'yi yalnızca hash için bellekte kullanır, hiçbir yere yazmaz.**
- Bot filtresi: User-Agent desen listesi (bot, crawler, spider, headless, lighthouse vb.). Bot ise `is_bot = true` olarak işaretlenir veya hiç yazılmaz (yapılandırılabilir).
- `session_start` → upsert. `pageview` → olay ekle + `pageview_count++`, `exit_path` güncelle. `click` → olay ekle + `click_count++`. `heartbeat` → `last_seen_at`. `session_end` → `ended_at`, `end_reason='pagehide'`.
- Sunucu, istemcinin gönderdiği zaman damgasına güvenmez, `now()` kullanır.
- **Rate limit:** ASP.NET Core yerleşik rate limiter, IP başına dakikada 120 istek (instance başına). Ek koruma için Vercel Firewall.

**`POST /api/contact`** — iletişim formu
- Doğrulama (.NET 10 yerleşik Minimal API validation), honeypot alanı, IP başına dakikada 3 istek.
- Yanıt: `202 Accepted`.
- E-posta (Faz 6, karar 0009): kayıttan sonra yöneticiye bildirim (`Reply-To` = gönderen) ve gönderene sabit metinli otomatik yanıt, Gmail SMTP ile. Gönderim hatası formu bozmaz; SMTP ayarı yoksa e-posta gitmez.

**`GET /api/health`** → `{ "status": "ok", "db": "ok" }`

### 12.2 Yönetici (Bearer JWT + `admin` policy)

JWT doğrulama: issuer `https://<ref>.supabase.co/auth/v1`, audience `authenticated`, imza anahtarları JWKS'ten (`/auth/v1/.well-known/jwks.json`). `admin` policy'si, `sub` değerinin `admin_users` tablosunda olup olmadığını kontrol eder (sonuç kısa süre bellekte önbelleklenir).

Ortak sorgu parametreleri: `from`, `to` (ISO tarih, Europe/Istanbul), `interval` (`hour` | `day`).

| Uç nokta | Döner |
|---|---|
| `GET /api/admin/overview` | `{ clicks, pageviews, uniqueVisitors, sessionsStarted, sessionsEnded, avgSessionSeconds, bounceRate, deltas: {...önceki dönemle % fark} }` |
| `GET /api/admin/live` | `{ activeNow, activePages: [{ path, count }] }` |
| `GET /api/admin/timeseries?metric=pageviews\|clicks\|visitors\|sessionsStarted\|sessionsEnded` | `[{ t, value }]` |
| `GET /api/admin/pages` | En çok görüntülenen sayfalar |
| `GET /api/admin/entry-exit` | Giriş ve çıkış sayfaları |
| `GET /api/admin/clicks` | En çok tıklanan öğeler (`targetId`, `text`, `path`, `count`) |
| `GET /api/admin/sources` | Referrer + UTM dağılımı |
| `GET /api/admin/devices` | Cihaz / tarayıcı / OS dağılımı |
| `GET /api/admin/geo` | Ülke / şehir dağılımı |
| `GET /api/admin/messages` | İletişim mesajları (sayfalı) |
| `PATCH /api/admin/messages/{id}` | `is_read` güncelle |

### 12.3 Veritabanı bağlantısı (serverless için önemli)
- **Supavisor transaction pooler** (port `6543`) bağlantı dizesi kullanılır.
- Npgsql ayarları: `No Reset On Close=true; Max Auto Prepare=0; Pooling=true; Maximum Pool Size=5`. (Transaction modunda prepared statement desteklenmez.)
- `NpgsqlDataSource` singleton olarak kaydedilir.

---

## 13. Analitik paneli (dashboard)

### 13.1 Erişim
- `/panel/giris`: e-posta + şifre (supabase-js). Kayıt ol butonu **yok**; yöneticiler Supabase panelinden davet edilir ve `admin_users` tablosuna eklenir.
- `authGuard`: oturum yoksa `/panel/giris`'e yönlendirir. API'den `403` gelirse "Yetkiniz yok" ekranı gösterilir.
- Tüm panel sayfaları: `<meta name="robots" content="noindex,nofollow">`, Lenis ve analitik izleme **kapalı**.

### 13.2 Genel Bakış (`/panel`) düzeni
1. **Üst bar:** tarih aralığı seçici (Bugün · Dün · Son 7 gün · Son 30 gün · Bu ay · Özel), yenile butonu, kullanıcı menüsü (çıkış).
2. **Canlı kart:** "Şu an sitede: **N** kişi". Nabız animasyonlu yeşil nokta, 15 sn'de bir otomatik yenilenir. Altında aktif sayfalar.
3. **KPI kartları (8 adet):** Toplam Tıklama · Sayfa Görüntüleme · Tekil Ziyaretçi · Giriş · Çıkış · Ort. Oturum Süresi · Hemen Çıkma Oranı · (Canlı). Her kartta büyük sayı (tabular-nums), önceki döneme göre % değişim (yeşil/kırmızı ok) ve mini sparkline.
4. **Ana grafik:** seçilebilir metrikli zaman serisi (ECharts çizgi/alan). "Giriş vs Çıkış" karşılaştırmalı görünüm.
5. **Tablolar:** En çok görüntülenen sayfalar · Giriş sayfaları · Çıkış sayfaları · En çok tıklanan öğeler.
6. **Dağılımlar:** Trafik kaynakları (yatay bar) · Cihaz (yatay bar liste; donut yerine, karar 0006) · Ülke/Şehir (liste).

### 13.3 Tasarım
- Kamuya açık siteyle aynı token'lar kullanılır, ancak **sakin ve yoğun bilgi** odaklı bir düzen kurulur: animasyon minimumda tutulur (yalnızca sayıların CountUp girişi ve kart fade-in).
- Açık/koyu tema desteği.
- Boş durum ("Henüz veri yok"), yükleniyor iskeleti (skeleton) ve hata durumları tasarlanır.
- Mobilde KPI kartları 2 sütun, tablolar yatay kaydırılabilir.
- KPI kartları ve tablolar için 21st.dev'deki dashboard bileşenleri referans alınır.

---

## 14. Kalite gereksinimleri

### 14.1 Güvenlik
- Gizli anahtarlar **asla** frontend'e ya da repoya girmez. Frontend'de yalnızca: Supabase URL + publishable/anon key.
- `.env*` dosyaları `.gitignore`'da. Her uygulamada `.env.example` bulunur.
- Güvenlik başlıkları (`vercel.json` ile): CSP (Supabase alan adına izinli), `X-Content-Type-Options`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, HSTS.
- API'de giriş doğrulama, gövde boyutu sınırı, rate limit. Admin uç noktalarında JWT + policy.
- Supabase advisors (güvenlik ve performans) uyarısı kalmamalı.

### 14.2 KVKK
- `/kvkk` aydınlatma metni ve `/gizlilik` sayfası (yer tutucu metin + `TODO(STARK): hukuk onayı`).
- Alt kısımda sade bilgilendirme bandı: "Bu site çerez kullanmaz; anonim ziyaret istatistikleri tutar. Ayrıntılar".
- İletişim formunda zorunlu açık rıza onay kutusu.
- IP saklanmaz, hash'ler günlük tuzla üretilir, ham olaylar 13 ay sonra silinir.

### 14.3 Performans hedefleri (mobil, Lighthouse)
- Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95, SEO = 100.
- LCP < 2.5 sn, CLS < 0.1, INP < 200 ms.
- GSAP eklentileri ve WebGL efektleri **tembel yüklenir** (`@defer` blokları + dinamik import).
- Görseller `NgOptimizedImage`, AVIF/WebP formatında.

### 14.4 Erişilebilirlik (WCAG 2.1 AA)
- Klavye ile tam gezinme, görünür odak halkası, "İçeriğe atla" bağlantısı.
- Renk kontrastı AA. Animasyonlar `prefers-reduced-motion`'a saygı gösterir.
- Dekoratif canvas/WebGL öğeleri `aria-hidden="true"`.
- Panel grafiklerinin yanında aynı veriyi veren erişilebilir tablolar.

---

## 15. Ortam değişkenleri

**apps/web** (`src/environments/*.ts`, build sırasında Vercel env'den doldurulur — hepsi **herkese açık** değerlerdir):
```
SUPABASE_URL=https://<ref>.supabase.co
SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SITE_URL=https://DOMAIN
```

**apps/api** (Vercel → stark-kod-api → Environment Variables — **gizli**):
```
DATABASE_URL=Host=aws-0-<region>.pooler.supabase.com;Port=6543;Database=postgres;Username=postgres.<ref>;Password=...;SSL Mode=Require;No Reset On Close=true;Max Auto Prepare=0;Maximum Pool Size=5
SUPABASE_URL=https://<ref>.supabase.co
SUPABASE_JWT_ISSUER=https://<ref>.supabase.co/auth/v1
SUPABASE_JWT_AUDIENCE=authenticated
ANALYTICS_STORE_BOTS=false
ASPNETCORE_ENVIRONMENT=Production
# İletişim e-postası (karar 0009) — SMTP_USERNAME/SMTP_PASSWORD yoksa kapalı
SMTP_USERNAME=starkkod36@gmail.com
SMTP_PASSWORD=<Gmail uygulama şifresi>
CONTACT_NOTIFY_TO=starkkod36@gmail.com   # isteğe bağlı, varsayılan SMTP_USERNAME
CONTACT_AUTOREPLY=true                  # isteğe bağlı
# isteğe bağlı: SMTP_HOST=smtp.gmail.com, SMTP_PORT=587, MAIL_FROM, MAIL_FROM_NAME=Stark Kod
```

---

## 16. Fazlar

### Ön Hazırlık (elle, Claude Code'dan önce)

**Hesaplar ve anahtarlar**
- [ ] **Supabase:** yeni proje oluştur (bölge: `eu-central-1` Frankfurt, Türkiye'ye yakın). Project ref, publishable key ve veritabanı şifresini not al.
- [x] ~~**Google Cloud:** Maps API anahtarı ve Map ID~~ — gerekmiyor (karar 0004).
- [ ] **Vercel:** hesap/takım. GitHub reposunu bağlamaya hazır ol.
- [ ] **GitHub:** boş `stark-kod` reposu.
- [ ] **21st.dev:** https://21st.dev/mcp adresinden API anahtarı al.

**Logo dosyaları:** Teslim edilen `stark-kod-logo-svg.zip` dosyasını aç. İçindeki SVG'leri (ve orijinal `stark-kod-logo-original.jpg`'yi) proje kökünde `assets-inbox/brand/` klasörüne koy. Faz 0'da Claude Code bunları `apps/web/public/brand/stark-kod/` altına taşıyacak.

**Yerel araçlar:** Node.js 22 LTS+, .NET 10 SDK, Supabase CLI, Vercel CLI, Git. Docker isteğe bağlıdır (yerel Supabase ve container testi için).

**Claude Code skill / MCP kurulumları** (Claude Code içinde çalıştır):
```bash
# UI/UX Pro Max
/plugin marketplace add nextlevelbuilder/ui-ux-pro-max-skill
/plugin install ui-ux-pro-max@ui-ux-pro-max-skill

# GSAP resmî skill'leri
/plugin marketplace add greensock/gsap-skills

# 21st.dev MCP (terminalde)
npx @21st-dev/cli@latest init --client claude
```
- **Lenis** ve **React Bits** skill'lerin varsa (ör. `lenis-smooth-scroll`, `react-bits`) onları da kur. Yoksa Claude Code resmî dokümanları kullanır: https://lenis.darkroom.engineering · https://reactbits.dev
- İsteğe bağlı: **Supabase MCP** ve **Vercel MCP**. Bunlarla Claude Code migration uygulayabilir ve deploy loglarını okuyabilir.
- Kurulumdan sonra Claude Code'u yeniden başlat ve `/plugin` ve `/mcp` ile her şeyin yüklendiğini kontrol et.

---

### Faz 0 — Proje iskeleti ve CLAUDE.md

**Amaç:** Monorepo, iki uygulamanın boş ama çalışan iskeleti, Supabase klasörü ve Claude Code'un kalıcı kuralları.

**Kapsam**
- `CLAUDE.md` (§17 içeriği), `README.md`, `.gitignore`, `.editorconfig`
- `apps/web`: Angular 22 (standalone, zoneless, SSR altyapısı + prerender, `outputMode: static`), Tailwind v4, spartan/ui kurulumu, ESLint + Prettier, Vitest
- `apps/api`: .NET 10 Minimal API, `GET /api/health`, OpenAPI + Scalar (yalnızca dev), xUnit test projesi
- `supabase/`: `supabase init`, boş migrations klasörü
- `.env.example` dosyaları
- Basit GitHub Actions CI (web: lint + test + build; api: build + test)

**Kabul kriterleri**
- [ ] `npm run start` (web) → `http://localhost:4200` açılır
- [ ] `dotnet run` (api) → `GET /api/health` 200 döner
- [ ] Web dev sunucusu `/api/*` isteklerini API'ye proxy'ler (`proxy.conf.json`)
- [ ] CI yeşil
- [ ] `CLAUDE.md` mevcut ve bu dosyaya referans veriyor

**🟢 Claude Code Promptu — Faz 0**
```
docs/PROJECT_SPEC.md dosyasını baştan sona oku. Bu projenin tek doğruluk kaynağı bu dosya.
Şimdi yalnızca FAZ 0'ı uygula (§16 Faz 0). Başka faza geçme.

Yapılacaklar:
1. §17'deki içerikle kökte CLAUDE.md oluştur.
2. §6'daki monorepo yapısını kur.
3. apps/web: en güncel Angular 22 ile standalone + zoneless + SSR/prerender (outputMode: static) bir uygulama oluştur.
   Tailwind CSS v4 ve spartan/ui kur. ESLint, Prettier ve Vitest ayarla. app.routes.server.ts'de
   kamuya açık rotalar Prerender, /panel/** Client olsun (şimdilik boş placeholder bileşenlerle).
   /api için proxy.conf.json ekle (hedef http://localhost:5080).
4. apps/api: .NET 10 Minimal API (StarkKod.Api) + xUnit test projesi. GET /api/health ekle.
   OpenAPI'yi yerleşik paketle, Scalar UI'ı yalnızca Development'ta aç. Kestrel'i PORT
   ortam değişkenine bağla (yoksa 5080). Endpoint'leri §6'daki klasör yapısına göre organize et.
5. supabase init çalıştır.
6. .gitignore, .editorconfig, apps/web ve apps/api için .env.example (§15'teki anahtarlarla, değerler boş).
7. .github/workflows/ci.yml: web (lint, test, build) ve api (build, test) işleri.
8. README.md: kurulum ve çalıştırma adımları.
9. assets-inbox/brand/ altındaki Stark Kod logo dosyalarını apps/web/public/brand/stark-kod/ altına taşı
   (dosya adlarını koru, §7.6). Bu dosyaları değiştirme.

Kurallar: Paket sürümlerini tahmin etme, @latest ile kur ve package.json'a yazılanı kullan.
İşin bitince kabul kriterlerini tek tek doğrula, komut çıktılarıyla raporla, sonra commit at:
"chore: faz 0 - proje iskeleti".
```

---

### Faz 1 — Tasarım sistemi, layout ve motion altyapısı

**Amaç:** Görsel dilin tamamı (token'lar, tipografi, bileşenler), Lenis + GSAP altyapısı ve port edilmiş React Bits efektleri. Henüz gerçek sayfa içeriği yok.

**Kapsam**
- **ui-ux-pro-max** ile tasarım sistemi: §7'deki yönü girdi olarak ver ve renk, tipografi ölçeği, boşluk, gölge, radius ve bileşen durumlarını üret → `src/styles/tokens.css` (Tailwind v4 `@theme`)
- Fontların self-host edilmesi ve Türkçe karakter kontrolü
- `core/motion/`: `SmoothScrollService` (Lenis; GSAP ticker ile senkron, `ScrollTrigger.update`; rota değişiminde başa kaydırma; panelde devre dışı; reduced-motion'da kapalı), `gsap.registerPlugin` tek noktadan, `gsap.matchMedia` ile reduced-motion yönetimi, yeniden kullanılabilir `[skReveal]` direktifi (ScrollTrigger ile fade/slide girişi)
- `layout/`: Header (kaydırınca küçülen), mobil tam ekran menü, Footer, PageShell
- `shared/ui/`: Button (primary/secondary/ghost), Badge, Card, SectionHeading, Container, Input/Textarea/Checkbox (spartan tabanlı)
- `shared/bits/`: §7.5 listesinden 4–6 bileşenin Angular portu (önerilen: bir WebGL arka plan, SplitText/BlurText, CountUp, SpotlightCard, Magnet, LogoLoop)
- `/_styleguide` rotası (yalnızca dev build'de): tüm token'lar, bileşenler ve efektler tek sayfada

**Kabul kriterleri**
- [ ] Styleguide sayfasında tüm bileşenler açık zeminde ve koyu bölümlerde doğru görünüyor
- [ ] Lenis akıcı çalışıyor, ScrollTrigger animasyonları Lenis ile senkron (titreme yok)
- [ ] `prefers-reduced-motion: reduce` açıkken animasyon yok, Lenis kapalı
- [ ] Prerender build'i hata vermiyor (tarayıcı API'leri yalnızca tarayıcıda çalışıyor)
- [ ] Port edilen her bileşende kaynak ve lisans yorumu var, `DestroyRef` ile temizlik yapılıyor (bellek sızıntısı yok)
- [ ] 21st `check` aracı ve ui-ux-pro-max ile yapılan UI incelemesinde kritik bulgu kalmadı

**🟢 Claude Code Promptu — Faz 1**
```
docs/PROJECT_SPEC.md dosyasını oku; özellikle §1 (kimlik ayrımı), §3, §4.1, §7 ve §14. Şimdi yalnızca FAZ 1'i uygula.

1. ui-ux-pro-max skill'ini kullan: §7'deki iki katmanlı marka yapısını girdi olarak ver.
   Stark Kod = kurumsal, modern, şık bir yazılım şirketi (ana kimlik). FTF = Stark Kod'un
   agritech + fintech ürünü (alt marka). İki katmanlı bir tasarım sistemi üret: çekirdek
   Stark Kod token'ları + data-brand="ftf" kapsamında devreye giren FTF vurgu token'ları.
   Önerilerimi körü körüne kopyalama; skill daha iyi bir öneri sunarsa gerekçesiyle uygula ve
   docs/decisions/design-system.md dosyasına yaz. Sonucu apps/web/src/styles/tokens.css içinde
   Tailwind v4 @theme token'ları olarak tanımla. İki kimlikte de WCAG AA kontrastını doğrula.
   Logodan ölçülen üç renk (#016299, #1D333E, #F8F4EB; §7.2) sabittir, değiştirme; skalaları bunlardan türet.
2. Fontları self-host et, Türkçe karakterleri (ğĞşŞıİçöü) tüm ağırlıklarda kontrol et.
   Başlık fontu logodaki geometrik, kalın yazıyla uyumlu olsun (§7.3).
2b. §7.6'ya göre logo altyapısını kur: <sk-logo variant="full|mark|wordmark" tone="light|dark"> bileşeni
   (public/brand/stark-kod SVG'lerini kullanır, alt metni "Stark Kod"), stark-kod-mark.svg'den favicon seti
   ve site.webmanifest. Header'da amblem + yatay yazı yerleşimini kur.
3. core/motion: Lenis + GSAP (ScrollTrigger, SplitText) altyapısını §7.4 ilkelerine göre kur.
   GSAP skill'lerini ve Lenis dokümantasyonunu takip et. Lenis'i gsap.ticker'a bağla,
   lagSmoothing(0) kullan, rota değişiminde lenis.scrollTo(0, {immediate:true}) çağır,
   /panel rotalarında Lenis'i durdur. Her şey yalnızca tarayıcıda çalışsın (afterNextRender / isPlatformBrowser).
   gsap.matchMedia ile reduced-motion desteği ekle. Yeniden kullanılabilir [skReveal] direktifi yaz.
4. 21st MCP ile navbar, mobil menü ve footer için 3'er referans bul, en uygununu seç ve
   Angular standalone + Tailwind + spartan/ui olarak PORT ET (React ekleme!). layout/ altına koy.
5. shared/ui temel bileşenlerini yaz (Button, Badge, Card, SectionHeading, Container, form alanları).
6. React Bits'ten §7.5 listesinden şu bileşenleri Angular'a port et: [bir WebGL arka plan: Silk
   veya Threads], SplitText (GSAP SplitText ile), CountUp, SpotlightCard, Magnet, LogoLoop.
   §4.1'deki dönüşüm kurallarını uygula: input() sinyalleri, viewChild, afterNextRender,
   DestroyRef ile temizlik, aria-hidden. Dosya başına kaynak bağlantısı ve MIT lisans notu ekle.
   Mobilde ve reduced-motion'da WebGL yerine statik gradient göster.
7. Yalnızca development build'de görünen /_styleguide sayfası oluştur; her bileşeni hem
   Stark Kod hem data-brand="ftf" kapsamında yan yana göster.

Bitince: npm run build ile prerender'ın geçtiğini göster, 21st check aracını değişen dosyalar
üzerinde çalıştır, bulguları düzelt ve kabul kriterlerini raporla. Commit: "feat: faz 1 - tasarım sistemi ve motion altyapısı".
```

---

### Faz 2 — Kurumsal sayfalar ve Google Maps

**Amaç:** §8'deki tüm kamuya açık sayfalar, harita, iletişim formu arayüzü ve SEO.

**Kapsam**
- Ana sayfa (§8.1, 11 bölüm), Hakkımızda, Ürünlerimiz, FTF ürün sayfası, İletişim, KVKK, Gizlilik, 404
- FTF'nin "Nasıl çalışır?" pinlenmiş ScrollTrigger hikâyesi (masaüstünde yatay, mobilde dikey)
- Konum (§9): statik konum kartı ve yol tarifi butonu (karar 0004; ilk sürümde Google Maps vardı)
- İletişim formu arayüzü: Angular Signal Forms ile doğrulama, honeypot, konu seçimi. FTF sayfasındaki "Demo Talep Et" butonu formu `FTF Demo Talebi` konusuyla açar. Gönderim Faz 3'te bağlanacak; şimdilik mock servis.
- `SeoService`, JSON-LD (Stark Kod için Organization + LocalBusiness; FTF sayfasında SoftwareApplication), sitemap.xml, robots.txt, OG görseli
- İçerik tek bir yerden yönetilsin: `features/public/content/*.ts` (`company.ts`, `products.ts`, `ftf.ts` …). Bu yapı ileride CMS'e geçişi kolaylaştırır. Tüm yer tutucular `TODO(STARK):` ile işaretli.
- Önemli CTA ve bağlantılara `data-track` öznitelikleri (ör. `hero-cta-explore-ftf`, `hero-cta-contact`, `nav-products`, `ftf-cta-demo`, `map-directions`)

**Kabul kriterleri**
- [ ] Her sayfada kimlik doğru: site Stark Kod'a ait, FTF "Bir Stark Kod ürünü" olarak sunuluyor (§1 kimlik ayrımı)
- [ ] Tüm sayfalar prerender ediliyor ve JavaScript kapalıyken de içerik görünüyor
- [x] Konum kartı ve Teknopark İstanbul yol tarifi bağlantısı var; üçüncü taraf script yüklenmiyor (karar 0004)
- [ ] Mobil (375px), tablet (768px) ve masaüstü (1440px) düzenleri kusursuz
- [ ] Klavye ile tüm site gezilebiliyor
- [ ] Lighthouse (mobil, yerel prod build): Performans ≥ 90, Erişilebilirlik ≥ 95, SEO = 100

**🟢 Claude Code Promptu — Faz 2**
```
docs/PROJECT_SPEC.md dosyasını oku; özellikle §1 (kimlik ayrımı), §8, §9, §10.1 (data-track kısmı) ve §14.
Faz 1'de kurulan token'ları, shared/ui ve shared/bits bileşenlerini kullan. Şimdi yalnızca FAZ 2'yi uygula.

ÖNEMLİ: Stark Kod şirkettir, Farm Technology And Finance (FTF) Stark Kod'un geliştirdiği bir
yazılım ürünüdür. Site Stark Kod'un kurumsal sitesidir ve FTF'yi amiral ürün olarak öne çıkarır.
Hiçbir metinde FTF'yi şirket gibi sunma.

1. Her bölüm için önce 21st MCP ile referans ara (hero, product showcase, feature grid, stats,
   timeline/story, product page, contact section, CTA band). En iyi 2-3 seçeneği show ile bana göster,
   seçimimi bekle, sonra seçileni Angular'a port et. Hepsini aynı anda gösterme; bölüm bölüm ilerle.
2. Ana sayfayı §8.1'deki 11 bölümle kur. Hero Stark Kod'u anlatsın; FTF vitrini, modülleri ve
   "Tarladan Finansa" bölümü data-brand="ftf" kapsamında olsun. Hero başlığı SplitText ile, bölüm
   girişleri [skReveal] ile anime olsun. "Tarladan Finansa" bölümünü ScrollTrigger pin + yatay
   ilerleme ile yap (mobilde dikey kartlar, reduced-motion'da statik).
3. Hakkımızda (Stark Kod), Ürünlerimiz (/urunler; yeni ürün eklemek products.ts'e tek kayıt
   eklemek kadar kolay olsun), FTF ürün sayfası (§8.2'deki 8 bölüm), İletişim, KVKK, Gizlilik ve
   404 sayfalarını yaz. Metinleri features/public/content/ altında topla; bilinmeyen her bilgiyi
   "TODO(STARK):" ile işaretle.
4. İletişim sayfasına §9'a uygun Google Maps ekle (@angular/google-maps, Advanced Marker, Map ID,
   IntersectionObserver ile tembel yükleme, cooperative gesture, data-lenis-prevent, yol tarifi linki).
   Koordinatları environment'tan oku.
5. İletişim formunu Signal Forms ile yaz (honeypot + KVKK onayı). Gönderim şimdilik mock servis olsun.
6. SeoService, JSON-LD, sitemap.xml, robots.txt (panel hariç) ve OG etiketlerini ekle.
7. Önemli CTA'lara ve linklere anlamlı data-track değerleri ver.

Bitince: prod build al, Playwright ile 375/768/1440 genişliklerde tüm sayfaların ekran
görüntüsünü çek ve incele, sorunları düzelt. ui-ux-pro-max ile UX/a11y incelemesi yap.
Lighthouse skorlarını raporla. Commit: "feat: faz 2 - kurumsal sayfalar ve harita".
```

> **Karar (2026-12-20):** Referans seçimini Claude yapar ve raporlar; Google Maps değerleri gelene kadar statik yedek kart kullanılır. Bkz. `docs/decisions/0003-faz2-kararlari.md`.

---

### Faz 3 — Supabase şeması, .NET API ve ziyaretçi izleme

**Amaç:** Analitik verinin toplanması uçtan uca çalışsın: tarayıcı → API → Supabase. İletişim formu gerçek API'ye bağlansın.

**Kapsam**
- `supabase/migrations/`: §11 şeması. Uzak projeye uygulanır (Supabase MCP veya `supabase db push`).
- `apps/api`:
  - `NpgsqlDataSource` (§12.3 ayarlarıyla), Dapper
  - `SaltProvider` (günün tuzunu DB'den okur, yoksa kriptografik rastgele üretir; bellekte önbellekler), `VisitorHasher`, `UserAgentParser` (hafif bir NuGet paketi veya basit ayrıştırıcı), `BotFilter`
  - `POST /api/collect` (§12.1 tüm kurallarıyla), `POST /api/contact`, `GET /api/health` (DB kontrolüyle)
  - Rate limiting, gövde boyutu sınırı, ProblemDetails, yapılandırılmış loglama
  - xUnit testleri: hasher, bot filtresi, olay doğrulama, collect endpoint (Testcontainers veya ayrı test veritabanı)
- `apps/web/core/analytics/`: `AnalyticsService` (§10.1 yaşam döngüsü), olay kuyruğu + toplu gönderim, `sendBeacon` ile `session_end`, heartbeat, global tıklama dinleyicisi, `/panel` hariç tutma, yalnızca tarayıcı
- KVKK bilgilendirme bandı (çerezsiz olduğu için onay değil, bilgilendirme)
- İletişim formunun `/api/contact`'a bağlanması

**Kabul kriterleri**
- [ ] Siteyi gezince `analytics_sessions` ve `analytics_events` tablolarına doğru satırlar düşüyor
- [ ] Sekme kapanınca oturum `pagehide` ile kapanıyor. Sekme 30 dk boşta kalınca pg_cron ile `timeout` oluyor
- [ ] Veritabanında hiçbir yerde ham IP yok
- [ ] Bot User-Agent'ı ile yapılan istekler sayılmıyor
- [ ] Ağ hatası veya engellenmiş `/api/collect` sitenin çalışmasını hiç etkilemiyor (sessizce yutulur)
- [ ] API testleri yeşil. Supabase advisors'da güvenlik uyarısı yok

**🟢 Claude Code Promptu — Faz 3**
```
docs/PROJECT_SPEC.md dosyasını oku; özellikle §4.3, §4.4, §10, §11, §12.1, §12.3 ve §14.1-14.2.
Şimdi yalnızca FAZ 3'ü uygula.

1. §11'deki SQL'i supabase/migrations altında migration olarak oluştur. Uzak Supabase projesine
   uygulamadan ÖNCE bana sor. Uyguladıktan sonra Supabase advisors'ı çalıştır ve uyarıları düzelt.
2. apps/api içinde §12.3'e uygun NpgsqlDataSource + Dapper altyapısını kur.
3. Analytics/ altında SaltProvider, VisitorHasher (SHA256, hex), UserAgentParser, BotFilter yaz.
   IP sadece bellekte, sadece hash için kullanılsın; log'lara da yazılmasın.
4. POST /api/collect'i §12.1'deki sözleşmeyle birebir uygula: text/plain + application/json
   kabul et, 16KB ve 25 olay sınırı koy, her zaman 204 dön, sunucu saatini kullan, session_start
   için upsert yap, sayaçları atomik güncelle (tek SQL ile), exit_path'i güncelle.
   Yerleşik rate limiter ekle. POST /api/contact'ı doğrulama + honeypot + rate limit ile yaz.
5. xUnit testlerini yaz ve çalıştır.
6. apps/web/core/analytics altında AnalyticsService'i §10.1'e göre yaz: sessionStorage'da sk_sid,
   NavigationEnd'de pageview, document seviyesinde tek click dinleyicisi (data-track öncelikli,
   form değerlerini asla alma, metni 80 karakterle sınırla), 15 sn heartbeat (yalnızca sekme
   görünürken), 5 sn veya 10 olayda bir toplu gönderim, pagehide/visibilitychange'de sendBeacon,
   /panel rotalarını izleme, yalnızca tarayıcıda çalış, tüm hataları sessizce yut.
7. Altta KVKK bilgilendirme bandını ekle (§14.2). İletişim formunu /api/contact'a bağla.

Bitince: web + api'yi birlikte çalıştır, Playwright ile 3 sayfa gez, 2 tıklama yap, sekmeyi
kapat. Ardından veritabanında oluşan satırları SQL ile göster. Commit: "feat: faz 3 - analitik toplama ve API".
```

---

### Faz 4 — Yönetici girişi ve analitik paneli

**Amaç:** §13'teki panel: giriş, korumalı rotalar, metrik API'leri ve görselleştirme.

**Kapsam**
- API: Supabase JWT doğrulama (JWKS), `admin` policy (`admin_users` kontrolü), §12.2'deki tüm uç noktalar. Metrik SQL'leri §10 tanımlarıyla birebir uyumlu, saat dilimi `Europe/Istanbul`. Bu SQL'ler için testler yazılır.
- Web: supabase-js ile `AuthService` (signals), `authGuard`, Bearer token ekleyen HTTP interceptor (yalnızca `/api/admin/*` için), `/panel/giris`, `/panel`, `/panel/sayfalar`, `/panel/tiklamalar`, `/panel/mesajlar`
- Panel bileşenleri: tarih aralığı seçici, canlı kart (15 sn polling, sekme gizliyken durur), KPI kartları (önceki döneme göre % fark + sparkline), ECharts zaman serisi, tablolar, dağılım grafikleri, iletişim mesajları listesi
- Boş durumlar, skeleton'lar, hata durumları, açık/koyu tema
- İlk yönetici kullanıcıyı ekleme talimatı (README'ye: Supabase'de kullanıcı davet et + `admin_users`'a ekleyen SQL)
- **dataviz** prensipleri: tutarlı renk paleti, okunabilir eksenler, tabular rakamlar

**Kabul kriterleri**
- [x] Giriş yapmamış kullanıcı `/panel`'e giremiyor. `admin_users`'ta olmayan kullanıcı 403 alıyor
- [x] KPI'lar veritabanında elle çalıştırılan SQL sonuçlarıyla birebir aynı
- [x] "Şu an sitede" sayısı, başka bir tarayıcıdan siteye girildiğinde 15 sn içinde artıyor, sekme kapanınca azalıyor
- [x] Tarih aralığı değişince tüm kartlar ve grafikler tutarlı şekilde güncelleniyor
- [x] Panel mobilde kullanılabilir. Panel sayfaları `noindex` ve analitik izleme dışında

> **Durum (2026-12-20): Tamamlandı** — commit `23e2cf3`. Kabul kriterleri yerel Supabase + seed verisiyle
> doğrulandı (API testleri 86/86, KPI'lar elle SQL ile birebir). Giriş akışı ve ekran görüntüleri Playwright yerine
> uygulama içi tarayıcıda elle doğrulandı; Playwright bilinçli olarak eklenmedi (karar 0006).

**🟢 Claude Code Promptu — Faz 4**
```
docs/PROJECT_SPEC.md dosyasını oku; özellikle §10, §12.2 ve §13. Şimdi yalnızca FAZ 4'ü uygula.

1. API: Supabase JWT doğrulamasını JWKS üzerinden kur (issuer/audience env'den). admin_users
   tablosunu kontrol eden "admin" authorization policy'si yaz (kısa süreli bellek önbelleğiyle).
   §12.2'deki tüm uç noktaları yaz. Metrik SQL'lerini §10'daki tanımlara BİREBİR uydur,
   Europe/Istanbul saat dilimini kullan, bot satırlarını hariç tut. overview için önceki eşit
   uzunluktaki döneme göre % farkları hesapla. Her metrik sorgusu için test yaz.
2. Web: supabase-js ile signal tabanlı AuthService, authGuard, yalnızca /api/admin/* isteklerine
   Bearer token ekleyen interceptor yaz. /panel/giris sayfasında kayıt seçeneği olmasın.
3. Panel arayüzü için önce 21st MCP ile dashboard KPI kartı, tarih aralığı seçici ve tablo
   referansları bul. Seçenekleri show ile bana göster, seçtiğimi Angular'a port et.
   dataviz ilkelerini uygula. Grafikler için ngx-echarts kullan ve tema token'larını ECharts'a aktar.
4. §13.2'deki düzeni kur: canlı kart (15 sn polling, document.hidden iken dur), 8 KPI kartı,
   metrik seçilebilir zaman serisi + "Giriş vs Çıkış" görünümü, tablolar, dağılımlar,
   iletişim mesajları (okundu işaretleme). Skeleton, boş ve hata durumlarını da ekle.
5. Panelde Lenis ve analitik izleme kapalı olsun, noindex meta ekle.
6. README'ye ilk yöneticiyi ekleme adımlarını yaz.

Bitince: test verisi üreten bir seed script'i (supabase/seed.sql, yalnızca local/dev için) ile
paneli doldur. Playwright ile giriş akışını ve panelin ekran görüntülerini al. KPI'ları elle
çalıştırdığın SQL ile karşılaştırıp raporla. Commit: "feat: faz 4 - yönetici paneli".
```

---

### Faz 5 — Vercel'e dağıtım, sertleştirme ve yayın

**Amaç:** Her iki uygulama da Vercel'de, alan adıyla, güvenli ve hızlı biçimde yayında olsun.

**Kapsam**
- `apps/api/Dockerfile.vercel` + Vercel container yapılandırması (§4.2'deki rehbere göre). Vercel projesi: `stark-kod-api`, root `apps/api`.
- `apps/web/vercel.json`: `/api/:path*` → API projesine rewrite, panel için SPA fallback (`/panel/:path*` → CSR index dosyası), güvenlik başlıkları (§14.1), statik varlıklar için uzun süreli önbellek. Vercel projesi: `stark-kod-web`, root `apps/web`.
- Ortam değişkenleri (§15): Production + Preview ayrımı
- Alan adı bağlama, HTTPS, `www` → kök yönlendirmesi
- Supabase Auth: Site URL ve Redirect URL'lerinin prod alan adına göre ayarlanması
- Playwright E2E testlerinin CI'da preview URL'ine karşı çalışması
- Yayın öncesi kontrol listesi: Lighthouse, a11y, güvenlik başlıkları (securityheaders.com), 404, sitemap, OG önizlemesi, KVKK metinleri, tüm `TODO(STARK)` işaretlerinin kapatılması

**Kabul kriterleri**
- [x] `https://DOMAIN` açılıyor, tüm sayfalar prerender edilmiş hâliyle geliyor (şimdilik `stark-kod-web.vercel.app`, karar 0007)
- [x] `https://DOMAIN/api/health` → `ok` (rewrite + container çalışıyor)
- [x] Prod'da analitik veri akıyor, panel prod verisini gösteriyor
- [x] Lighthouse (mobil, prod): §14.3 hedefleri karşılanıyor
- [x] Repoda hiçbir gizli anahtar yok (`git log` taraması dahil)
- [x] `TODO(STARK)` sayısı 0 veya kalanlar bilinçli olarak listelenmiş (karar 0007)

> Faz 5 tamamlandı (2026-12-20). Alan adı bağlama ve `www` yönlendirmesi alan adı alınınca yapılacak; ayrıntılar `docs/decisions/0007-faz5-kararlari.md`.

**🟢 Claude Code Promptu — Faz 5**
```
docs/PROJECT_SPEC.md dosyasını oku; özellikle §4.2, §4.3, §14 ve §15. Şimdi yalnızca FAZ 5'i uygula.

1. https://vercel.com/kb/guide/dot-net-asp-net-on-vercel-with-docker rehberini oku ve apps/api için
   Dockerfile.vercel ile container yapılandırmasını birebir uygula (iki aşamalı build, .NET 10 SDK →
   aspnet runtime, PORT'a bağlanma, dosya sistemine yazmama). Yerelde docker build ile doğrula.
2. apps/web/vercel.json: /api/:path* rewrite'ını API projesinin prod URL'ine yönlendir.
   /panel için CSR fallback ekle. §14.1'deki güvenlik başlıklarını ekle; CSP'de
   Supabase ve kendi alan adımıza izin ver. Hash'li statik dosyalar için immutable cache ayarla.
3. Vercel'de iki proje oluşturmak, env değişkeni girmek, alan adı bağlamak ve prod deploy
   gibi dış sistemleri değiştiren HER adımdan önce bana ne yapacağını söyle ve onayımı bekle.
   Vercel MCP varsa onu kullan, yoksa bana Vercel CLI komutlarını ver.
4. Supabase Auth redirect URL'leri için yapmam gerekenleri
   adım adım listele.
5. CI'a preview deploy'a karşı Playwright E2E işini ekle.
6. Yayın öncesi kontrol listesini (§16 Faz 5 kapsamı) çalıştır: Lighthouse, güvenlik başlıkları,
   sitemap/robots, OG, 404, gizli anahtar taraması ve TODO(STARK) listesi. Sonuçları tablo olarak raporla.
Commit: "chore: faz 5 - vercel dağıtımı ve yayın".
```

---

### Faz 6 — Sonraki adımlar (isteğe bağlı)

- **FTF uygulamasına geçiş:** FTF'nin kendi web uygulaması yayına girince ürün sayfasına "Uygulamaya Giriş" bağlantısı ve ürün durumu rozeti (beta / yayında)
- **Yeni ürünler:** `/urunler` altında yeni ürün sayfaları (`products.ts`'e kayıt + ürün sayfası şablonu)
- **İngilizce dil desteği:** `/en/...` rotaları, `hreflang` — yapıldı: kütüphanesiz, sinyal tabanlı `LangService` + içerikte `Localized<T>` (karar 0013)
- ~~**İletişim formu e-posta bildirimi** (Resend / SMTP) ve otomatik yanıt~~ — yapıldı (karar 0009, Gmail SMTP)
- **Basit içerik yönetimi:** metinleri ve haberleri Supabase tablosundan okuyup build sırasında prerender etmek
- **Blog / Haberler** bölümü — yapıldı: `/haberler`, içerik `news.ts` (karar 0011)
- **Panel geliştirmeleri:** CSV dışa aktarma, haftalık özet e-postası, hedef/dönüşüm tanımları (ör. "iletişim formu gönderildi"), `analytics_daily` özet tablosu — CSV ve dönüşüm hedefi yapıldı; haftalık e-posta ve `analytics_daily` ertelendi (karar 0010)
- **Uptime izleme** ve hata takibi (Sentry vb.) — uptime GitHub Actions ile yapıldı (karar 0012); hata takibi Sentry ile yapıldı (karar 0014)

---

## 17. CLAUDE.md içeriği (Faz 0'da kökte oluşturulacak)

```markdown
# Stark Kod — Claude Code Kuralları

## Kimlik (her zaman geçerli)
- Stark Kod = şirket ve sitenin sahibi (logo, iletişim, harita, KVKK veri sorumlusu, telif).
- Farm Technology And Finance (FTF) = Stark Kod'un geliştirdiği yazılım ürünü. Sitede
  amiral ürün olarak ve "Bir Stark Kod ürünü" ifadesiyle sunulur; asla şirket gibi anlatılmaz.
- FTF bölümleri data-brand="ftf" kapsamında, ürün vurgu renkleriyle görünür.

## Kaynak
- Tek doğruluk kaynağı: docs/PROJECT_SPEC.md. Her oturumda ilgili bölümleri oku.
- Spesifikasyonla çelişen bir şey yapman gerekirse dur, bana sor; onaylanırsa önce spec'i güncelle.

## Çalışma biçimi
- Yalnızca istenen fazı uygula; sonraki faza kendiliğinden geçme.
- Büyük işlerde önce plan sun. Dış sistemleri değiştiren adımlardan (Supabase'e migration uygulama,
  Vercel proje/env/domain/deploy, paket yayınlama) ÖNCE onay al.
- Paket sürümlerini tahmin etme; kur, sonra package.json / .csproj'daki gerçek sürümü kullan.
- Bir faz bitince kabul kriterlerini komut çıktılarıyla doğrula, sonra conventional commit at.

## Frontend (apps/web)
- Angular 22: standalone, signals, zoneless, @if/@for/@defer, inject(), input()/output().
  NgModule, *ngIf, constructor injection kullanma.
- React EKLEME. 21st.dev ve React Bits kaynakları Angular'a port edilir (spec §4.1).
- Stil: Tailwind v4 + tokens.css. Rastgele hex/px değer yazma, token kullan.
- Tarayıcı API'si (window, document, GSAP, Lenis, WebGL, Maps) yalnızca afterNextRender
  veya isPlatformBrowser içinde. Prerender build'i asla kırılmamalı.
- Her animasyon prefers-reduced-motion'a saygı göstermeli; sadece transform/opacity anime et.
- GSAP/ScrollTrigger örneklerini ve Lenis'i DestroyRef ile temizle.
- Bilinmeyen içerik: "TODO(STARK): ..." ile işaretle, uydurma iletişim bilgisi yazma.

## Backend (apps/api)
- .NET 10 Minimal API, endpoint'ler Endpoints/ altında MapGroup ile.
- Npgsql + Dapper; şema yalnızca supabase/migrations'da. EF migration kullanma.
- Ham IP'yi asla saklama veya loglama. Gizli değerler yalnızca env'den.
- Hatalar ProblemDetails; /api/collect her zaman 204.

## Komutlar
- Web: cd apps/web && npm run start | npm run build | npm test
- API: cd apps/api && dotnet run --project src/StarkKod.Api | dotnet test
- DB: supabase migration new <ad> | supabase db push (onay alarak)

## Kalite
- UI değişikliklerinden sonra 21st check ve ui-ux-pro-max ile inceleme yap.
- Hedefler: Lighthouse mobil Perf ≥ 90, A11y ≥ 95, SEO 100; WCAG 2.1 AA.
```

---

## 18. Faydalı kaynaklar

- Angular: https://angular.dev · Angular Google Maps: https://github.com/angular/components/tree/main/src/google-maps
- spartan/ui: https://spartan.ng
- GSAP: https://gsap.com/docs · GSAP skill'leri: https://github.com/greensock/gsap-skills
- Lenis: https://lenis.darkroom.engineering
- React Bits: https://reactbits.dev
- 21st MCP: https://21st.dev/mcp
- UI/UX Pro Max: https://github.com/nextlevelbuilder/ui-ux-pro-max-skill
- Supabase: https://supabase.com/docs · Supabase pg_cron: https://supabase.com/docs/guides/database/extensions/pg_cron
- .NET 10 / ASP.NET Core: https://learn.microsoft.com/aspnet/core
- Vercel'de .NET (Docker): https://vercel.com/kb/guide/dot-net-asp-net-on-vercel-with-docker
- Google Maps Map ID ve bulut stili: https://developers.google.com/maps/documentation/javascript/cloud-customization
