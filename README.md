# Stark Kod — Kurumsal Web Sitesi

Stark Kod'un kurumsal sitesi ve amiral ürünü **Farm Technology And Finance (FTF)** vitrini, ayrıca Stark Kod'a özel ziyaretçi analitiği paneli.

- Şartname (tek doğruluk kaynağı): [docs/PROJECT_SPEC.md](docs/PROJECT_SPEC.md)
- Ek kararlar: [docs/decisions/](docs/decisions/)
- Claude Code kuralları: [CLAUDE.md](CLAUDE.md)

## Yapı

| Klasör | İçerik |
|---|---|
| `apps/web` | Angular 22 (standalone, zoneless, prerender + CSR panel), Tailwind v4, spartan/ui |
| `apps/api` | .NET 10 Minimal API (`StarkKod.Api`) + xUnit v3 testleri |
| `supabase` | Supabase CLI yapılandırması (`config.jsonc`) ve SQL migration'ları |
| `e2e` | Playwright uçtan uca testleri (reduced-motion, mobil menü) |
| `.github/workflows` | CI (web: lint · format · kontrast · test · build; e2e; api: build · test) |

## Gereksinimler

- Node.js 24+ ve npm 11+
- .NET 10 SDK (`apps/api/global.json` sürümü sabitler)
- Docker (yerel Supabase için, Faz 3'ten itibaren)
- Supabase CLI global kurulmaz, `npx supabase` kullanılır.

## Kurulum

```bash
npm --prefix apps/web ci
dotnet restore apps/api/StarkKod.sln
```

Ortam değişkenleri için `apps/web/.env.example` ve `apps/api/.env.example` dosyalarına bakın. Gerçek değerler **asla** repoya girmez.

## Çalıştırma

İki terminalde:

```bash
# 1) API → http://localhost:5080  (Scalar arayüzü: http://localhost:5080/scalar, yalnızca Development)
dotnet run --project apps/api/src/StarkKod.Api

# 2) Web → http://localhost:4200  (/api/* istekleri proxy.conf.json ile API'ye gider)
npm --prefix apps/web run start
```

Kökteki `package.json` aynı komutların kısayollarını içerir: `npm run api:start`, `npm run web:start` vb.

## Test ve build

```bash
# Web
npm --prefix apps/web run lint
npm --prefix apps/web run test:ci
npm --prefix apps/web run check:contrast  # tokens.css WCAG AA kontrast tablosu
npm --prefix apps/web run build        # çıktı: apps/web/dist/web/browser (prerender edilmiş statik dosyalar)

# Uçtan uca (ilk seferde: npm --prefix e2e ci && npm --prefix e2e run install-browsers)
npm --prefix e2e test                  # dev sunucusunu kendisi başlatır (çalışıyorsa yeniden kullanır)

# API
cd apps/api && dotnet test --solution StarkKod.sln
```

## Tasarım sistemi

- Token'lar: `apps/web/src/styles/tokens.css` — kararlar ve kontrast tablosu: `docs/decisions/design-system.md`
- Styleguide (yalnızca dev build): `npm run web:start` → http://localhost:4200/_styleguide
- Favicon seti logodan üretilir: `npm --prefix apps/web run brand:favicons`
- Paylaşım görseli (1200×630): `npm --prefix apps/web run brand:og` · Türkçe font alt kümeleri: `npm --prefix apps/web run brand:fonts`
- `npm run build` sonrası `scripts/postbuild.mjs`: sitemap.xml, robots.txt (`SITE_URL`), 404.html ve satır içi CSS
- Google Maps için `apps/web/.env`: `GOOGLE_MAPS_API_KEY`, `GOOGLE_MAPS_MAP_ID`, `COMPANY_LAT`, `COMPANY_LNG` (boşsa statik konum kartı)

## Veritabanı (yerel)

```bash
npx supabase start                     # Docker ile yerel Supabase stack'i
npx supabase migration new <ad>        # yeni migration
npx supabase db push                   # uzak projeye uygulama — yalnızca onayla
```

## Yönetici paneli (`/panel`)

Analitik paneli Supabase Auth ile korunur (spec §13). **Kayıt ol seçeneği yoktur**: yöneticiler Supabase'den
davet edilir ve `public.admin_users` tablosuna eklenir. Giriş yapıp tabloda olmayan kullanıcı "Yetkiniz yok" görür
(API `403`).

### İlk yöneticiyi ekleme (canlı Supabase projesi)

1. Supabase Dashboard → **Authentication → Users → Invite user**: yöneticinin e-postasını girin. Gelen davet
   e-postasından şifresini belirler. (Davet bağlantısı Authentication → URL Configuration'daki Site URL'ye döner;
   bunu canlı alan adı olarak ayarlayın.)
2. Önerilen: **Authentication → Sign In / Providers → "Allow new users to sign up"** kapalı olsun; böylece
   yalnızca davet edilenler hesap açabilir.
3. **SQL Editor**'de kullanıcıyı yönetici yapın:

   ```sql
   insert into public.admin_users (user_id)
   select id from auth.users where email = 'yonetici@ornek.com'
   on conflict do nothing;
   ```

4. `/panel/giris` adresinden giriş yapın. Yetki kaldırmak için:
   `delete from public.admin_users where user_id = (select id from auth.users where email = 'yonetici@ornek.com');`
   API yetki sonucunu en fazla 60 sn önbellekte tutar; değişiklik bu süre içinde etkinleşir.

### Paneli yerelde çalıştırma (test verisiyle)

```powershell
npx supabase start                     # ilk seferde Docker imajları iner
npx supabase db reset                  # migration + supabase/seed.sql (yalnızca yerel!)
npx supabase status                    # API URL ve Publishable key
```

`apps/web/.env`: `SUPABASE_URL=http://127.0.0.1:54321` ve `SUPABASE_PUBLISHABLE_KEY=<status çıktısındaki publishable key>`.
API'yi yerel veritabanı ve yerel Auth ile başlatın (ortam değişkenleri user-secrets'ı ezer):

```powershell
$env:DATABASE_URL = "Host=127.0.0.1;Port=54322;Database=postgres;Username=postgres;Password=postgres"
$env:SUPABASE_JWT_ISSUER = "http://127.0.0.1:54321/auth/v1"
dotnet run --project apps/api/src/StarkKod.Api
```

Seed'deki test hesapları ve şifresi `supabase/seed.sql` dosyasının başında yazılıdır
(`admin@stark-kod.test` yönetici, `uye@stark-kod.test` yönetici değil → 403 ekranı).

## Fazlar

Proje, [şartnamedeki](docs/PROJECT_SPEC.md#16-fazlar) fazlara göre ilerler. Durum:

- [x] Faz 0 — Proje iskeleti
- [x] Faz 1 — Tasarım sistemi, layout ve motion altyapısı
- [x] Faz 2 — Kurumsal sayfalar ve Google Maps
- [x] Faz 3 — Supabase şeması, .NET API ve ziyaretçi izleme
- [x] Faz 4 — Yönetici girişi ve analitik paneli
- [x] Faz 5 — Vercel'e dağıtım ve yayın (https://stark-kod-web.vercel.app)
