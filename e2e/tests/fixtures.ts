import { test as base } from "@playwright/test";

/** BASE_URL verildiyse testler yayındaki (preview/prod) siteye koşar. */
export const isRemote = !!process.env["BASE_URL"];

/**
 * Ortak test: analitik olayları hiçbir zaman gerçek API'ye gitmez (preview, prod API'ye rewrite eder;
 * testler prod istatistiklerini kirletmemeli). İletişim formu testleri /api/contact'ı ayrıca taklit eder.
 */
export const test = base.extend<{ blockAnalytics: void }>({
  blockAnalytics: [
    async ({ page }, use) => {
      await page.route("**/api/collect", (route) =>
        route.fulfill({ status: 204 }),
      );
      await use();
    },
    { auto: true },
  ],
});

export { expect } from "@playwright/test";
