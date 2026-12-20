# Faz 2 — Lighthouse (mobil, yerel prod build)

- **Tarih:** 2026-12-20 · Lighthouse 12, mobil form faktörü, simüle 4G yavaş + 4× CPU.
- **Kurulum:** `npm run build` → `npx serve dist/web/browser`, Chromium 161 (headless).
- `SITE_URL` boş olduğundan canonical/sitemap `http://localhost:4200` ile üretildi.

| Sayfa | Perf | A11y | Best Pr. | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| `/` | 92 | 100 | 100 | 100 | 2.6 s | 0.007 | 130 ms |
| `/hakkimizda` | 93 | 100 | 100 | 100 | 2.6 s | 0.021 | 70 ms |
| `/urunler` | 92 | 100 | 100 | 100 | 2.8 s | 0 | 70 ms |
| `/urunler/farm-technology-and-finance` | 90 | 100 | 100 | 100 | 2.6 s | 0.063 | 190 ms |
| `/iletisim` | 92 | 100 | 100 | 100 | 2.7 s | 0.001 | 70 ms |
| `/kvkk` | 94 | 100 | 100 | 100 | 2.5 s | 0.002 | 70 ms |
| `/gizlilik`* | 94–98 | 100 | 100 | 100 | 2.0–2.5 s | 0.008 | 70–80 ms |

\* Son turda zaman aşımına uğradı; değerler aynı build'in önceki iki turundan.

Yerel ölçümler turdan tura ±3 puan oynar. İlk ölçüm (düzeltmelerden önce) Perf 59–94 idi;
yapılanlar için bkz. `docs/decisions/0003-faz2-kararlari.md` §3–7.
