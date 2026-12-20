# 0007 — Faz 5 kararları (Vercel dağıtımı ve yayın)

Tarih: 2026-12-20

1. **Alan adı ertelendi.** Site şimdilik `https://stark-kod-web.vercel.app` adresinde yayında.
   Alan adı alınınca: Vercel'de domain + `www` → kök yönlendirmesi, `SITE_URL` env değişkeni,
   Supabase Auth Site URL / Redirect URL güncellenir ve web yeniden dağıtılır.
2. **API, Vercel Container Runtime'da** (`apps/api/Dockerfile.vercel`, chiseled aspnet imajı,
   `InvariantGlobalization`, salt okunur dosya sistemi). Bölge `iad1`; veritabanı `eu-central-1`
   olduğundan panel istekleri birkaç yüz ms yavaştır. Npgsql'de GSS şifrelemesi kapalı (imajda libgssapi yok).
3. **CSP ikiye bölündü:** `vercel.json` başlığında script dışındaki yönergeler; her sayfada
   `postbuild.mjs` satır içi betiklerin sha256 özetleriyle `<meta>` CSP (`script-src 'self' 'sha256-…'`).
   Angular `autoCsp` SSR/prerender ile birlikte kullanılamadığı için.
4. **DATABASE_URL** Vercel'de yalnızca Production, "sensitive" türünde; `postgresql://` biçiminde girilir
   (Vercel formu `Host=...` biçimini ilk `=` işaretinde bölüyor). API iki biçimi de okur; okunamazsa
   çökmez, `/api/health` 503 döner ve günlüğe değeri değil yalnızca biçimini yazar.
5. **Uzak test satırları silindi** (3 oturum, 7 olay) ve yönetici kaydı eklendi.
6. **Dağıtım sonrası E2E:** `.github/workflows/e2e-deploy.yml`, `deployment_status` olayında Playwright'ı
   dağıtım adresine karşı çalıştırır. Önizleme koruması için GitHub'da `VERCEL_AUTOMATION_BYPASS_SECRET`
   gizli değeri gerekir (Vercel → Deployment Protection → Protection Bypass for Automation).
7. **Yayın kontrolü (prod, 2026-12-20):** Lighthouse mobil — ana sayfa 92/100/100/100, FTF 98/100/100/100,
   iletişim 96/100/100/100 (Perf/A11y/BP/SEO). Playwright prod'a karşı 17/17 (1 atlandı: styleguide).
   Gizli anahtar taraması (tüm git geçmişi) temiz. Supabase danışmanı: RLS açık ve politikasız tablolar
   bilinçli (erişim yalnızca API üzerinden); "sızdırılmış parola koruması" Pro planı gerektirir.
8. **Kalan `TODO(STARK)` işaretleri (24) bilinçli olarak bırakıldı:** telefon, kuruluş yılı, sosyal bağlantılar,
   ticari unvan (karar 0004); FTF gerçek içerik/ekran görüntüleri/logo; metrikler (gösterilmiyor);
   hukuk metinleri için hukukçu onayı, yürürlük tarihi, MERSİS/VERBİS, yurt dışı aktarım ve saklama süresi;
   alan adı (`SITE_URL`). Hiçbiri sitede uydurma bilgi göstermez.
