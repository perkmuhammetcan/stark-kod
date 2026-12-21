# 0014 — Sentry ile hata takibi (Faz 6)

Tarih: 2026-12-21. Karar 0012 §3'teki ertelenen maddeyi kapatır.

1. **Hizmet: Sentry (ücretsiz Developer planı), organizasyon `muhammetcan`.** İki proje: `stark-kod-web`
   (Angular) ve `stark-kod-api` (ASP.NET Core). Performans izleme, oturum kaydı (Replay) ve kullanıcı
   geri bildirimi kapalı; yalnızca hata.
2. **Yalnızca DSN varsa çalışır.** Web: `SENTRY_DSN_WEB` (build anında `env.generated.ts`'e yazılır;
   DSN herkese açık bir adrestir). API: `SENTRY_DSN`. İkisi de yalnızca Vercel **Production** ortamına
   girilir; yerelde ve önizlemede boş kalır, böylece geliştirme hataları raporlanmaz. Ortam adı
   `VERCEL_ENV`, sürüm `VERCEL_GIT_COMMIT_SHA` (ilk 12 karakter).
3. **Kişisel veri gönderilmez.**
   - Web: SDK 11'in `dataCollection` ayarıyla kullanıcı bilgisi, çerez, başlık, gövde, sorgu
     parametresi ve yığın değişkenleri toplanmaz; `beforeSend` ayrıca `user`, `request` başlık/çerez/
     gövde alanlarını ve adres + gezinme izlerindeki sorgu dizelerini siler (`scrubEvent`, birim testli).
   - API: `SendDefaultPii = false`; `BeforeSend` kullanıcıyı, tüm başlıkları (X-Forwarded-For dahil),
     çerezi, sorgu dizesini, gövdeyi, ortam değişkenlerini ve sunucu adını siler (`ErrorMonitoring.Scrub`,
     birim testli). Ham IP hiçbir yerde gönderilmez (CLAUDE.md kuralı).
   - Sentry proje ayarlarında "IP adreslerini saklama" ve sunucu tarafı veri temizleyici açıktır.
4. **Site hızı.** SDK ilk pakete girmez: `sentry-client.ts` yalnızca `init` ve `captureException`'ı
   dışa aktarır ve tarayıcı boştayken (`requestIdleCallback`) dinamik import edilir (~30 kB sıkıştırılmış,
   ayrı parça). O ana kadarki hatalar kuyrukta (en çok 10) bekler. Reklam engelleyici SDK'yı engellerse
   site etkilenmez.
5. **CSP.** `vercel.json`'daki `connect-src`'ye Sentry'nin AB (Almanya) alım adresi eklendi:
   `https://o4512638996512768.ingest.de.sentry.io`. Veriler Sentry'nin AB bölgesinde tutulur.
6. **Yasal metinler.** Gizlilik Politikası'na "Hata kayıtları" bölümü, KVKK metninin "Aktarım"
   bölümüne Sentry satırı eklendi. Hukuk onayı hâlâ bekliyor (TODO(STARK)).
