# 0009 — İletişim formu e-posta bildirimi (Faz 6)

Tarih: 2026-12-20

1. **Sağlayıcı: Gmail SMTP (uygulama şifresi), MailKit ile.** Henüz alan adı olmadığından Resend
   yalnızca hesap sahibine gönderebilirdi; Gmail SMTP ile bildirim ve otomatik yanıt hemen çalışır.
   Kod `IMailSender` arayüzüne yazıldı; alan adı alınınca Resend'e geçiş yalnızca yeni bir uygulama ister.
2. **İki e-posta:** yöneticiye bildirim (ad, e-posta, kurum, konu, mesaj; `Reply-To` = gönderen)
   ve gönderene sabit metinli otomatik yanıt (`CONTACT_AUTOREPLY=false` ile kapatılır).
3. **Kötüye kullanım koruması:** otomatik yanıt kullanıcının yazdığı hiçbir şeyi (ad, mesaj)
   içermez; form başkalarına içerik taşıyan e-posta göndermek için kullanılamaz. Honeypot doluysa
   e-posta da gitmez; IP başına dakikada 3 istek sınırı geçerli. Konu ve `Reply-To` adındaki satır
   sonları temizlenir.
4. **Dayanıklılık:** gönderim mesaj veritabanına yazıldıktan sonra, yanıttan önce ve tek SMTP
   bağlantısıyla yapılır (sunucusuz ortamda yanıt sonrası iş kesilebilir). Üst süre 8 sn. Hata veya
   zaman aşımı yutulur, form yine `202` döner. Log'a yalnızca hata türü yazılır; adres, ad, IP yazılmaz.
5. **Yapılandırma yalnızca env'den:** `SMTP_USERNAME` ve `SMTP_PASSWORD` yoksa özellik kapalıdır
   (yerel geliştirme ve testlerde e-posta gitmez). Uygulama şifresindeki boşluklar yok sayılır.
