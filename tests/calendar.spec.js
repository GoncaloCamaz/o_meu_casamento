// @ts-check
const { test, expect, devices } = require("@playwright/test");

// Usa o user agent/ecrã do dispositivo, mas mantém o browser do projeto
const comoDispositivo = (nome) => {
  const { defaultBrowserType, ...resto } = devices[nome];
  return resto;
};

const GOOGLE = /^https:\/\/calendar\.google\.com\/calendar\/render\?action=TEMPLATE/;

test.describe("no iPhone", () => {
  test.use(comoDispositivo("iPhone 13"));

  test("o botão abre o Calendário da Apple e o Google fica como alternativa", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("#calPrimary")).toHaveAttribute(
      "href",
      "casamento.ics",
    );
    await expect(page.locator("#calAlt")).toHaveAttribute("href", GOOGLE);
    await expect(page.locator("#calAlt")).toHaveText(
      "ou adicionar ao Google Calendar",
    );
  });
});

test.describe("no Android", () => {
  test.use(comoDispositivo("Pixel 7"));

  test("o botão abre o Google Calendar e o .ics fica como alternativa", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("#calPrimary")).toHaveAttribute("href", GOOGLE);
    await expect(page.locator("#calPrimary")).toHaveAttribute(
      "target",
      "_blank",
    );
    await expect(page.locator("#calAlt")).toHaveAttribute(
      "href",
      "casamento.ics",
    );
    await expect(page.locator("#calAlt")).toHaveText(
      "ou descarregar para Apple / Outlook",
    );
  });
});

test("o ficheiro .ics é válido e bate certo com o link do Google", async ({
  page,
  request,
}) => {
  const res = await request.get("/casamento.ics");
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("text/calendar");

  const bytes = await res.body();
  const texto = bytes.toString("utf8");

  // RFC 5545: linhas terminadas em CRLF, no máximo 75 bytes cada
  expect(texto.endsWith("\r\n")).toBe(true);
  const linhas = texto.split("\r\n").slice(0, -1);
  for (const linha of linhas) {
    expect(Buffer.byteLength(linha, "utf8")).toBeLessThanOrEqual(75);
    expect(linha).not.toContain("\n");
  }

  // Campos obrigatórios e datas
  for (const campo of [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:",
    "BEGIN:VEVENT",
    "UID:",
    "DTSTAMP:",
    "DTSTART:20270703T120000Z",
    "DTEND:20270704T020000Z",
    "END:VEVENT",
    "END:VCALENDAR",
  ]) {
    expect(linhas.some((l) => l.startsWith(campo))).toBe(true);
  }

  // O link do Google tem de ter as mesmas horas que o .ics
  await page.goto("/");
  const google = await page
    .locator('a[href^="https://calendar.google.com"]')
    .first()
    .getAttribute("href");
  expect(decodeURIComponent(google ?? "")).toContain(
    "dates=20270703T120000Z/20270704T020000Z",
  );
});
