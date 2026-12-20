# Stark Kod — Claude Code Kuralları

## Kimlik (her zaman geçerli)
- Stark Kod = şirket ve sitenin sahibi (logo, iletişim, harita, KVKK veri sorumlusu, telif).
- Farm Technology And Finance (FTF) = Stark Kod'un geliştirdiği yazılım ürünü. Sitede
  amiral ürün olarak ve "Bir Stark Kod ürünü" ifadesiyle sunulur; asla şirket gibi anlatılmaz.
- FTF bölümleri data-brand="ftf" kapsamında, ürün vurgu renkleriyle görünür.

## Kaynak
- Tek doğruluk kaynağı: docs/PROJECT_SPEC.md. Her oturumda ilgili bölümleri oku.
- Alınmış ek kararlar: docs/decisions/ (spec ile birlikte okunur).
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
- API: cd apps/api && dotnet run --project src/StarkKod.Api | dotnet test --solution StarkKod.sln
- DB: npx supabase migration new <ad> | npx supabase start (yerel, Docker) | npx supabase db push (onay alarak)

## Kalite
- UI değişikliklerinden sonra 21st check ve ui-ux-pro-max ile inceleme yap.
- Hedefler: Lighthouse mobil Perf ≥ 90, A11y ≥ 95, SEO 100; WCAG 2.1 AA.
