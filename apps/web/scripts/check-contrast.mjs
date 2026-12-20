// WCAG 2.1 kontrast doğrulaması — tokens.css ile aynı değerler (spec §7.2, docs/decisions/design-system.md).
// Çalıştırma: npm run check:contrast   (AA altında bir çift varsa çıkış kodu 1)
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const tokensPath = fileURLToPath(new URL('../src/styles/tokens.css', import.meta.url));
const css = readFileSync(tokensPath, 'utf8');

/** tokens.css içindeki `--color-<ad>: #hex;` tanımlarını okur. */
const palette = Object.fromEntries(
  [...css.matchAll(/--color-([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)].map((m) => [m[1], m[2]]),
);

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};

// [ön plan, arka plan, minimum oran, kullanım]
// 4.5 = normal metin (AA), 3 = büyük metin / arayüz bileşeni (AA)
const pairs = [
  // Stark Kod — açık zemin
  ['navy-800', 'cream-50', 4.5, 'Ana metin / başlıklar (krem zemin)'],
  ['navy-600', 'cream-50', 4.5, 'İkincil metin (krem zemin)'],
  ['navy-600', 'cream-100', 4.5, 'İkincil metin (muted zemin)'],
  ['navy-800', 'white', 4.5, 'Kart metni'],
  ['navy-600', 'white', 4.5, 'Kart ikincil metni'],
  ['brand-600', 'cream-50', 4.5, 'Bağlantı (krem zemin)'],
  ['brand-600', 'white', 4.5, 'Bağlantı (kart)'],
  ['brand-700', 'cream-50', 4.5, 'Bağlantı hover (krem zemin)'],
  ['white', 'brand-600', 4.5, 'Birincil buton metni'],
  ['white', 'brand-700', 4.5, 'Birincil buton hover'],
  ['navy-800', 'navy-100', 4.5, 'İkincil buton metni'],
  ['brand-700', 'brand-50', 4.5, 'Badge (mavi)'],
  ['danger-600', 'cream-50', 4.5, 'Hata metni'],
  ['white', 'danger-600', 4.5, 'Tehlikeli buton'],
  ['success-700', 'cream-50', 4.5, 'Başarı metni'],
  ['navy-400', 'cream-50', 3, 'Form alanı kenarlığı (arayüz bileşeni)'],
  ['brand-600', 'cream-50', 3, 'Odak halkası'],
  // Stark Kod — koyu zemin (.dark bölümler, hero, footer)
  ['cream-50', 'navy-950', 4.5, 'Metin (koyu zemin)'],
  ['navy-300', 'navy-950', 4.5, 'İkincil metin (koyu zemin)'],
  ['navy-300', 'navy-900', 4.5, 'İkincil metin (koyu kart)'],
  ['brand-300', 'navy-950', 4.5, 'Bağlantı / vurgu (koyu zemin)'],
  ['navy-950', 'brand-300', 4.5, 'Birincil buton metni (koyu zemin)'],
  ['danger-300', 'navy-950', 4.5, 'Hata metni (koyu zemin)'],
  ['danger-300', 'navy-900', 4.5, 'Hata metni (koyu kart)'],
  ['navy-500', 'navy-950', 3, 'Form alanı kenarlığı (koyu zemin)'],
  ['brand-300', 'navy-950', 3, 'Odak halkası (koyu zemin)'],
  // FTF — açık zemin
  ['ftf-forest-700', 'cream-50', 4.5, 'FTF birincil (krem zemin)'],
  ['white', 'ftf-forest-700', 4.5, 'FTF birincil buton metni'],
  ['white', 'ftf-forest-800', 4.5, 'FTF birincil buton hover'],
  ['ftf-forest-800', 'ftf-forest-50', 4.5, 'FTF badge'],
  ['navy-800', 'ftf-wheat-500', 4.5, 'FTF vurgu butonu metni (buğday)'],
  ['ftf-wheat-700', 'cream-50', 4.5, 'FTF vurgu metni (krem zemin)'],
  // FTF — koyu zemin
  ['cream-50', 'ftf-forest-950', 4.5, 'Metin (FTF koyu zemin)'],
  ['ftf-forest-200', 'ftf-forest-950', 4.5, 'İkincil metin (FTF koyu zemin)'],
  ['ftf-forest-300', 'ftf-forest-950', 4.5, 'FTF vurgu (koyu zemin)'],
  ['ftf-forest-950', 'ftf-forest-300', 4.5, 'FTF buton metni (koyu zemin)'],
  ['ftf-wheat-400', 'ftf-forest-950', 4.5, 'Buğday rakam / vurgu (FTF koyu zemin)'],
  ['ftf-wheat-400', 'navy-950', 4.5, 'Buğday vurgu (Stark koyu zemin)'],
];

const get = (name) => (name === 'white' ? '#FFFFFF' : palette[name]);
let failures = 0;
const rows = pairs.map(([fg, bg, min, use]) => {
  const f = get(fg);
  const b = get(bg);
  if (!f || !b) throw new Error(`Token bulunamadı: ${!f ? fg : bg}`);
  const r = ratio(f, b);
  const ok = r >= min;
  if (!ok) failures++;
  return {
    kullanım: use,
    ön: `${fg} ${f}`,
    arka: `${bg} ${b}`,
    oran: r.toFixed(2),
    hedef: min,
    sonuç: ok ? '✅' : '❌',
  };
});

console.table(rows);
console.log(
  failures
    ? `\n${failures} çift AA hedefinin altında.`
    : `\nTüm ${rows.length} çift AA hedefini karşılıyor.`,
);
process.exit(failures ? 1 : 0);
