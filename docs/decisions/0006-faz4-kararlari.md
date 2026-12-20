# 0006 — Faz 4 kararları (yönetici girişi ve analitik paneli)

- **Tarih:** 2026-12-20
- **Durum:** Kabul edildi
- **İlgili spec bölümleri:** §10, §12.2, §13, §14.4, §16 (Faz 4)

## Kullanıcıyla alınan kararlar

1. **21st referansları:** Faz 2'deki gibi seçimi Claude yaptı. Yerleşim (yapı) alındı, görsel stil proje
   token'larından:
   - KPI kartı → [Stat Card](https://21st.dev/@aadixc0de/components/stat-card) (chatcn): büyük sayı, sağda sparkline,
     altta yönlü % fark.
   - Tarih aralığı → [Range Calendar With Presets](https://21st.dev/@sean0205/components/c-calendar-16) (reui):
     hazır aralıklar satır olarak; özel aralık alt bölümde yerel `<input type="date">` alanlarıyla (takvim ızgarası yok,
     klavye/ekran okuyucu desteği tarayıcıdan).
   - Tablolar → [Rank Bars](https://21st.dev/@eugeneshilow/components/rank-bars) (vizcn): satır içi çubuklu sıralı liste,
     gerçek `<table>` öğesiyle.
2. **Canlı Supabase'deki Faz 3 test kayıtları** (3 oturum, 7 olay) şimdilik kalıyor; Faz 5 yayınından önce tekrar sorulacak.
   Bu fazda uzak veritabanına hiçbir değişiklik yapılmadı.
3. **Spec sapmaları onaylandı:** cihaz dağılımı donut yerine yatay çubuk liste; ek `/panel/mesajlar` rotası.
   Spec §13 ve rota tablosu güncellendi.
4. **Playwright eklenmedi:** giriş akışı ve ekran görüntüleri uygulama içi tarayıcıda elle doğrulandı. Yetki ve metrikler
   API testleriyle zaten korunuyor; küçük bir panel için ayrı bir E2E aracının bakım maliyeti faydasından yüksek görüldü.

## Teknik kararlar

3. **JWT doğrulama:** Canlı proje ES256 imzalı token kullanıyor; anahtarlar `{issuer}/.well-known/jwks.json`'dan
   `ConfigurationManager` ile alınır (1 sa yenileme, bilinmeyen `kid`'de 1 dk aralıkla yeniden çekme). Issuer yoksa
   `SUPABASE_URL + /auth/v1` kullanılır; ikisi de yoksa hiçbir token geçmez. `MapInboundClaims = false` (`sub` olduğu gibi).
4. **admin policy:** `admin_users` kontrolü `IMemoryCache` ile 60 sn önbelleklenir (instance başına).
5. **Paket güvenliği:** JwtBearer 10.0.16, dolaylı olarak açığı bilinen `Microsoft.Bcl.Cryptography 10.0.2`'yi getiriyordu
   (GHSA-jhxf-6qff-p2jg); 10.0.16 doğrudan referansla yükseltildi.
6. **Metrik tanımları (§10) ve yorumlar:**
   - Aralık parametreleri İstanbul günleridir, `from` ve `to` dahil; SQL'de yarı açık UTC aralığı `[start, end)`.
     Varsayılan: son 7 gün. En fazla 400 gün; saatlik kova en fazla 31 gün. Tek günlük aralıkta varsayılan kova saattir.
   - *Oturum* metrikleri (Giriş, Tekil Ziyaretçi, Ort. Süre, Hemen Çıkma, giriş sayfaları, kaynak/cihaz/coğrafya)
     aralıkta **başlayan** oturumlara; *Çıkış* ve çıkış sayfaları aralıkta **biten** oturumlara; tıklama ve görüntüleme
     aralıktaki **olaylara** göre sayılır.
   - Tekil Ziyaretçi: `started_at`'ın İstanbul gününe göre günlük `COUNT(DISTINCT visitor_hash)` toplamı. Saatlik seride
     her kova kendi içinde tekildir (toplanınca günlük değeri vermez).
   - Hemen Çıkma: `pageview_count <= 1` (spec "tek pageview"; hiç pageview'ı olmayan oturum da hemen çıkma sayılır),
     sıfır tıklama ve `COALESCE(ended_at, last_seen_at) - started_at < 10 sn`.
   - Canlı: `ended_at IS NULL` ve `last_seen_at > now() - 60 sn`; aktif sayfa = oturumun son görüntülediği sayfa.
   - % fark: hemen önceki eşit uzunluktaki dönemle `(şimdi - önce) / önce × 100`, 1 ondalık; önceki dönem 0 ise `null`
     ("karşılaştırılamıyor").
   - Tüm metriklerde bot oturumları ve onların olayları hariç.
7. **Spec'e ek (geriye uyumlu):** `timeseries` ayrıca `avgSessionSeconds` ve `bounceRate` metriklerini verir (bu iki KPI
   kartının sparkline'ı için). Liste uç noktaları `limit` (1–100, varsayılan 20) alır; `messages` `page`, `pageSize`
   (≤ 50) ve `unread` alır. `PATCH /messages/{id}` gövdesi `{ "isRead": bool }`, yanıtı 204/404.
8. **Panel rotaları:** `/panel/mesajlar` eklendi (iletişim mesajları listesi spec'te panel kapsamında, ayrı sayfa
   adı verilmemişti). Tüm panel `loadChildren` ile lazy: supabase-js, ECharts ve panel kodu kamuya açık sitenin
   ilk paketine girmez (build çıktısıyla doğrulandı). Panelin kendi `HttpClient`'ı rota düzeyinde sağlanır; interceptor
   yalnızca `/api/admin/*` isteklerine token ekler.
9. **Veri yükleme:** Angular `httpResource`. Yenilemede önceki görüntü soluklaşarak yerinde kalır, iskelet yalnızca ilk
   yüklemede (dataviz: "refetch keeps the frame"). KPI sparkline'ları ve ana grafik aynı seri sorgularını paylaşır.
10. **Grafik paleti (dataviz `validate_palette`):** Önceki 5 renkli taslak paletten orman yeşili kroma alt sınırının altında
    ve maviye çok yakın çıktı (FAIL). Koyu yüzeyde mevcut rampalardan geçerli üçüncü bir ton bulunamadı (iki mavi normal
    görüşte de ayırt edilemiyor). Bu yüzden kategorik palet **2 slot**:
    - Açık (`--card` #fff): chart-1 `brand-600`, chart-2 `ftf-wheat-600` → tüm kontroller geçti.
    - Koyu (`navy-900`): chart-1 `brand-300`, chart-2 `ftf-wheat-600` → tüm kontroller geçti.
    Tek serili grafikler chart-1 kullanır. Spec'teki "Cihaz (donut)" yerine tek renkli **yatay çubuk listesi**
    kullanıldı: 3 kategori için ek renk gerektirmez, oransal karşılaştırması daha doğru okunur ve tabloyla aynı bileşendir.
11. **Tema:** Panel kendi açık/koyu temasını `.dark` sınıfıyla yalnızca panel kabuğuna uygular; tercih `localStorage`'da
    (`sk-panel-theme`, yalnızca yönetici tarayıcısı; kamuya açık sitede çerez/depolama yok). İlk değer
    `prefers-color-scheme`.
12. **Kabuk:** `/panel` rotalarında kamuya açık header, footer ve KVKK bandı gösterilmez; Lenis ve analitik izleme zaten
    `/panel` önekini dışlıyor (Faz 1, Faz 3).
13. **Seed (`supabase/seed.sql`):** yalnızca yerel `supabase db reset` içindir. İki test kullanıcısı (yönetici ve
    yönetici olmayan), `setseed` ile tekrarlanabilir 45 günlük tutarlı veri, 3 canlı oturum, 1 bot oturumu ve 6 mesaj.
14. **Test izolasyonu:** API testleri Development ortamında user-secrets'taki gerçek `DATABASE_URL`'i yüklüyordu;
    "veritabanı yok" testleri artık bağlantı dizesini açıkça boşaltır (uzak veritabanına istek gitmez).
