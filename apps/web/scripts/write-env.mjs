// Herkese açık ortam değerlerini (spec §15) src/environments/env.generated.ts dosyasına yazar.
// Kaynak sırası: process.env (Vercel) > apps/web/.env (yerel). Dosya git'e girmez.
// Gizli anahtar burada OLMAMALI: her değer tarayıcıya gider.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const fileEnv = {};
const envPath = join(root, '.env');
if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m) fileEnv[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
  }
}
const read = (key) => (process.env[key] ?? fileEnv[key] ?? '').trim();
const num = (key) => {
  const v = read(key);
  if (!v) return null;
  const n = Number(v);
  if (!Number.isFinite(n)) throw new Error(`${key} sayı olmalı: "${v}"`);
  return n;
};

const env = {
  siteUrl: (read('SITE_URL') || 'http://localhost:4200').replace(/\/+$/, ''),
  supabaseUrl: read('SUPABASE_URL'),
  supabasePublishableKey: read('SUPABASE_PUBLISHABLE_KEY'),
  googleMapsApiKey: read('GOOGLE_MAPS_API_KEY'),
  googleMapsMapId: read('GOOGLE_MAPS_MAP_ID'),
  companyLat: num('COMPANY_LAT'),
  companyLng: num('COMPANY_LNG'),
};

const out = `// OTOMATİK ÜRETİLDİ — scripts/write-env.mjs. Elle düzenlemeyin; git'e girmez.
import type { PublicEnv } from './env.types';

export const GENERATED_ENV: PublicEnv = ${JSON.stringify(env, null, 2)};
`;
writeFileSync(join(root, 'src/environments/env.generated.ts'), out);
const missing = ['SITE_URL', 'GOOGLE_MAPS_API_KEY', 'GOOGLE_MAPS_MAP_ID', 'COMPANY_LAT', 'COMPANY_LNG'].filter(
  (k) => !read(k),
);
console.log(
  `[write-env] env.generated.ts yazıldı.${missing.length ? ` Boş: ${missing.join(', ')}` : ''}`,
);
