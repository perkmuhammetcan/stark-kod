// Build sonrası statik SEO dosyaları — spec §8.3.
//  - dist/web/browser/sitemap.xml  (prerender edilen kamu rotaları; /panel, /404 ve _ ile başlayanlar hariç)
//  - dist/web/browser/robots.txt   (/panel kapalı, sitemap adresi)
//  - dist/web/browser/404.html     (/404 rotasının prerender çıktısı; Vercel hata sayfası)
//  - Her HTML'e sayfaya özel script-src CSP <meta>'sı (satır içi betik hash'leri)
//  - Tüm prerender HTML'lerine global CSS satır içi gömülür (~10 kB gzip): render'ı engelleyen
//    istek kalkar, kısmi kritik CSS'in (beasties) yol açtığı yerleşim kayması (CLS) oluşmaz.
// SITE_URL, write-env.mjs'in ürettiği env.generated.ts'ten okunur (tek kaynak).
import { copyFile, readdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = `${root}dist/web`;
const browser = `${dist}/browser`;

const envTs = await readFile(`${root}src/environments/env.generated.ts`, 'utf8');
const siteUrl = JSON.parse(
  envTs.slice(envTs.indexOf('= {') + 2, envTs.lastIndexOf('}') + 1),
).siteUrl;

const { routes } = JSON.parse(await readFile(`${dist}/prerendered-routes.json`, 'utf8'));
const publicRoutes = Object.keys(routes)
  .filter((r) => !r.startsWith('/panel') && !r.startsWith('/_') && r !== '/404')
  .sort((a, b) => a.split('/').length - b.split('/').length || a.localeCompare(b));

const priority = (r) =>
  r === '/'
    ? '1.0'
    : r.startsWith('/haberler/')
      ? '0.6'
      : r.split('/').length > 2
        ? '0.9'
        : r === '/kvkk' || r === '/gizlilik'
          ? '0.3'
          : '0.8';
const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${publicRoutes
  .map(
    (r) =>
      `  <url><loc>${siteUrl}${r === '/' ? '/' : r}</loc><lastmod>${today}</lastmod><priority>${priority(r)}</priority></url>`,
  )
  .join('\n')}
</urlset>
`;
await writeFile(`${browser}/sitemap.xml`, sitemap);

await writeFile(
  `${browser}/robots.txt`,
  `User-agent: *\nAllow: /\nDisallow: /panel\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
);

const htmlFiles = (await readdir(browser, { recursive: true }))
  .filter((f) => f.endsWith('.html') && !f.endsWith('index.csr.html'))
  .map((f) => `${browser}/${f.replaceAll('\\', '/')}`);
let inlined = 0;
for (const file of htmlFiles) {
  const html = await readFile(file, 'utf8');
  const match = html.match(/<link rel="stylesheet" href="(styles-[\w-]+\.css)"[^>]*>/);
  if (!match) continue;
  const css = (await readFile(`${browser}/${match[1]}`, 'utf8')).replaceAll('</style', '<\\/style');
  await writeFile(
    file,
    html.replace(match[0], () => `<style>${css}</style>`),
  );
  inlined++;
}

// CSP script-src (spec §14.1): Angular'ın satır içi betikleri (olay yeniden oynatma sözleşmesi ve
// bootstrap çağrısı) sayfaya göre değişir; bu yüzden her HTML kendi hash'lerini <meta> CSP olarak taşır.
// Diğer yönergeler vercel.json'daki CSP başlığındadır (başlıkta script-src/default-src yoktur; iki politika
// birlikte uygulanır). JSON-LD ve ng-state çalıştırılmayan veri bloklarıdır, hash gerekmez.
let hashed = 0;
for (const file of [...htmlFiles, `${browser}/index.csr.html`].filter(existsSync)) {
  const html = await readFile(file, 'utf8');
  const hashes = [...html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)]
    .filter(([, attrs]) => !/type="application\/(?:ld\+)?json"/.test(attrs))
    .map(([, , body]) => `'sha256-${createHash('sha256').update(body, 'utf8').digest('base64')}'`);
  const policy = [
    `script-src 'self' ${[...new Set(hashes)].join(' ')}`.trim(),
    "object-src 'none'",
    "base-uri 'self'",
  ].join('; ');
  const meta = `<meta http-equiv="Content-Security-Policy" content="${policy}">`;
  await writeFile(
    file,
    html.replace(/<head>/, () => `<head>${meta}`),
  );
  hashed++;
}

const notFound = `${browser}/404/index.html`;
if (existsSync(notFound)) await copyFile(notFound, `${browser}/404.html`);

console.log(
  `[postbuild] sitemap.xml (${publicRoutes.length} URL), robots.txt${existsSync(notFound) ? ', 404.html' : ''}, CSS satır içi: ${inlined} sayfa, CSP hash: ${hashed} sayfa → ${siteUrl}`,
);
