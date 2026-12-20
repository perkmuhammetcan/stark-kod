-- =====================================================================================
-- YALNIZCA YEREL / GELİŞTİRME — `npx supabase db reset` sırasında çalışır.
-- Uzak (canlı) veritabanına ASLA uygulanmaz: `supabase db push` seed çalıştırmaz.
--
-- İçerik (spec §16 Faz 4):
--   • İki test kullanıcısı (yalnızca yerel Supabase Auth):
--       admin@stark-kod.test  → admin_users'ta (panel erişimi var)
--       uye@stark-kod.test    → admin_users'ta YOK (API 403 → "Yetkiniz yok")
--     İkisinin şifresi de: Sk-XvnG88klwtUFhOFUXb  (yerel test şifresi; gerçek bir hesap değildir)
--   • Son 45 günün tutarlı ziyaret verisi: oturum sayaçları olay satırlarıyla birebir uyumlu
--     (pageview_count = pageview olayı sayısı, exit_path = son görüntülenen sayfa).
--   • Şu an sitede görünen 3 aktif oturum ve 1 bot oturumu (metriklerde görünmemeli).
--   • 6 iletişim mesajı (2'si okunmuş).
-- Tekrarlanabilir: setseed ile her reset'te aynı veri üretilir.
-- =====================================================================================

-- ---------- Test kullanıcıları ----------
do $$
declare
  pw text := 'Sk-XvnG88klwtUFhOFUXb';
  u record;
begin
  for u in
    select * from (values
      ('a0000000-0000-4000-8000-0000000000ad'::uuid, 'admin@stark-kod.test'),
      ('a0000000-0000-4000-8000-0000000000ee'::uuid, 'uye@stark-kod.test')
    ) as t(id, email)
  loop
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, recovery_token, email_change_token_new, email_change
    ) values (
      '00000000-0000-0000-0000-000000000000', u.id, 'authenticated', 'authenticated', u.email,
      extensions.crypt(pw, extensions.gen_salt('bf')), now(),
      '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', ''
    );
    insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    values (gen_random_uuid(), u.id, u.id::text,
            jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true),
            'email', now(), now(), now());
  end loop;
end $$;

insert into public.admin_users (user_id) values ('a0000000-0000-4000-8000-0000000000ad');

-- ---------- Ziyaret verisi ----------
do $$
declare
  paths  text[] := array['/', '/hakkimizda', '/urunler', '/urunler/farm-technology-and-finance', '/iletisim', '/kvkk', '/gizlilik'];
  titles text[] := array['Stark Kod | Teknopark İstanbul yazılım şirketi', 'Hakkımızda | Stark Kod', 'Ürünlerimiz | Stark Kod',
                         'Farm Technology And Finance (FTF) | Stark Kod', 'İletişim | Stark Kod', 'KVKK Aydınlatma Metni | Stark Kod',
                         'Gizlilik Politikası | Stark Kod'];
  -- Giriş sayfası ağırlıkları (paths ile aynı sıra): ana sayfa ve FTF baskın.
  entry_w int[] := array[48, 8, 10, 22, 8, 2, 2];
  clicks_t text[][] := array[
    array['hero-cta-contact', 'İletişime Geçin', '/iletisim'],
    array['hero-cta-ftf', 'FTF''yi keşfedin', '/urunler/farm-technology-and-finance'],
    array['nav-urunler', 'Ürünler', '/urunler'],
    array['nav-hakkimizda', 'Hakkımızda', '/hakkimizda'],
    array['ftf-demo', 'Demo talep edin', '/iletisim?konu=ftf-demo'],
    array['ftf-app', 'Web uygulamasını aç', 'https://farmtechnologyandfinance.vercel.app/'],
    array['footer-mail', 'starkkod36@gmail.com', 'mailto:starkkod36@gmail.com'],
    array['notice-privacy', 'Ayrıntılar', '/gizlilik']];
  refs text[] := array[null, null, null, 'www.google.com', 'www.google.com', 'www.google.com', 'www.linkedin.com', 't.co', 'github.com', 'www.bing.com'];
  devices text[] := array['desktop', 'desktop', 'desktop', 'mobile', 'mobile', 'mobile', 'mobile', 'tablet'];
  geo text[][] := array[
    array['TR', 'İstanbul'], array['TR', 'İstanbul'], array['TR', 'İstanbul'], array['TR', 'İstanbul'],
    array['TR', 'Ankara'], array['TR', 'Ankara'], array['TR', 'İzmir'], array['TR', 'Bursa'], array['TR', 'Konya'],
    array['DE', 'Berlin'], array['NL', 'Amsterdam'], array['GB', 'London'], array['US', null]];
  d int; n int; i int; k int; pv int; cl int; idx int; w int; r float8;
  sid uuid; vh text; started timestamptz; t timestamptz; dur int;
  device text; browser text; os text; g int; ref text; entry_idx int; cur int;
begin
  perform setseed(0.36);
  for d in reverse 44..0 loop
    -- Hafta içi daha yoğun, son günlere doğru hafif artış.
    n := 6 + floor(random() * 10)::int + (45 - d) / 6
         + case when extract(isodow from (now() at time zone 'Europe/Istanbul')::date - d) in (6, 7) then -3 else 2 end;
    for i in 1..greatest(n, 2) loop
      sid := gen_random_uuid();
      -- Aynı gün tekrar gelen ziyaretçiler: küçük bir havuzdan hash.
      vh := md5('v' || d || '-' || floor(random() * greatest(n - 2, 2))::text);
      started := date_trunc('day', now() at time zone 'Europe/Istanbul')::timestamp at time zone 'Europe/Istanbul'
                 - make_interval(days => d) + make_interval(secs => 7 * 3600 + floor(random() * 15 * 3600));
      continue when started > now() - interval '30 minutes';

      r := random(); w := 0; entry_idx := 1;
      for k in 1..array_length(entry_w, 1) loop
        w := w + entry_w[k];
        if r * 100 < w then entry_idx := k; exit; end if;
      end loop;

      pv := case when random() < 0.32 then 1 else 2 + floor(random() * 4)::int end;
      cl := case when pv = 1 and random() < 0.6 then 0 else floor(random() * 4)::int end;
      device := devices[1 + floor(random() * array_length(devices, 1))::int];
      browser := case device when 'desktop' then (array['Chrome', 'Chrome', 'Edge', 'Firefox', 'Safari'])[1 + floor(random() * 5)::int]
                             else (array['Chrome', 'Safari', 'Safari', 'Samsung Internet'])[1 + floor(random() * 4)::int] end;
      os := case device when 'desktop' then (array['Windows', 'Windows', 'macOS', 'Linux'])[1 + floor(random() * 4)::int]
                        else (case when browser = 'Safari' then 'iOS' else 'Android' end) end;
      g := 1 + floor(random() * array_length(geo, 1))::int;
      ref := refs[1 + floor(random() * array_length(refs, 1))::int];

      insert into public.analytics_sessions
        (id, visitor_hash, started_at, last_seen_at, entry_path, referrer_host, utm_source, utm_medium, utm_campaign,
         device_type, browser, os, country, city, language, pageview_count, click_count, is_bot)
      values
        (sid, vh, started, started, paths[entry_idx], ref,
         case when ref = 'www.linkedin.com' and random() < 0.7 then 'linkedin' end,
         case when ref = 'www.linkedin.com' then 'social' end,
         case when ref = 'www.linkedin.com' then 'lansman' end,
         device, browser, os, geo[g][1], geo[g][2], 'tr-TR', pv, cl, false);

      -- Pageview olayları: ilk sayfa = giriş sayfası, sonra rastgele gezinme.
      t := started; cur := entry_idx;
      for k in 1..pv loop
        if k > 1 then
          cur := 1 + floor(random() * 5)::int;  -- yasal sayfalar gezinmede seyrek
          t := t + make_interval(secs => 8 + floor(random() * 110));
        end if;
        insert into public.analytics_events (session_id, type, path, title, occurred_at)
        values (sid, 'pageview', paths[cur], titles[cur], t);
      end loop;

      -- Tıklamalar oturum süresi içinde.
      for k in 1..cl loop
        idx := 1 + floor(power(random(), 1.6) * array_length(clicks_t, 1))::int;
        insert into public.analytics_events (session_id, type, path, target_id, target_text, target_href, occurred_at)
        values (sid, 'click', paths[entry_idx], clicks_t[idx][1], clicks_t[idx][2], clicks_t[idx][3],
                started + make_interval(secs => 2 + floor(random() * greatest(extract(epoch from t - started), 5))));
      end loop;

      -- Süre: tek sayfalık oturumların bir kısmı 10 sn altında (hemen çıkma).
      dur := case when pv = 1 and cl = 0 and random() < 0.75 then 2 + floor(random() * 7)::int
                  else greatest(extract(epoch from t - started)::int, 10) + floor(random() * 90)::int end;
      update public.analytics_sessions
         set exit_path = paths[cur],
             last_seen_at = started + make_interval(secs => dur),
             ended_at = started + make_interval(secs => dur),
             end_reason = case when random() < 0.8 then 'pagehide' else 'timeout' end
       where id = sid;
    end loop;
  end loop;
end $$;

-- Şu an sitede: 3 aktif oturum (son 60 sn içinde sinyal) — canlı kart için. Sayaçlar olaylarla uyumlu.
with live as (
  insert into public.analytics_sessions
    (id, visitor_hash, started_at, last_seen_at, entry_path, exit_path, device_type, browser, os, country, city, language, pageview_count, click_count)
  values
    (gen_random_uuid(), md5('live-1'), now() - interval '4 minutes', now() - interval '8 seconds', '/', '/urunler/farm-technology-and-finance', 'desktop', 'Chrome', 'Windows', 'TR', 'İstanbul', 'tr-TR', 2, 0),
    (gen_random_uuid(), md5('live-2'), now() - interval '1 minute', now() - interval '3 seconds', '/', '/', 'mobile', 'Safari', 'iOS', 'TR', 'Ankara', 'tr-TR', 1, 0),
    (gen_random_uuid(), md5('live-3'), now() - interval '9 minutes', now() - interval '12 seconds', '/hakkimizda', '/iletisim', 'desktop', 'Firefox', 'Linux', 'DE', 'Berlin', 'de-DE', 2, 0)
  returning id, entry_path, exit_path, pageview_count, started_at)
insert into public.analytics_events (session_id, type, path, occurred_at)
select id, 'pageview', case when g = pageview_count then exit_path else entry_path end, started_at + make_interval(secs => (g - 1) * 30)
  from live, generate_series(1, pageview_count) g;

-- Bot oturumu: hiçbir metrikte görünmemeli (ANALYTICS_STORE_BOTS=true senaryosu).
with b as (
  insert into public.analytics_sessions
    (id, visitor_hash, started_at, last_seen_at, ended_at, end_reason, entry_path, exit_path, device_type, browser, os, pageview_count, click_count, is_bot)
  values (gen_random_uuid(), md5('bot'), now() - interval '2 hours', now() - interval '2 hours', now() - interval '2 hours', 'pagehide', '/', '/', 'desktop', 'Other', 'Other', 40, 0, true)
  returning id)
insert into public.analytics_events (session_id, type, path, title, occurred_at)
select b.id, 'pageview', '/', 'Bot', now() - interval '2 hours' from b, generate_series(1, 40);

-- ---------- İletişim mesajları ----------
insert into public.contact_messages (full_name, email, company, subject, message, kvkk_consent, created_at, is_read) values
  ('Ayşe Demir', 'ayse.demir@example.test', 'Demir Tarım', 'FTF Demo Talebi',
   'Merhaba, 120 dönümlük fındık bahçemiz için FTF''nin parsel izleme özelliğini denemek istiyoruz. Demo için uygun bir zaman paylaşabilir misiniz?',
   true, now() - interval '3 hours', false),
  ('Mehmet Yıldız', 'mehmet@example.test', null, 'İş Birliği',
   'Kooperatifimiz adına üretici finansmanı modülü hakkında görüşmek isteriz.',
   true, now() - interval '1 day 2 hours', false),
  ('Elif Kaya', 'elif.kaya@example.test', 'Ege Üniversitesi', 'Genel',
   'Tarım teknolojileri üzerine bir araştırma projesi için sizinle iletişime geçmek istiyorum.',
   true, now() - interval '2 days 5 hours', false),
  ('Can Öztürk', 'can.ozturk@example.test', null, 'Kariyer',
   'Yazılım stajı için başvuru yapmak istiyorum, özgeçmişimi nereye gönderebilirim?',
   true, now() - interval '4 days', true),
  ('Zeynep Arslan', 'zeynep@example.test', 'Arslan Gıda', 'FTF Demo Talebi',
   'Tedarik zinciri finansmanı tarafı ilgimizi çekti. Fiyatlandırma hakkında bilgi alabilir miyiz?',
   true, now() - interval '6 days', false),
  ('Burak Şahin', 'burak@example.test', null, 'Genel',
   'Sitenizdeki KVKK metni hakkında küçük bir sorum var.',
   true, now() - interval '9 days', true);
