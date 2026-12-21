# 0012 — Uptime izleme ve hata takibi (Faz 6)

Tarih: 2026-12-20

1. **Uptime: GitHub Actions (`.github/workflows/uptime.yml`).** Ek hesap veya servis gerekmez.
   Saatte bir (dakika 17) ve elle (`workflow_dispatch`) çalışır; ana sayfa, FTF sayfası ve
   `/api/health` (`"db":"ok"` dahil) kontrol edilir. Her kontrol 15 sn arayla 3 kez denenir (API
   container'ının soğuk başlangıcı yanlış alarm vermesin). Üçü de başarısızsa iş kırmızı biter;
   GitHub, zamanlamayı en son değiştiren kişiye e-posta yollar.
   - Saatlik seçildi: depo özelse Actions dakika kotası korunur. Daha sık izleme gerekirse cron değişir.
   - Alan adı alınınca `SITE` değeri güncellenir.
2. **Hata takibi şimdilik Vercel'de.** API'nin yakalanmayan hataları ProblemDetails olarak döner ve
   Vercel çalışma zamanı loglarında görünür (stark-kod-api → Logs / Observability).
3. **Tarayıcı ve API hata takibi: Sentry — karar 0014 ile eklendi.** (Önceki not:) Kullanıcının bir hesap açması ve DSN
   vermesi gerekir; KVKK metnine ve CSP'ye (`connect-src`) ekleme ister. Karar verilince eklenecek.
