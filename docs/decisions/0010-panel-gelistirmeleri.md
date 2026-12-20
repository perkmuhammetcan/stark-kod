# 0010 — Panel geliştirmeleri (Faz 6)

Tarih: 2026-12-20

1. **Dönüşüm hedefi: "iletişim formu gönderildi".** Ayrı bir izleme olayı eklenmedi; kaynak
   `contact_messages` tablosudur (honeypot'a takılanlar zaten kaydedilmez, bu yüzden sayı güvenilirdir).
   - `GET /api/admin/overview` yanıtına `conversions` (aralıktaki form sayısı) ve `conversionRate`
     (form / aralıkta başlayan bot olmayan oturum) eklendi; ikisi de önceki döneme göre % fark taşır.
   - `GET /api/admin/timeseries?metric=conversions` günlük/saatlik form sayısı.
   - Panelde "Form Gönderimi" ve "Dönüşüm Oranı" KPI kartları (geniş ekranda iki sütun) ve grafikte
     "Form gönderimi" görünümü.
2. **CSV dışa aktarma istemci tarafında.** Ek uç nokta yok: kart başlığındaki "CSV" düğmesi o an
   yüklü veriyi indirir (özet metrikler, zaman serisi, sayfalar, giriş/çıkış, tıklamalar).
   Türkçe Excel için `;` ayırıcı, ondalık virgül (en çok 4 basamak), UTF-8 BOM; `= + - @` ile başlayan
   metinler formül olarak çalışmasın diye `'` ile başlatılır. Dosya adı:
   `stark-kod-<ad>-<from>_<to>.csv`. İletişim mesajları (kişisel veri) CSV'ye açılmadı.
3. **Ertelenenler:**
   - Haftalık özet e-postası: e-posta gönderimi (karar 0009) canlıda açılınca yapılacak.
   - `analytics_daily` özet tablosu: mevcut trafik hacminde ham tablolardan sorgu hızlı; tablo, ham olay
     saklama süresi kısaltılmak istendiğinde (ör. 13 ay sonrası silme) eklenecek.
4. **Düzeltme:** `guestGuard`, `inject(Router)`'ı `await`'ten sonra çağırıyordu (NG0203); oturumu açık
   yönetici `/panel/giris`'e gelince sayfa boş kalıyordu. Router artık `await`'ten önce alınıyor.
