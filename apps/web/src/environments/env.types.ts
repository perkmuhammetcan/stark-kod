/** Tarayıcıya giden, herkese açık ortam değerleri (spec §15). Gizli değer eklemeyin. */
export interface PublicEnv {
  /** Kanonik site kökü, sonda / yok. TODO(STARK): DOMAIN (Vercel'de SITE_URL). */
  siteUrl: string;
  supabaseUrl: string;
  supabasePublishableKey: string;
}
