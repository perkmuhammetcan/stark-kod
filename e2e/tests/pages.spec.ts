import { expect, test } from "./fixtures";

/** Faz 2 kabul kriterleri: sayfalar, klavye ile gezinme, konum (üçüncü taraf yok), duyarlı düzen. */
const PAGES = [
  "/",
  "/hakkimizda",
  "/urunler",
  "/urunler/farm-technology-and-finance",
  "/iletisim",
  "/kvkk",
  "/gizlilik",
  "/haberler",
  "/haberler/stark-kod-web-sitesi-yayinda",
  "/haberler/ftf-web-uygulamasi-kullanimda-mobil-uygulama-yolda",
  // İngilizce sürüm (karar 0013)
  "/en",
  "/en/about",
  "/en/products",
  "/en/products/farm-technology-and-finance",
  "/en/news",
  "/en/news/stark-kod-website-is-live",
  "/en/contact",
];

test.use({ reducedMotion: "reduce" });

test.describe("kamuya açık sayfalar", () => {
  for (const width of [375, 768, 1440]) {
    test(`${width}px: tek h1, yatay taşma yok`, async ({ page }) => {
      // Tüm sayfalar tek testte gezilir; dev sunucusunda ilk derleme yavaş olabilir.
      test.setTimeout(PAGES.length * 10_000);
      await page.setViewportSize({ width, height: 900 });
      for (const path of PAGES) {
        await page.goto(path);
        await expect(page.locator("main h1"), path).toHaveCount(1);
        const overflow = await page.evaluate(
          () =>
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
        );
        expect(overflow, `${path} yatay taşma`).toBeLessThanOrEqual(0);
      }
    });
  }

  test('FTF, "Bir Stark Kod ürünü" olarak sunulur', async ({ page }) => {
    await page.goto("/urunler/farm-technology-and-finance");
    await expect(page.locator("main")).toContainText("Bir Stark Kod ürünü");
    await expect(page.locator("main")).not.toContainText(/FTF şirketi/i);
  });
});

test.describe("çapa bağlantıları", () => {
  test("ana sayfadaki modül kartı FTF sayfasında hedefi header altında gösterir", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    // Hidrasyon bitmeden tıklanırsa yönlendirme kaçabilir (prod'da sayfa çok hızlı gelir).
    await page.waitForLoadState("networkidle");
    await page.locator('a[href$="#akilli-uyarilar"]').first().click();
    await expect(page).toHaveURL(/#akilli-uyarilar$/);
    await page.waitForTimeout(1500);
    const { top, header } = await page.evaluate(() => ({
      top: document.getElementById("akilli-uyarilar")!.getBoundingClientRect()
        .top,
      header: document.querySelector("sk-header")!.getBoundingClientRect()
        .bottom,
    }));
    expect(top).toBeGreaterThanOrEqual(header);
    expect(top).toBeLessThan(header + 48);
  });
});

test.describe("klavye", () => {
  test('ilk Tab "İçeriğe atla"ya gider, Enter odağı içeriğe taşır', async ({
    page,
  }) => {
    await page.goto("/hakkimizda");
    await page.keyboard.press("Tab");
    await expect(page.locator(":focus")).toHaveText("İçeriğe atla");
    await page.keyboard.press("Enter");
    await expect(page.locator("main#icerik")).toBeFocused();
  });

  test("SSS klavyeyle açılır", async ({ page }) => {
    await page.goto("/urunler/farm-technology-and-finance");
    const first = page.locator("details summary").first();
    await first.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("details").first()).toHaveAttribute("open", "");
  });

  test("iletişim formu yalnızca klavyeyle doldurulup gönderilebilir", async ({
    page,
  }) => {
    // API bu testte çalışmıyor: /api/contact sözleşmesini (spec §12.1) taklit et, gövdeyi yakala.
    let body: Record<string, unknown> | undefined;
    await page.route("**/api/contact", async (route) => {
      body = route.request().postDataJSON() as Record<string, unknown>;
      await route.fulfill({ status: 202 });
    });
    await page.goto("/iletisim?konu=ftf-demo");
    await expect(page.locator("#c-topic")).toHaveValue("ftf-demo");
    await page.locator("#c-name").focus();
    await page.keyboard.type("Test Kullanıcı");
    await page.keyboard.press("Tab");
    await page.keyboard.type("test@example.com");
    await page.keyboard.press("Tab"); // kurum
    await page.keyboard.press("Tab"); // konu
    await page.keyboard.press("Tab"); // mesaj
    await page.keyboard.type("Klavyeyle gönderilen deneme mesajı.");
    await page.keyboard.press("Tab"); // KVKK bağlantısı veya onay kutusu
    await page.locator("#c-consent").focus();
    await page.keyboard.press("Space");
    await page.locator('button[type="submit"]').focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("status")).toContainText("Mesajınız alındı");
    expect(body).toMatchObject({
      name: "Test Kullanıcı",
      email: "test@example.com",
      topic: "ftf-demo",
      consent: true,
    });
    expect(body).not.toHaveProperty("website");
  });
});

test.describe("konum", () => {
  test("Google script'i yüklenmez; Teknopark İstanbul yol tarifi bağlantısı var", async ({
    page,
    baseURL,
  }) => {
    const origin = new URL(baseURL!).origin;
    const external: string[] = [];
    page.on("request", (r) => {
      // vercel.live: Vercel'in preview'lara eklediği araç çubuğu (prod'da yok; CSP de engeller).
      const url = r.url();
      if (!url.startsWith(origin) && !url.startsWith("https://vercel.live/"))
        external.push(url);
    });
    await page.goto("/iletisim");
    await page.waitForLoadState("networkidle");
    await page.locator("sk-office-map").scrollIntoViewIfNeeded();
    await page.waitForLoadState("networkidle");
    expect(external).toEqual([]);
    await expect(
      page.locator('a[data-track="map-directions"]').first(),
    ).toHaveAttribute(
      "href",
      /^https:\/\/www\.google\.com\/maps\/dir\/\?api=1&destination=Teknopark%20%C4%B0stanbul/,
    );
  });
});

test.describe("İngilizce sürüm (karar 0013)", () => {
  test("html lang, hreflang ve FTF ifadesi", async ({ page }) => {
    await page.goto("/en/products/farm-technology-and-finance");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("main")).toContainText("A Stark Kod product");
    await expect(page.locator('link[hreflang="tr"]')).toHaveAttribute(
      "href",
      /\/urunler\/farm-technology-and-finance$/,
    );
  });

  test("dil değiştirici karşılık gelen sayfaya gider", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/hakkimizda");
    await page.locator('[data-track="header-lang"]').click();
    await expect(page).toHaveURL(/\/en\/about$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("main h1")).toContainText("Meet Stark Kod");
    await page.locator('[data-track="header-lang"]').click();
    await expect(page).toHaveURL(/\/hakkimizda$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "tr");
  });
});
