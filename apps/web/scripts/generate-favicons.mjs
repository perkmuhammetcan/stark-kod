// Favicon seti üretimi — spec §7.6. Kaynak: public/brand/stark-kod/stark-kod-mark.svg (değiştirilmez).
// Çalıştırma: npm run brand:favicons   (çıktılar public/ altına yazılır ve repoya commit edilir)
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = fileURLToPath(new URL('../public/', import.meta.url));
const CREAM = '#F8F4EB';
const BRAND = '#016299';
const BRAND_ON_DARK = '#4FA3D9';

const markSvg = await readFile(`${root}brand/stark-kod/stark-kod-mark.svg`, 'utf8');
const viewBox = markSvg.match(/viewBox="([^"]+)"/)[1];
const pathD = markSvg.match(/<path[^>]*\sd="([^"]+)"/)[1];

/** Kare tuval üzerinde, ortalanmış amblem (padding: kenar boşluğu oranı). */
const squareSvg = ({ size, padding, background }) => {
  const [x, y, w, h] = viewBox.split(/\s+/).map(Number);
  const side = Math.max(w, h) / (1 - 2 * padding);
  const ox = x - (side - w) / 2;
  const oy = y - (side - h) / 2;
  const bg = background
    ? `<rect x="${ox}" y="${oy}" width="${side}" height="${side}" fill="${background}"/>`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${ox} ${oy} ${side} ${side}">${bg}<path fill="${BRAND}" d="${pathD}"/></svg>`;
};

const png = (opts) =>
  sharp(Buffer.from(squareSvg(opts)))
    .png({ compressionLevel: 9 })
    .toBuffer();

/** PNG gömülü ICO dosyası (Vista+ tüm tarayıcılar destekler). */
const ico = (images) => {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = 6 + 16 * images.length;
  const entries = images.map(({ size, data }) => {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0);
    e.writeUInt8(size >= 256 ? 0 : size, 1);
    e.writeUInt16LE(1, 4); // renk düzlemi
    e.writeUInt16LE(32, 6); // bit derinliği
    e.writeUInt32LE(data.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += data.length;
    return e;
  });
  return Buffer.concat([header, ...entries, ...images.map((i) => i.data)]);
};

// 1) favicon.svg — şeffaf zemin; koyu sekme temasında açık mavi amblem
const [x, y, w, h] = viewBox.split(/\s+/).map(Number);
const pad = Math.max(w, h) * 0.04;
const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x - pad} ${y - pad} ${w + 2 * pad} ${h + 2 * pad}"><style>path{fill:${BRAND}}@media (prefers-color-scheme:dark){path{fill:${BRAND_ON_DARK}}}</style><path d="${pathD}"/></svg>\n`;
await writeFile(`${root}favicon.svg`, faviconSvg);

// 2) favicon.ico — 32 ve 48 px, şeffaf zemin
const icoImages = await Promise.all(
  [32, 48].map(async (size) => ({ size, data: await png({ size, padding: 0.04 }) })),
);
await writeFile(`${root}favicon.ico`, ico(icoImages));

// 3) apple-touch-icon (krem zemin) ve PWA ikonları (krem zemin, maskable güvenli alan)
await writeFile(
  `${root}apple-touch-icon.png`,
  await png({ size: 180, padding: 0.14, background: CREAM }),
);
await writeFile(`${root}icon-192.png`, await png({ size: 192, padding: 0.18, background: CREAM }));
await writeFile(`${root}icon-512.png`, await png({ size: 512, padding: 0.18, background: CREAM }));

// 4) site.webmanifest
const manifest = {
  name: 'Stark Kod',
  short_name: 'Stark Kod',
  lang: 'tr',
  start_url: '/',
  display: 'standalone',
  theme_color: BRAND,
  background_color: CREAM,
  icons: [
    { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any maskable' },
    { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
  ],
};
await writeFile(`${root}site.webmanifest`, `${JSON.stringify(manifest, null, 2)}\n`);

console.log(
  'Favicon seti üretildi: favicon.svg, favicon.ico, apple-touch-icon.png, icon-192.png, icon-512.png, site.webmanifest',
);
