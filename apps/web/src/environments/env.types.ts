/** Tarayıcıya giden, herkese açık ortam değerleri (spec §15). Gizli değer eklemeyin. */
export interface PublicEnv {
  /** Kanonik site kökü, sonda / yok. TODO(STARK): DOMAIN (Vercel'de SITE_URL). */
  siteUrl: string;
  supabaseUrl: string;
  supabasePublishableKey: string;
  /** HTTP referrer ile kısıtlı tarayıcı anahtarı (spec §9). Boşsa harita yerine statik kart. */
  googleMapsApiKey: string;
  googleMapsMapId: string;
  /** TODO(STARK): COMPANY_LAT / COMPANY_LNG — boşsa pin gösterilmez. */
  companyLat: number | null;
  companyLng: number | null;
}
