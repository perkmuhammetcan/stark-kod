// Self-host yazı tipleri — spec §7.3. Çalıştırma: npm run brand:fonts  (çıktılar public/fonts/, repoya commit edilir)
// Kaynak: @fontsource-variable/{inter,outfit} (OFL-1.1). Değişken "wght" ekseni korunur.
// - latin: olduğu gibi kopyalanır (U+0000-00FF + ı dahil).
// - tr: latin-ext dosyasından yalnızca Türkçe'nin Latin-1 dışı harfleri (Ğ ğ İ Ş ş) ve ₺ alt kümelenir.
//   Tam latin-ext (~84 kB) yerine birkaç kB: mobil FCP/LCP kritik yolu kısalır.
import { copyFile, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import subsetFont from 'subset-font';

const root = fileURLToPath(new URL('../', import.meta.url));
const out = `${root}public/fonts/`;
const TR_EXTRA = 'ĞğİŞş₺';

for (const family of ['inter', 'outfit']) {
  const files = `${root}node_modules/@fontsource-variable/${family}/files/`;
  await copyFile(`${files}${family}-latin-wght-normal.woff2`, `${out}${family}-latin.woff2`);
  const ext = await readFile(`${files}${family}-latin-ext-wght-normal.woff2`);
  const tr = await subsetFont(ext, TR_EXTRA, { targetFormat: 'woff2', preserveNameIds: [0, 1, 2, 13, 14] });
  await writeFile(`${out}${family}-tr.woff2`, tr);
  console.log(`${family}: latin-ext ${(ext.length / 1024).toFixed(1)} kB → tr ${(tr.length / 1024).toFixed(1)} kB`);
}
