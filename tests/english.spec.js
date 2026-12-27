// @ts-check
const { test, expect } = require("@playwright/test");

const lisboa = (hora, dia = "2027-07-03") => new Date(`${dia}T${hora}+01:00`);

async function abrirEm(page, url, data) {
  const erros = [];
  page.on("pageerror", (e) => erros.push(e.message));
  page.on("requestfailed", (r) => erros.push(`falhou ${r.url()}`));
  page.on("response", (r) => {
    if (r.status() >= 400) erros.push(`${r.status()} ${r.url()}`);
  });
  await page.clock.install({ time: data });
  await page.clock.pauseAt(data);
  await page.goto(url);
  return erros;
}

test("o menu troca de português para inglês e volta", async ({ page }) => {
  await page.goto("/");
  await page.locator("#menuBtn").click();
  await page.locator(".lang-switch a", { hasText: "EN" }).click();
  await expect(page).toHaveURL(/\/en\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("#heroTitle")).toHaveText("We're Getting Married!");

  await page.locator("#menuBtn").click();
  await expect(page.locator(".lang-switch [aria-current]")).toHaveText("EN");
  await page.locator(".lang-switch a", { hasText: "PT" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator("#heroTitle")).toHaveText("Vamos Casar!");
});

test("a versão inglesa carrega tudo (fotos, estilos, script) sem erros", async ({
  page,
}) => {
  const erros = await abrirEm(page, "/en/", lisboa("10:00:00", "2026-12-27"));
  await page.waitForLoadState("networkidle");
  await expect(page.locator("#countdown")).toBeVisible();
  await expect(page.locator("#cd-days")).not.toHaveText("00");
  const fundo = await page
    .locator(".hero-bg")
    .evaluate((el) => getComputedStyle(el).backgroundImage);
  expect(fundo).toContain("foto.webp");
  expect(erros).toEqual([]);
});

test("na versão inglesa, as fases do dia, WhatsApp e calendário vêm em inglês", async ({
  page,
}) => {
  const erros = await abrirEm(page, "/en/", lisboa("13:30:00"));
  await expect(page.locator("#heroTitle")).toHaveText("We're getting married!");
  await expect(page.locator("#heroSubtitle")).toContainText("at the altar");

  await page.clock.runFor(60 * 60 * 1000); // 14:30
  await expect(page.locator("#heroTitle")).toHaveText("We're married!!");
  await expect(page.locator("#heroSubtitle")).toContainText("off to the party");
  await expect(page.locator("#heroMaps")).toBeVisible();
  await expect(page.locator("#heroTable")).toBeVisible();
  await expect(page.locator("#heroTable")).toHaveText(/Find my table/);
  await expect(page.locator("#heroTable")).toHaveAttribute(
    "href",
    /^https:\/\/planner\.quintacasalcamaz\.pt\/m\//,
  );

  const whatsapp = await page.locator("#whatsappGoncalo").getAttribute("href");
  expect(decodeURIComponent(whatsapp ?? "")).toContain(
    "I'm confirming my attendance",
  );

  // Browsers não-Apple: o .ics inglês fica como alternativa
  await expect(page.locator("#calAlt")).toHaveAttribute("href", "wedding.ics");
  await expect(page.locator("#calAlt")).toHaveText(
    "or download for Apple / Outlook",
  );
  expect(erros).toEqual([]);
});

test("o .ics inglês é válido e tem as mesmas horas", async ({ request }) => {
  const res = await request.get("/en/wedding.ics");
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("text/calendar");
  const texto = (await res.body()).toString("utf8");
  expect(texto.endsWith("\r\n")).toBe(true);
  for (const linha of texto.split("\r\n").slice(0, -1)) {
    expect(Buffer.byteLength(linha, "utf8")).toBeLessThanOrEqual(75);
  }
  expect(texto).toContain("DTSTART:20270703T120000Z");
  expect(texto).toContain("DTEND:20270704T020000Z");
  expect(texto).toContain("SUMMARY:Margarida & Gonçalo's Wedding");
});

test("o convite em inglês abre o site em inglês", async ({ page }) => {
  await page.goto("/en/invite/");
  await expect(page.locator("#inviteHint")).toHaveText(
    "Tap to open the invitation",
  );
  await page.locator("#envelopeClip").click();
  await page.waitForURL((url) => url.pathname === "/en/");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});
