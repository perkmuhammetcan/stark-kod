# 0011 — Haberler bölümü (Faz 6)

Tarih: 2026-12-20

1. **Kaynak kodda, veritabanında değil.** Haberler `apps/web/src/app/features/public/content/news.ts`
   içindedir (diğer içerik dosyaları gibi). Yeni haber = diziye tek kayıt. Supabase'ten okuyup build
   sırasında prerender etme (spec Faz 6 "basit içerik yönetimi") haber sayısı artınca ayrıca ele alınır.
2. **Rotalar:** `/haberler` (liste, yeniden eskiye) ve her haber için ayrı statik rota
   `/haberler/<slug>`. Rotalar `NEWS` dizisinden üretildiği için prerender, sitemap (öncelik 0.6),
   başlık, description, `NewsArticle` + `BreadcrumbList` JSON-LD kendiliğinden gelir. Bilinmeyen slug
   genel 404'e düşer.
3. **Menü:** ana menüye ve footer'a "Haberler" eklendi (Ürünlerimiz ile İletişim arasına).
4. **Marka:** FTF haberleri `data-brand="ftf"` kapsamında, ürün vurgu renkleriyle görünür; şirket
   haberleri Stark Kod renkleriyle.
5. **İçerik kuralı:** yalnızca doğrulanmış bilgi; tarih ve rakam uydurulmaz. İlk iki haber bilinen
   gerçeklere dayanır: sitenin yayına girmesi ve FTF'nin durumu (web uygulaması kullanımda, mobil
   uygulama geliştiriliyor). İkisi de 2026-12-20 tarihlidir; kullanıcı metinleri gözden geçirmelidir.
