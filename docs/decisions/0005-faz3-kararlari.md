# 0005 — Faz 3 kararları (analitik toplama ve API)

- **Tarih:** 2026-12-20
- **Durum:** Kabul edildi
- **İlgili spec bölümleri:** §10, §11, §12.1, §12.3, §14.1-14.2, §16 (Faz 3)

1. **Supabase projesi:** `stark-kod` (ref `ffnvlvbixegtwpzttevq`, eu-central-1, ücretsiz plan) kullanıcı onayıyla
   oluşturuldu. Migration MCP ile uygulandı; uzak sürüm numarası `20261220130040` olduğu için yerel dosya da bu adla tutulur.
2. **Yetkiler:** RLS'e ek olarak `anon` ve `authenticated` rollerinin tablo yetkileri `revoke` ile geri alındı.
   Advisors'da yalnızca INFO düzeyi kalır: "RLS açık, politika yok" (bilinçli) ve "kullanılmayan index" (boş tablo).
3. **Oturum akışı:** Her toplu istek önce oturumu upsert eder (session_start yoksa da). Kapalı oturuma 30 dk içinde
   olay gelirse oturum yeniden açılır; daha eskiyse istemci yeni oturum başlatır (`sk_seen` zaman damgası, sessionStorage).
4. **Bot ayrımı:** UA desen listesi; boş UA da bot sayılır. `ANALYTICS_STORE_BOTS=false` iken bot olayları yazılmaz.
5. **Hata davranışı:** `/api/collect` gövde/biçim/rate-limit/DB hatalarında da 204 döner. Okunamayan JSON gövdeleri her
   ortamda 400 ProblemDetails olur (`ThrowOnBadRequest = false`).
6. **Testler:** Entegrasyon testleri `postgres:17-alpine` üzerinde gerçek migration'ı çalıştırır. Supabase'e özgü
   `auth.users`, roller ve `cron.schedule` taklit edilir; `pg_cron` uzantı satırı atlanır, iş komutları test içinde çalıştırılır.
7. **Yerel sır yönetimi:** `DATABASE_URL` yalnızca `dotnet user-secrets` ile tutulur; `apps/api/scripts/set-db-password.ps1`
   şifreyi gizli girişle sorup Transaction pooler dizesini kurar. Pooler sunucusu: `aws-0-eu-central-1.pooler.supabase.com`.
8. **Yayın:** API Vercel'e Faz 5'te taşınır. O zamana kadar bu değişiklikler push edilirse canlı sitede `/api` olmadığı için
   form "gönderilemedi" gösterir ve analitik istekleri 404 alır; bu yüzden Faz 3 Faz 5 ile birlikte yayınlanır.
