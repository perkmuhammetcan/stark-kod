import { expect, isRemote, test } from "./fixtures";

test.describe("prefers-reduced-motion: reduce", () => {
  test.use({ reducedMotion: "reduce" });

  test("Lenis devre dışı, efektler statik", async ({ page }) => {
    test.skip(isRemote, "styleguide yalnızca dev build'de var");
    await page.goto("/_styleguide");
    await page.waitForLoadState("networkidle");

    // Lenis hiç başlatılmaz: <html> üzerinde lenis sınıfı yok.
    await expect(page.locator("html")).not.toHaveClass(/lenis/);

    // WebGL yerine statik gradyan; canvas yok.
    await expect(page.locator("sk-threads canvas")).toHaveCount(0);

    // SplitText metni bölmez (GSAP SplitText çalışmadı).
    const heading = page.locator("[sksplittext]").first();
    await heading.scrollIntoViewIfNeeded();
    await expect(heading.locator("div, span")).toHaveCount(0);

    // LogoLoop kaymaz: animasyonlu iz yok, durdur düğmesi gerekmez.
    await expect(page.locator("sk-logo-loop .track")).toHaveCount(0);

    // Reveal öğeleri gizlenmez/kaydırılmaz.
    const reveal = page.locator("[skreveal] li").first();
    await reveal.scrollIntoViewIfNeeded();
    await expect(reveal).toHaveCSS("opacity", "1");
    await expect(reveal).toHaveCSS("transform", "none");

    // CountUp doğrudan son değeri gösterir.
    await expect(page.locator("sk-count-up").first()).toContainText("12.500+");
  });

  test("mobil menü animasyonsuz açılır ve Escape ile kapanır", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");
    const toggle = page.getByRole("button", { name: "Menüyü aç" });
    await toggle.click();
    const menu = page.getByRole("navigation", { name: "Mobil menü" });
    await expect(menu).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", { name: "Menüyü aç" })).toBeFocused();
    await expect(page.locator("#mobile-menu")).toHaveAttribute("inert", "");
  });
});

test.describe("prefers-reduced-motion: no-preference", () => {
  test.use({ reducedMotion: "no-preference" });

  test("Lenis masaüstünde etkin", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveClass(/lenis/);
  });

  test("/panel rotalarında Lenis kapalı (yerel kaydırma)", async ({ page }) => {
    await page.goto("/panel");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("html")).not.toHaveClass(/lenis/);
  });
});
