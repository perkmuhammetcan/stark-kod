# 0004 — Konum gösterimi, iletişim bilgileri ve FTF durumu

- **Tarih:** 2026-12-20
- **Durum:** Kabul edildi (kullanıcı onayı)
- **İlgili spec bölümleri:** §1.1 (R2), §2, §3, §8, §9, §14, §15, §16

## Kararlar

1. **Gömülü Google haritası yok.** Yalnızca Teknopark İstanbul'un konumu gösterilir: dekoratif
   konum kartı, adres ve Google Haritalar yol tarifi bağlantısı. `@angular/google-maps`,
   `GOOGLE_MAPS_API_KEY`, `GOOGLE_MAPS_MAP_ID` ve `COMPANY_LAT/LNG` kaldırıldı. Böylece Google
   Cloud hesabı, faturalandırma ve üçüncü taraf script/çerez gerekmez. Adres, Teknopark
   İstanbul'un genel adresidir; blok/kat bilgisi gösterilmez.
2. **E-posta:** Kurumsal e-posta gelene kadar `starkkod36@gmail.com` kullanılır.
3. **Telefon, kuruluş yılı, sosyal bağlantılar:** Alanlar sitede yer alır ama boştur; değerleri
   kullanıcı daha sonra verecek. Boş alanlar arayüzde ve JSON-LD'de gösterilmez.
4. **FTF durumu:** Web uygulaması yayında (https://farmtechnologyandfinance.vercel.app/),
   mobil uygulaması geliştiriliyor. FTF sayfasındaki "Uygulamaya Giriş" bu adrese gider.
5. **Yayın:** Kod GitHub'a (`perkmuhammetcan/stark-kod`) gönderilir; web uygulaması Vercel'in
   ücretsiz `*.vercel.app` alan adıyla yayınlanır. Özel alan adı ve API (Faz 3+) daha sonra.
6. **Hukuki onay** (KVKK ve Gizlilik metinleri) daha sonra ele alınacak.
