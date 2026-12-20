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
| `.github/workflows` | CI (web: lint · format · test · build; api: build · test) |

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
npm --prefix apps/web run build        # çıktı: apps/web/dist/web/browser (prerender edilmiş statik dosyalar)

# API
cd apps/api && dotnet test --solution StarkKod.sln
```

## Veritabanı (yerel)

```bash
npx supabase start                     # Docker ile yerel Supabase stack'i
npx supabase migration new <ad>        # yeni migration
npx supabase db push                   # uzak projeye uygulama — yalnızca onayla
```

## Fazlar

Proje, [şartnamedeki](docs/PROJECT_SPEC.md#16-fazlar) fazlara göre ilerler. Durum:

- [x] Faz 0 — Proje iskeleti
- [ ] Faz 1 — Tasarım sistemi, layout ve motion altyapısı
- [ ] Faz 2 — Kurumsal sayfalar ve Google Maps
- [ ] Faz 3 — Supabase şeması, .NET API ve ziyaretçi izleme
- [ ] Faz 4 — Yönetici girişi ve analitik paneli
- [ ] Faz 5 — Vercel'e dağıtım ve yayın
