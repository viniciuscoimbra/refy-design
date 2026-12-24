import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { axeSource } from "./support/axe";
import { settled } from "./support/settled";
// Fuso fixo: as datas da UptimeBar e o relógio falso do Countdown não mudam com a máquina.
test.use({ screenshot: "off", trace: "off", timezoneId: "America/Sao_Paulo", locale: "en-US" });
const axe = axeSource;
const story = (page: Page, id: string, mode = "light") =>
  page.goto(`/iframe.html?id=${id}&viewMode=story&globals=theme:refy;mode:${mode}`);
async function noAxeViolations(page: Page) {
  await page.addScriptTag({ content: axe });
  const violations = await page.evaluate(async () => {
    const result = await (window as unknown as { axe: { run: (el: Element, opts: object) => Promise<{ violations: { id: string; nodes: unknown[] }[] }> } }).axe.run(document.querySelector("#storybook-root")!, { resultTypes: ["violations"] });
    return result.violations.map((v) => `${v.id} (${v.nodes.length})`);
  });
  expect(violations).toEqual([]);
}
const NOW = new Date("2026-12-19T12:00:00-03:00");
const setHidden = (page: Page, hidden: boolean) =>
  page.evaluate((h) => {
    Object.defineProperty(document, "visibilityState", { configurable: true, get: () => (h ? "hidden" : "visible") });
    document.dispatchEvent(new Event("visibilitychange"));
  }, hidden);

for (const mode of ["light", "dark"]) {
  // interação: Countdown
  test(`Countdown: nome do timer muda por minuto, dígitos tabulares sem pular e axe (${mode})`, async ({ page }) => {
    await page.clock.install({ time: NOW });
    await story(page, "components-molecules-countdown--padrao", mode);
    const timer = page.getByRole("timer");
    await expect(timer).toHaveAccessibleName("Offer ends in 2 hours and 5 minutes");
    const clock = timer.locator('[aria-hidden="true"]').last();
    await expect(clock).toHaveText("02:05:09");
    await settled(page);
    const width = await clock.evaluate((el) => el.getBoundingClientRect().width);
    await page.clock.runFor(1000);
    await expect(clock).toHaveText("02:05:08");
    await expect(timer).toHaveAccessibleName("Offer ends in 2 hours and 5 minutes");
    await page.clock.runFor(8000);
    await expect(clock).toHaveText("02:05:00");
    await page.clock.runFor(1000);
    await expect(clock).toHaveText("02:04:59");
    await expect(timer).toHaveAccessibleName("Offer ends in 2 hours and 4 minutes");
    expect(await clock.evaluate((el) => el.getBoundingClientRect().width)).toBeCloseTo(width, 0);
    // O tique não vai para região live: o único status fica vazio até o fim.
    await expect(page.getByRole("status")).toHaveText("");
    await noAxeViolations(page);
  });

  test(`Countdown: caixas com rótulo no plural e axe (${mode})`, async ({ page }) => {
    await page.clock.install({ time: NOW });
    await story(page, "components-molecules-countdown--caixas", mode);
    const timer = page.getByRole("timer");
    await expect(timer).toHaveAccessibleName("Launch in 3 days, 4 hours, and 12 minutes");
    await expect(timer.locator("[data-unit]")).toHaveText(["03\ndays", "04\nhours", "12\nminutes", "00\nseconds"], { useInnerText: true });
    await noAxeViolations(page);
  });
}

test("Countdown: anuncia o fim uma vez, chama onComplete e mostra completedLabel", async ({ page }) => {
  await page.clock.install({ time: NOW });
  await story(page, "components-molecules-countdown--ao-terminar");
  const timer = page.getByRole("timer");
  await expect(timer).toHaveAccessibleName("Reserved for less than a minute");
  await expect(page.getByRole("status")).toHaveText("");
  await page.clock.runFor(8000);
  await expect(page.getByRole("status")).toHaveText("Reservation expired");
  await expect(timer).toHaveAccessibleName("Reservation expired");
  await expect(page.getByText("The seats went back on sale.")).toBeVisible();
  await page.clock.runFor(5000);
  await expect(page.getByRole("status")).toHaveText("Reservation expired");
});

test("Countdown: pausa com a aba oculta e recalcula pelo relógio ao voltar", async ({ page }) => {
  await page.clock.install({ time: NOW });
  await story(page, "components-molecules-countdown--padrao");
  const clock = page.getByRole("timer").locator('[aria-hidden="true"]').last();
  await expect(clock).toHaveText("02:05:09");
  await setHidden(page, true);
  await page.clock.runFor(5000);
  await expect(clock).toHaveText("02:05:09");
  await setHidden(page, false);
  await expect(clock).toHaveText("02:05:04");
});

test("Countdown: as caixas têm a mesma largura com a fonte de reserva e com a do tema", async ({ page }) => {
  const widths = async (block: boolean) => {
    if (block) await page.route(/\.(woff2?|ttf|otf)(\?|$)/, (route) => route.abort());
    else await page.unroute(/\.(woff2?|ttf|otf)(\?|$)/);
    await story(page, "components-molecules-countdown--idiomas");
    const timers = page.getByRole("timer");
    await expect(timers).toHaveCount(3);
    await settled(page);
    return Promise.all([0, 1, 2].map((i) => timers.nth(i).locator("[data-unit]").evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().width * 10) / 10))));
  };
  const fallback = await widths(true);
  expect(await widths(false)).toEqual(fallback);
});

test("Countdown: plural pelo Intl.PluralRules em inglês, português e espanhol; sem animação com movimento reduzido", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.install({ time: NOW });
  await story(page, "components-molecules-countdown--idiomas");
  const timers = page.getByRole("timer");
  await expect(timers.nth(0)).toHaveAccessibleName("Ends in 1 day, 1 hour, and 1 minute");
  await expect(timers.nth(1)).toHaveAccessibleName("Termina em 1 dia, 1 hora e 1 minuto");
  await expect(timers.nth(2)).toHaveAccessibleName("Termina en 1 día, 1 hora y 1 minuto");
  const pt = timers.nth(1).locator("[data-unit]");
  await expect(pt).toHaveText(["01\ndia", "01\nhora", "01\nminuto", "01\nsegundo"], { useInnerText: true });
  // CLDR: em português 0 também é singular ("00 segundo"); 59 é plural.
  // A largura de antes só vale com a fonte do tema carregada (ver tests/support/settled.ts).
  await settled(page);
  const widths = await pt.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().width));
  await page.clock.runFor(1000);
  await expect(pt.last()).toHaveText("00\nsegundo", { useInnerText: true });
  await page.clock.runFor(1000);
  await expect(pt.last()).toHaveText("59\nsegundos", { useInnerText: true });
  await expect(pt.nth(2)).toHaveText("00\nminuto", { useInnerText: true });
  // As caixas não mudam de largura quando o rótulo passa de singular para plural.
  expect(await pt.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().width))).toEqual(widths);
  expect(await timers.nth(0).locator("[data-unit] > span").first().evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
});

for (const mode of ["light", "dark"]) {
  // interação: UptimeBar
  test(`UptimeBar: grade com roving tabindex, setas, Home/End, Tooltip e axe (${mode})`, async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 700 });
    await story(page, "components-molecules-uptimebar--padrao", mode);
    const grid = page.getByRole("grid", { name: "API, last 90 days" });
    const cells = grid.getByRole("gridcell");
    await expect(cells).toHaveCount(90);
    await expect(page.getByText("99.92% uptime")).toBeVisible();
    await expect(page.getByText("90 days ago")).toBeVisible();
    await expect(grid.locator('[tabindex="0"]')).toHaveCount(1);
    await page.keyboard.press("Tab");
    const today = cells.last();
    await expect(today).toBeFocused();
    await expect(today).toHaveAccessibleName("Dec 19, 2026: Operational");
    await expect(page.getByRole("tooltip")).toContainText("Dec 19, 2026");
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowLeft");
    await expect(cells.nth(86)).toBeFocused();
    await expect(cells.nth(86)).toHaveAccessibleName("Dec 16, 2026: Partial outage. 98.38% uptime. Errors on 4% of requests for 23 minutes");
    await expect(page.getByRole("tooltip")).toContainText("Partial outage");
    await expect(cells.nth(86)).toHaveAttribute("tabindex", "0");
    await expect(grid.locator('[tabindex="0"]')).toHaveCount(1);
    await noAxeViolations(page);
    await page.keyboard.press("Home");
    await expect(cells.first()).toBeFocused();
    await page.keyboard.press("ArrowLeft");
    await expect(cells.first()).toBeFocused();
    await page.keyboard.press("End");
    await expect(cells.last()).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(grid.locator(":focus")).toHaveCount(0);
  });
}

test("UptimeBar: cada estado tem padrão próprio além da cor, e o mouse mostra a dica", async ({ page }) => {
  await story(page, "components-molecules-uptimebar--todos-os-estados");
  const cells = page.getByRole("gridcell");
  await expect(cells).toHaveCount(6);
  const looks = await cells.evaluateAll((els) => els.map((el) => { const s = getComputedStyle(el.firstElementChild!); return `${s.backgroundImage}|${s.boxShadow}`; }));
  expect(new Set(looks).size).toBe(6);
  await cells.nth(3).hover();
  await expect(page.getByRole("tooltip")).toContainText("Major outage");
  await noAxeViolations(page);
});

test("UptimeBar: em 375px mostra 30 dias sem rolar de lado; em 440px, 60", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await story(page, "components-molecules-uptimebar--pagina-de-status");
  const grid = page.getByRole("grid", { name: "API, last 30 days" });
  await expect(grid.getByRole("gridcell")).toHaveCount(30);
  await expect(page.getByText("30 days ago").first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  await page.setViewportSize({ width: 440, height: 700 });
  await expect(page.getByRole("grid", { name: "API, last 60 days" }).getByRole("gridcell")).toHaveCount(60);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  await noAxeViolations(page);
});

test("UptimeBar: porcentagem e datas no idioma (português e espanhol)", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 700 });
  await story(page, "components-molecules-uptimebar--idiomas");
  await expect(page.getByText("99,92% de disponibilidade")).toBeVisible();
  await expect(page.getByText("99,92 % de disponibilidad")).toBeVisible();
  await expect(page.getByRole("grid", { name: "API, últimos 90 dias" })).toBeVisible();
  await expect(page.getByText("90 dias atrás")).toBeVisible();
  await expect(page.getByText("hace 90 días")).toBeVisible();
  await expect(page.getByRole("grid", { name: "API, últimos 90 dias" }).getByRole("gridcell").last()).toHaveAccessibleName("19 de dez. de 2026: Operacional");
});

test("UptimeBar: no toque, a célula do dia recebe foco e mostra a dica", async ({ browser }) => {
  const context = await browser.newContext({ hasTouch: true, viewport: { width: 375, height: 700 }, timezoneId: "America/Sao_Paulo", locale: "en-US" });
  const page = await context.newPage();
  await story(page, "components-molecules-uptimebar--padrao");
  const cells = page.getByRole("grid", { name: "API, last 30 days" }).getByRole("gridcell");
  await cells.nth(26).tap();
  await expect(cells.nth(26)).toBeFocused();
  await expect(page.getByRole("tooltip")).toContainText("Partial outage");
  await context.close();
});

const stories = {
  countdown: ["padrao", "caixas", "oferta-relampago", "ao-terminar", "tamanhos", "idiomas"],
  uptimebar: ["padrao", "pagina-de-status", "incidente-atual", "sem-historico", "trinta-dias", "todos-os-estados", "idiomas"],
};
for (const mode of ["light", "dark"])
  for (const [family, ids] of Object.entries(stories))
    for (const id of ids)
      test(`axe: ${family}--${id} (${mode})`, async ({ page }) => {
        await page.clock.install({ time: NOW });
        await story(page, `components-molecules-${family}--${id}`, mode);
        await expect(page.locator("#storybook-root > *").first()).toBeVisible();
        if (id === "ao-terminar") {
          await page.clock.runFor(9000);
          await expect(page.getByRole("status")).toHaveText("Reservation expired");
        }
        await noAxeViolations(page);
      });
