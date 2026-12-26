import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { axeSource } from "./support/axe";
// O navegador fica em Tóquio de propósito: as horas têm que sair no fuso de cada lugar, não no do aparelho.
test.use({ screenshot: "off", trace: "off", locale: "en-US", timezoneId: "Asia/Tokyo", viewport: { width: 1024, height: 900 } });
const story = (page: Page, id: string, mode = "light", extra = "", theme = "refy") =>
  page.goto(`/iframe.html?id=components-organisms-ticket--${id}&viewMode=story&globals=theme:${theme};mode:${mode}${extra}`);
async function noAxeViolations(page: Page) {
  await page.addScriptTag({ content: axeSource });
  const violations = await page.evaluate(async () => {
    const result = await (window as unknown as { axe: { run: (el: Element, opts: object) => Promise<{ violations: { id: string; nodes: unknown[] }[] }> } }).axe.run(document.querySelector("#storybook-root")!, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] }, resultTypes: ["violations"] });
    return result.violations.map((v) => `${v.id} (${v.nodes.length})`);
  });
  expect(violations).toEqual([]);
}
const root = (page: Page) => page.locator("#storybook-root");
/** Valor de um item da lista (dt/dd) pelo rótulo. */
const value = (page: Page, label: string) => root(page).locator("dt", { hasText: new RegExp(`^${label}$`) }).locator("xpath=following-sibling::dd[1]");

for (const [theme, mode] of [["refy", "light"], ["refy", "dark"], ["refy-site", "light"]]) {
  // interação: Ticket, QRCode, Badge
  test(`Ticket: hora no fuso de cada aeroporto, status em palavra, selo de necessidade por último e axe (${theme} ${mode})`, async ({ page }) => {
    await story(page, "padrao", mode, "", theme);
    const ticket = page.getByRole("article", { name: "Flight VL 482" });
    await expect(ticket).toBeVisible();
    // Porto Claro em UTC-3, Vale Norte em UTC-4: 11:30 em Porto Claro é 10:30 na chegada.
    await expect(value(page, "Boarding")).toHaveText("07:20 AM");
    await expect(value(page, "Departure")).toHaveText("08:00 AM");
    await expect(value(page, "Arrival")).toHaveText("10:30 AM");
    await expect(ticket.getByText("From Porto Claro (PCL) to Vale Norte (VNT)")).toBeAttached();
    await expect(ticket.locator("[data-status=onTime]")).toHaveText("On time");
    // O selo de cadeira de rodas vem primeiro nos dados e sai por último.
    await expect(ticket.locator("ul > li")).toHaveText(["Economy", "Priority", "Wheelchair at the gate"]);
    await expect(value(page, "Gate")).toHaveText("12");
    await expect(page.getByRole("img", { name: "Boarding pass code" })).toBeVisible();
    await expect(ticket.locator("figcaption")).toHaveText("QX7P2M");
    await noAxeViolations(page);
  });
}

// interação: Ticket
test("Ticket: hora que mudou mostra a original riscada e a nova, e o leitor de tela ouve as duas", async ({ page }) => {
  await story(page, "atrasado");
  const boarding = value(page, "Boarding");
  await expect(boarding.locator("s")).toHaveText("07:20 AM");
  await expect(boarding.locator("[data-changed]")).toHaveAttribute("aria-hidden", "true");
  await expect(boarding).toContainText("was 07:20 AM, now 08:05 AM");
  await expect(value(page, "Departure")).toContainText("was 08:00 AM, now 08:45 AM");
  // Hora atual igual à planejada não conta como mudança.
  await expect(value(page, "Arrival").locator("s")).toHaveCount(0);
  await expect(value(page, "Arrival")).toHaveText("10:30 AM");
  await expect(root(page).locator("[data-status=delayed]")).toHaveText("Delayed");
  // Terminal vazio e Grupo nulo somem, sem buraco: os campos seguintes sobem.
  await expect(root(page).locator("dt", { hasText: /^Terminal$/ })).toHaveCount(0);
  await expect(root(page).locator("dt", { hasText: /^Group$/ })).toHaveCount(0);
  await expect(root(page).locator("[data-section=fields] dt")).toHaveText(["Passenger", "Gate", "Seat", "Booking"]);
  await noAxeViolations(page);
});

// interação: Ticket
test("Ticket: ingresso sem rota usa o fuso geral; ônibus chega no dia seguinte; parte vazia fecha", async ({ page }) => {
  await story(page, "ingresso");
  const ticket = page.getByRole("article", { name: "Summer Strings Night" });
  await expect(ticket.locator("svg[class*=arrow]")).toHaveCount(0);
  await expect(value(page, "Doors")).toHaveText("Jan 22, 07:00 PM");
  await expect(value(page, "Show")).toHaveText("Jan 22, 08:30 PM");
  await expect(ticket.locator("[data-status]")).toHaveCount(0);
  await expect(ticket.locator("ul > li").last()).toHaveText("Step-free access");
  await expect(page.getByRole("img", { name: "Entry code" })).toBeVisible();

  await story(page, "onibus");
  await expect(value(page, "Departure")).toHaveText("10:40 PM");
  await expect(value(page, "Arrival")).toHaveText("06:10 AM");
  await expect(root(page).locator("[data-status=boarding]")).toHaveText("Boarding");
  await expect(root(page).locator("ul")).toHaveCount(0);

  await story(page, "sem-dados");
  const empty = page.getByRole("article", { name: "From Porto Claro (PCL) to Vale Norte (VNT)" });
  await expect(empty).toBeVisible();
  await expect(empty.locator("dl, ul, figure, p")).toHaveCount(0);
  await expect(empty.locator("> *")).toHaveCount(2);
});

// interação: Ticket, Button
test("Ticket: cancelado com palavra e ações embaixo; linha da lista sem código nem campos", async ({ page }) => {
  await story(page, "cancelado");
  await expect(root(page).locator("[data-status=cancelled]")).toHaveText("Cancelled");
  await expect(page.getByRole("img")).toHaveCount(0);
  const actions = page.getByRole("button");
  await expect(actions).toHaveText(["Rebook", "Ask for a refund"]);
  await actions.first().focus();
  await expect(actions.first()).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(actions.last()).toBeFocused();

  await story(page, "linhas");
  const rows = root(page).locator("article[data-variant=row]");
  await expect(rows).toHaveCount(3);
  await expect(rows.locator("[data-status]")).toHaveText(["On time", "Delayed", "Boarding"]);
  await expect(rows.nth(1)).toContainText("was 07:20 AM, now 08:05 AM");
  await expect(rows.locator("dl, figure, button")).toHaveCount(0);
  await noAxeViolations(page);
});

// interação: Ticket
test("Ticket: em RTL a seta vira e o destino fica do lado do fim; 320 px sem rolagem lateral", async ({ page }) => {
  await story(page, "padrao", "light", ";dir:rtl");
  await expect(page.locator("html[dir=rtl], [dir=rtl]").first()).toBeAttached();
  const arrow = root(page).locator("svg[class*=arrow]");
  await expect.poll(() => arrow.evaluate((el) => getComputedStyle(el).transform)).toBe("matrix(-1, 0, 0, 1, 0, 0)");
  const from = await root(page).getByText("PCL", { exact: true }).boundingBox();
  const to = await root(page).getByText("VNT", { exact: true }).boundingBox();
  expect(from!.x).toBeGreaterThan(to!.x);

  await page.setViewportSize({ width: 320, height: 800 });
  await story(page, "atrasado");
  await expect(value(page, "Gate")).toHaveText("15");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

// interação: Ticket
test("Ticket: código de barras em imagem sobre placa clara, com nome e o texto embaixo, também no escuro e em 320 px", async ({ page }) => {
  await story(page, "codigo-de-barras", "dark");
  const image = page.getByRole("img", { name: "Boarding barcode" });
  await expect(image).toBeVisible();
  await expect(root(page).locator("figcaption")).toHaveText("RSC 220 0205 23");
  const plate = await image.evaluate((el) => getComputedStyle(el.parentElement!).backgroundColor);
  expect(plate).toBe("rgb(255, 255, 255)");
  await noAxeViolations(page);
  await page.setViewportSize({ width: 320, height: 800 });
  await story(page, "codigo-de-barras");
  const box = await image.boundingBox();
  expect(box!.x + box!.width).toBeLessThanOrEqual(320);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
});
