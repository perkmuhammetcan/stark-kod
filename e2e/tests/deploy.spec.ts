import { expect, isRemote, test } from "./fixtures";

/**
 * Yayın kontrolleri (spec §16 Faz 5, §14.1): yalnızca BASE_URL ile Vercel preview/prod'a karşı koşar.
 * Güvenlik başlıkları, CSP ihlali olmaması, /api rewrite'ı, 404, noindex ve SEO dosyaları.
 */
test.skip(!isRemote, "yalnızca yayındaki siteye karşı (BASE_URL)");

const PAGES = [
  "/",
  "/hakkimizda",
  "/urunler",
  "/urunler/farm-technology-and-finance",
  "/iletisim",
];

test("güvenlik başlıkları", async ({ request }) => {
  const res = await request.get("/");
  expect(res.status()).toBe(200);
  const h = res.headers();
  expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(h["strict-transport-security"]).toContain("max-age=");
  expect(h["x-content-type-options"]).toBe("nosniff");
  expect(h["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(h["permissions-policy"]).toContain("camera=()");
});

test("sayfalarda CSP ihlali ve konsol hatası yok, uygulama hidrasyonu tamam", async ({
  page,
}) => {
  const problems: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error" && !m.text().includes("vercel.live"))
      problems.push(m.text());
  });
  for (const path of PAGES) {
    await page.goto(path);
    await expect(page.locator("sk-root[ng-version]"), path).toBeAttached();
    await page.waitForLoadState("networkidle");
  }
  await page.goto("/panel/giris");
  await expect(
    page.getByRole("heading", { name: "Yönetici girişi" }),
  ).toBeVisible();
  expect(problems).toEqual([]);
});

test("/api rewrite: health uç noktası API container'ına ulaşır", async ({
  request,
}) => {
  const res = await request.get("/api/health");
  expect(res.status()).toBe(200);
  expect(await res.json()).toMatchObject({ status: "ok" });
});

test("bilinmeyen yol 404 döner", async ({ request }) => {
  const res = await request.get("/boyle-bir-sayfa-yok");
  expect(res.status()).toBe(404);
});

test("panel noindex, robots ve sitemap", async ({ page, request }) => {
  await page.goto("/panel/giris");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );

  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /panel");
  expect(robots).toMatch(/Sitemap: https:\/\/\S+\/sitemap\.xml/);

  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  expect(await sitemap.text()).not.toContain("/panel");
});
