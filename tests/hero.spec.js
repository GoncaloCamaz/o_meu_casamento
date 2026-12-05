// @ts-check
const { test, expect } = require("@playwright/test");

test("os botões do hero ficam totalmente visíveis sem fazer scroll", async ({ page }) => {
  await page.goto("/");
  const acoes = page.locator(".hero-actions");
  await expect(acoes).toBeInViewport();
  await expect
    .poll(() => acoes.evaluate((el) => getComputedStyle(el).opacity))
    .toBe("1");
});
