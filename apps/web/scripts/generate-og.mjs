// Paylaşım (Open Graph) görseli — spec §8.3. 1200×630 PNG, public/og/stark-kod.png.
// Kaynak: koyu zemin logosu (değiştirilmez, yalnızca yerleştirilir). Çalıştırma: npm run brand:og
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = fileURLToPath(new URL('../public/', import.meta.url));
// tokens.css: navy-950, cream-50, navy-300, brand-300
const NAVY_950 = '#0E1A22';
const CREAM = '#F8F4EB';
const MUTED = '#A0B0BA';
const ACCENT = '#4FA3D9';

const W = 1200;
const H = 630;
const logo = await readFile(`${root}brand/stark-kod/stark-kod-logo-dark-bg.svg`);
const logoH = 380;
const logoPng = await sharp(logo, { density: 300 }).resize({ height: logoH }).png().toBuffer();
const { width: logoW } = await sharp(logoPng).metadata();

const text = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <rect width="${W}" height="${H}" fill="${NAVY_950}"/>
  <rect x="0" y="${H - 10}" width="${W}" height="10" fill="${ACCENT}"/>
  <g font-family="Segoe UI, Inter, Helvetica, Arial, sans-serif">
    <text x="490" y="250" fill="${CREAM}" font-size="50" font-weight="700">Gerçek sektör sorunlarına</text>
    <text x="490" y="315" fill="${CREAM}" font-size="50" font-weight="700">kalıcı yazılımlar.</text>
    <text x="490" y="390" fill="${MUTED}" font-size="28">Teknopark İstanbul · Amiral ürün: FTF</text>
  </g>
</svg>`;

const out = await sharp(Buffer.from(text))
  .composite([{ input: logoPng, left: Math.round((480 - logoW) / 2) + 20, top: Math.round((H - logoH) / 2) }])
  .png({ compressionLevel: 9 })
  .toBuffer();
await writeFile(`${root}og/stark-kod.png`, out);
console.log(`og/stark-kod.png yazıldı (${(out.length / 1024).toFixed(0)} kB)`);
