/** Tarayıcıya giden, herkese açık ortam değerleri (spec §15). Gizli değer eklemeyin. */
export interface PublicEnv {
  /** Kanonik site kökü, sonda / yok. TODO(STARK): DOMAIN (Vercel'de SITE_URL). */
  siteUrl: string;
  supabaseUrl: string;
  supabasePublishableKey: string;
  /** Sentry tarayıcı DSN'i (karar 0014). Boşsa hata takibi kapalı. Herkese açık bir adrestir, gizli değil. */
  sentryDsn: string;
  /** Sentry ortam adı: Vercel'de VERCEL_ENV (production/preview), yerelde development. */
  sentryEnvironment: string;
  /** Sürüm: Vercel'de commit SHA'sı (VERCEL_GIT_COMMIT_SHA); yerelde boş. */
  release: string;
}
