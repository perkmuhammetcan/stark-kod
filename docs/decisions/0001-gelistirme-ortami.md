# 0001 — Geliştirme ortamı ve araç kararları

- **Tarih:** 2026-12-20
- **Durum:** Kabul edildi
- **İlgili spec bölümleri:** §3, §6, §16 (Ön Hazırlık, Faz 0)

Bu kayıt, `PROJECT_SPEC.md`'yi tamamlayan ve proje başlangıcında birlikte alınan kararları içerir.

## Kararlar

1. **Git:** Repo `main` dalıyla başlatıldı. GitHub reposu henüz açılmadı; push en sona bırakıldı. Faz 0'daki "CI yeşil" kriteri, CI adımlarının yerelde aynı sırayla çalıştırılmasıyla doğrulanır; gerçek CI kontrolü ilk push'ta yapılır.
2. **Supabase:**
   - Supabase CLI global kurulmaz; `npx supabase` kullanılır.
   - Geliştirme **yerel Supabase stack'i** (`npx supabase start`, Docker) ile yapılır.
   - API entegrasyon testleri Testcontainers (PostgreSQL) ile çalışır.
   - Uzak Supabase projesine migration **yalnızca onayla** uygulanır.
3. **spartan/ui yedek planı:** spartan/ui Angular 22 ile uyumsuz çıkarsa Angular sürümü düşürülmez. Bunun yerine spartan'ın dayandığı katman (Angular CDK + Tailwind) doğrudan kullanılır ve temel bileşenler projede yazılır. Kurulum sonucu aşağıdaki "Faz 0 notları" bölümüne yazılır.
4. **Monorepo aracı yok:** Nx / Turborepo kullanılmaz. `apps/web` (npm) ve `apps/api` (dotnet) bağımsızdır; kökteki `package.json` yalnızca kolaylık script'leri içerir.
5. **FTF logosu:** FTF'nin ayrı bir logosu yok. Faz 1'de geçici, tipografik bir "FTF" wordmark'ı tasarlanır (`TODO(STARK): FTF ürün logosu`).
6. **Logo önizlemesi:** Teslim paketindeki `onizleme.png` siteye ait değildir; `docs/brand/` altında referans olarak tutulur.

## Faz 0 notları

Kurulan sürümler (2026-12-20):

| Bileşen | Sürüm |
|---|---|
| Angular / CLI | 22.3 / 22.3.2 |
| TypeScript | 6.0 |
| Tailwind CSS | 4.1 (`ng new --style tailwind`, PostCSS) |
| spartan/ui (`@spartan-ng/brain`, `@spartan-ng/cli`) | 1.11.3 — Angular `>=21 <23` desteği var, **yedek plana gerek kalmadı**. `init` ile `slate` teması kuruldu; Faz 1'de Stark Kod token'larıyla değiştirilecek. |
| Vitest | 5.x (Angular `unit-test` builder) |
| ESLint / angular-eslint | 10.x / 22.8 |
| .NET SDK | 10.0.401 (`global.json`: 10.0.100, `latestFeature`) |
| Scalar.AspNetCore | 3.6.0 |
| xUnit | v3 (`xunit.v3` 4.0.4), Microsoft.Testing.Platform çalıştırıcısı |
| Supabase CLI | 3.7.0 (npx) |

Spec'ten küçük sapmalar:

- **`supabase/config.toml` → `supabase/config.jsonc`:** Supabase CLI 3.x artık JSONC yapılandırma üretiyor. İşlev aynı.
- **Çözüm dosyası:** .NET 10 varsayılanı `.slnx`. Spec'e uymak için `StarkKod.sln` biçimi seçildi.
- **Test çalıştırıcısı:** .NET 10 SDK, xUnit v3 için VSTest'i desteklemiyor. `global.json` içinde `test.runner = Microsoft.Testing.Platform` ayarlandı. Komut: `dotnet test --solution StarkKod.sln`.
- **`Microsoft.AspNetCore.Mvc.Testing`:** En son sürümü .NET 11'i hedeflediği için diğer ASP.NET paketleriyle aynı 10.0.12 sürümüne sabitlendi.
- **SSR sunucusu (`server.ts`, Express) kaldırıldı:** `outputMode: static` ile Node sunucusu üretilmiyor. Prerender ve `/panel` için CSR çıktısı (`index.csr.html`) build sırasında oluşur.
- **Bileşen öneki `sk`:** Spec'teki `<sk-logo>` ve `[skReveal]` adlarıyla uyum için `angular.json` ve ESLint öneki `sk` yapıldı.
- **npm 11 install-script engeli:** npm 11, onaylanmamış paketlerin install script'lerini çalıştırmıyor (`esbuild`, `lmdb`, `msgpackr-extract`, `@parcel/watcher`, `nx`). Hazır derlenmiş ikili dosyaları olduğu için build ve testler bu script'ler olmadan çalışıyor; script'ler onaylanmadı.
- **404 prerender'ı:** `**` rotası henüz statik bir `404.html` üretmiyor. Faz 2'de (404 sayfası) ve Faz 5'te (Vercel yapılandırması) ele alınacak.
