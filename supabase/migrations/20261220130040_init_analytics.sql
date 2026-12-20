-- Faz 3 — analitik ve iletişim şeması (spec §11).
-- Erişim yalnızca .NET API'nin sunucu tarafı bağlantısıyla yapılır; anon/authenticated
-- rolleri hiçbir tabloya erişemez (RLS açık, politika yok + yetkiler geri alınır).

create extension if not exists pg_cron;

-- Oturumlar
create table public.analytics_sessions (
  id              uuid primary key,               -- istemcinin ürettiği UUID v4
  visitor_hash    text        not null,           -- sha256(günlük_tuz + ip + ua), hex
  started_at      timestamptz not null default now(),
  last_seen_at    timestamptz not null default now(),
  ended_at        timestamptz,
  end_reason      text check (end_reason in ('pagehide','timeout')),
  entry_path      text        not null,
  exit_path       text,
  referrer_host   text,
  utm_source      text,
  utm_medium      text,
  utm_campaign    text,
  device_type     text check (device_type in ('desktop','mobile','tablet')),
  browser         text,
  os              text,
  country         char(2),
  city            text,
  language        text,
  pageview_count  int         not null default 0,
  click_count     int         not null default 0,
  is_bot          boolean     not null default false
);
create index analytics_sessions_started_at_idx   on public.analytics_sessions (started_at);
create index analytics_sessions_last_seen_idx    on public.analytics_sessions (last_seen_at) where ended_at is null;
create index analytics_sessions_ended_at_idx     on public.analytics_sessions (ended_at);
create index analytics_sessions_visitor_idx      on public.analytics_sessions (visitor_hash, started_at);

-- Olaylar (pageview + click)
create table public.analytics_events (
  id           bigint generated always as identity primary key,
  session_id   uuid        not null references public.analytics_sessions(id) on delete cascade,
  type         text        not null check (type in ('pageview','click')),
  path         text        not null,
  title        text,
  target_id    text,        -- data-track değeri
  target_text  text,        -- en fazla 80 karakter
  target_href  text,
  occurred_at  timestamptz not null default now()
);
create index analytics_events_type_time_idx on public.analytics_events (type, occurred_at);
create index analytics_events_session_idx   on public.analytics_events (session_id);

-- Günlük tuz (ham IP asla saklanmaz)
create table public.analytics_daily_salts (
  day   date primary key,
  salt  text not null
);

-- İletişim formu
create table public.contact_messages (
  id          bigint generated always as identity primary key,
  full_name   text not null check (char_length(full_name) between 2 and 120),
  email       text not null check (char_length(email) <= 254),
  company     text,
  subject     text,
  message     text not null check (char_length(message) between 10 and 5000),
  kvkk_consent boolean not null check (kvkk_consent = true),
  created_at  timestamptz not null default now(),
  is_read     boolean not null default false
);

-- Panel yöneticileri (Supabase Auth kullanıcılarına bağlı)
create table public.admin_users (
  user_id     uuid primary key references auth.users(id) on delete cascade,
  created_at  timestamptz not null default now()
);

-- RLS: tümü açık, politika YOK → anon/authenticated rolleri hiçbir şeye erişemez.
alter table public.analytics_sessions     enable row level security;
alter table public.analytics_events       enable row level security;
alter table public.analytics_daily_salts  enable row level security;
alter table public.contact_messages       enable row level security;
alter table public.admin_users            enable row level security;

-- Derinlemesine savunma: Data API rollerinin tablo yetkilerini de geri al.
revoke all on public.analytics_sessions, public.analytics_events, public.analytics_daily_salts,
              public.contact_messages, public.admin_users
  from anon, authenticated;

-- Zaman aşımına uğrayan oturumları kapat (her 5 dk)
select cron.schedule('close-stale-sessions', '*/5 * * * *', $$
  update public.analytics_sessions
     set ended_at = last_seen_at, end_reason = 'timeout'
   where ended_at is null and last_seen_at < now() - interval '30 minutes';
$$);

-- Eski tuzları sil (her gün 03:10)
select cron.schedule('purge-old-salts', '10 3 * * *', $$
  delete from public.analytics_daily_salts where day < current_date - 1;
$$);

-- Ham olay saklama süresi: 13 ay (her gün 03:20)
select cron.schedule('purge-old-events', '20 3 * * *', $$
  delete from public.analytics_events   where occurred_at < now() - interval '13 months';
  delete from public.analytics_sessions where started_at  < now() - interval '13 months';
$$);
