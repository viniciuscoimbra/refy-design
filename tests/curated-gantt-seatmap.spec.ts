import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { readFileSync } from "node:fs";
test.use({ screenshot: "off", trace: "off" });
const axe = readFileSync("node_modules/axe-core/axe.min.js", "utf8");
const story = (page: Page, id: string, mode = "light") =>
  page.goto(`/iframe.html?id=${id}&viewMode=story&globals=theme:refy;mode:${mode}`);
async function noAxeViolations(page: Page) {
  await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => undefined))));
  await page.addScriptTag({ content: axe });
  const violations = await page.evaluate(async () => {
    const result = await (window as unknown as { axe: { run: (el: Element, opts: object) => Promise<{ violations: { id: string; nodes: unknown[] }[] }> } }).axe.run(document.querySelector("#storybook-root")!, { resultTypes: ["violations"] });
    return result.violations.map((v) => `${v.id} (${v.nodes.length})`);
  });
  expect(violations).toEqual([]);
}
async function noPageScrollX(page: Page) {
  const widths = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, body: document.body.scrollWidth, view: window.innerWidth }));
  expect(widths.doc).toBeLessThanOrEqual(widths.view);
  expect(widths.body).toBeLessThanOrEqual(widths.view);
}

const BETA = "Beta launch, March 3 to March 21, 60% complete, late, owner Fábio, after Payments API";
const RESEARCH = "User research, January 11 to January 29, 100% complete, done, owner Ana";
const PUBLIC = "Public launch, milestone, April 30, planned, after Mobile app and Beta launch";

for (const mode of ["light", "dark"]) {
  // interação: Gantt
  test(`Gantt: treegrid com setas entre linhas, grupos que abrem e fecham e nome completo da barra (${mode})`, async ({ page }) => {
    await story(page, "components-organisms-gantt--padrao", mode);
    const grid = page.getByRole("treegrid", { name: "Product roadmap" });
    await expect(grid.locator("[role='row'][tabindex='0']")).toHaveCount(1);
    await expect(grid.getByRole("row", { name: BETA })).toBeVisible();
    await expect(grid.getByRole("gridcell", { name: BETA })).toBeVisible();
    const design = grid.getByRole("row", { name: "Design, 3 items" });
    await expect(design).toHaveAttribute("aria-expanded", "true");
    await expect(design).toHaveAttribute("aria-level", "1");

    await page.keyboard.press("Tab");
    await expect(design).toBeFocused();
    await page.keyboard.press("ArrowDown");
    const research = grid.getByRole("row", { name: RESEARCH });
    await expect(research).toBeFocused();
    await expect(research).toHaveAttribute("aria-level", "2");
    await expect(grid.locator("[role='row'][tabindex='0']")).toHaveCount(1);
    await page.keyboard.press("ArrowLeft");
    await expect(design).toBeFocused();
    await page.keyboard.press("ArrowLeft");
    await expect(design).toHaveAttribute("aria-expanded", "false");
    await expect(research).toHaveCount(0);
    await page.keyboard.press("ArrowDown");
    await expect(grid.getByRole("row", { name: "Build, 2 items" })).toBeFocused();
    await page.keyboard.press("ArrowUp");
    await page.keyboard.press("ArrowRight");
    await expect(design).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("ArrowRight");
    await expect(research).toBeFocused();
    await page.keyboard.press("End");
    await expect(grid.getByRole("row", { name: PUBLIC })).toBeFocused();
    await page.keyboard.press("Home");
    await expect(design).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(design).toHaveAttribute("aria-expanded", "false");
    await page.keyboard.press(" ");
    await expect(design).toHaveAttribute("aria-expanded", "true");
    // Cabeçalho de datas, linha de hoje e legenda por status.
    await expect(grid.getByRole("columnheader").nth(1)).toContainText("Jan 2027");
    await expect(grid.getByRole("columnheader").nth(1)).toContainText("Today");
    await expect(page.getByRole("list", { name: "Status" }).getByRole("listitem")).toHaveText(["planned", "on track", "at risk", "late", "done"]);
    await noAxeViolations(page);
  });
}

test("Gantt: Enter e clique abrem o item; grupo começa fechado com defaultCollapsed", async ({ page }) => {
  await story(page, "components-organisms-gantt--abrir-item");
  const grid = page.getByRole("treegrid", { name: "Product roadmap" });
  const status = page.locator("#storybook-root").getByRole("status");
  await expect(grid.getByRole("row", { name: "Design, 3 items" })).toHaveAttribute("aria-expanded", "false");
  await expect(grid.getByRole("row", { name: RESEARCH })).toHaveCount(0);
  // Nada aberto: nenhuma linha marcada como selecionada.
  await expect(grid.locator("[role='row'][aria-selected]")).toHaveCount(0);
  await page.keyboard.press("Tab");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await expect(grid.getByRole("row", { name: /^Payments API,/ })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(status).toHaveText("Opened: Payments API");
  // selectedId marca a linha aberta; as demais linhas de item ficam aria-selected="false".
  await expect(grid.getByRole("row", { name: /^Payments API,/ })).toHaveAttribute("aria-selected", "true");
  await expect(grid.locator("[role='row'][aria-selected='true']")).toHaveCount(1);
  await grid.getByRole("row", { name: BETA }).click();
  await expect(status).toHaveText("Opened: Beta launch");
  await expect(grid.getByRole("row", { name: BETA })).toBeFocused();
  await expect(grid.getByRole("row", { name: BETA })).toHaveAttribute("aria-selected", "true");
  await expect(grid.getByRole("row", { name: /^Payments API,/ })).toHaveAttribute("aria-selected", "false");
  // O destaque é visível: o nome da linha aberta tem outro fundo que o da linha vizinha.
  const bg = (name: RegExp) => grid.getByRole("row", { name }).getByRole("rowheader").evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(await bg(/^Beta launch,/)).not.toBe(await bg(/^Payments API,/));
  await noAxeViolations(page);
});

test("Gantt: escala por trimestre e por semana, marco e linha de hoje rolada para a vista", async ({ page }) => {
  await story(page, "components-organisms-gantt--por-trimestre");
  const head = page.getByRole("treegrid").getByRole("columnheader").nth(1);
  await expect(head).toContainText("Q1 2027");
  await expect(head).toContainText("Q4 2027");
  await expect(page.getByRole("row", { name: "General availability, milestone, October 1, planned, after One-page checkout and Loyalty program" })).toBeVisible();
  await story(page, "components-organisms-gantt--por-semana");
  const scroller = page.getByRole("treegrid").locator("..");
  await expect.poll(() => scroller.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  await expect(page.getByText("Today", { exact: true })).toBeInViewport();
  await noAxeViolations(page);
});

test("Gantt: em 375px a página não rola de lado, a linha do tempo rola por dentro com os nomes fixos", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await story(page, "components-organisms-gantt--celular");
  const grid = page.getByRole("treegrid", { name: "Product roadmap" });
  await expect(grid).toBeVisible();
  await noPageScrollX(page);
  const scroller = grid.locator("..");
  expect(await scroller.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  await scroller.evaluate((el) => { el.scrollLeft = 0; });
  const name = grid.getByRole("rowheader").filter({ hasText: "Mobile app" });
  const before = (await name.boundingBox())!.x;
  await grid.getByRole("row", { name: /^Mobile app,/ }).focus();
  await expect.poll(() => scroller.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  // A coluna de nomes fica parada enquanto a linha do tempo anda.
  expect(Math.round((await name.boundingBox())!.x)).toBe(Math.round(before));
  for (const row of await grid.getByRole("row").all()) expect((await row.boundingBox())!.height).toBeGreaterThanOrEqual(24);
  await noPageScrollX(page);
  await noAxeViolations(page);
});

for (const mode of ["light", "dark"]) {
  // interação: SeatMap
  test(`SeatMap: grid com setas pulando o corredor, ocupado anunciado e não selecionável, contagem na região live (${mode})`, async ({ page }) => {
    await story(page, "components-organisms-seatmap--padrao", mode);
    const grid = page.getByRole("grid", { name: "Choose your seats" });
    const status = page.locator("#storybook-root").getByRole("status");
    await expect(grid).toHaveAttribute("aria-multiselectable", "true");
    await expect(grid.locator("[role='gridcell'][tabindex='0']")).toHaveCount(1);
    await expect(status).toHaveText("No seats selected");

    const taken = grid.getByRole("gridcell", { name: "Seat 1A, window, Comfort, $45, occupied" });
    await expect(taken).toHaveAttribute("aria-disabled", "true");
    // aria-disabled: o Playwright não clica em controle desativado sem force; o clique não escolhe nada.
    await taken.click({ force: true });
    await expect(taken).toHaveAttribute("aria-selected", "false");
    await expect(status).toHaveText("No seats selected");
    await expect(taken).toBeFocused();

    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await expect(grid.getByRole("gridcell", { name: "Seat 1C, aisle, Comfort, $45, available" })).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(grid.getByRole("gridcell", { name: "Seat 1D, aisle, Comfort, $45, available" })).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    const d2 = grid.getByRole("gridcell", { name: "Seat 2D, aisle, Comfort, $45, selected" });
    await expect(d2).toBeFocused();
    await expect(d2).toHaveAttribute("aria-selected", "true");
    await expect(status).toHaveText("1 of 2 seats selected: 2D");
    await page.keyboard.press("ArrowUp");
    await page.keyboard.press(" ");
    await expect(status).toHaveText("2 of 2 seats selected: 1D, 2D");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Enter");
    await expect(status).toHaveText("You can pick up to 2 seats");
    await expect(grid.getByRole("gridcell", { name: /^Seat 1E,/ })).toHaveAttribute("aria-selected", "false");
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("Enter");
    await expect(status).toHaveText("1 of 2 seats selected: 2D");

    await page.keyboard.press("End");
    await expect(grid.getByRole("gridcell", { name: /^Seat 1F, window,/ })).toBeFocused();
    await page.keyboard.press("Home");
    await expect(taken).toBeFocused();
    await page.keyboard.press("Control+End");
    await expect(grid.getByRole("gridcell", { name: /^Seat 12F,/ })).toBeFocused();
    await expect(grid.getByRole("gridcell", { name: "Seat 10A, window, Emergency exit, $30, blocked" })).toHaveAttribute("aria-disabled", "true");
    // As letras das colunas são só visuais; o assento mostra o rótulo inteiro, o mesmo que abre o nome.
    await expect(grid.getByRole("columnheader")).toHaveCount(0);
    await expect(grid.locator("[aria-hidden='true']").first()).toHaveText("ABCDEF");
    await expect(grid.getByRole("gridcell", { name: /^Seat 7C,/ })).toHaveText("7C");
    await expect(grid.getByRole("rowheader").first()).toHaveText("1");
    await noAxeViolations(page);
  });
}

test("SeatMap: com max 1 escolher outro assento troca; cinema mostra a tela e assentos de corredor", async ({ page }) => {
  await story(page, "components-organisms-seatmap--um-assento");
  const grid = page.getByRole("grid", { name: "Choose your seats" });
  const status = page.locator("#storybook-root").getByRole("status");
  await expect(grid).toHaveAttribute("aria-multiselectable", "false");
  await expect(status).toHaveText("1 of 1 seat selected: 7C");
  await grid.getByRole("gridcell", { name: /^Seat 7D,/ }).click();
  await expect(grid.getByRole("gridcell", { name: /^Seat 7D,.*selected$/ })).toHaveAttribute("aria-selected", "true");
  await expect(grid.getByRole("gridcell", { name: /^Seat 7C,.*available$/ })).toHaveAttribute("aria-selected", "false");
  await expect(status).toHaveText("1 of 1 seat selected: 7D");

  await story(page, "components-organisms-seatmap--cinema");
  await expect(page.getByText("Screen", { exact: true })).toBeVisible();
  const cinema = page.getByRole("grid", { name: "Choose your seats" });
  await expect(cinema.getByRole("gridcell", { name: "Seat A2, aisle, Standard, $14, available" })).toBeVisible();
  await expect(cinema.getByRole("gridcell", { name: "Seat H6, Recliner, $22, occupied" })).toHaveAttribute("aria-disabled", "true");
  await noAxeViolations(page);
});

test("SeatMap: em 375px a página não rola de lado, o mapa rola por dentro e os assentos têm pelo menos 24px", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await story(page, "components-organisms-seatmap--celular");
  const grid = page.getByRole("grid", { name: "Choose your seats" });
  await expect(grid).toBeVisible();
  await noPageScrollX(page);
  const scroller = grid.locator("../..");
  expect(await scroller.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  for (const seat of (await grid.getByRole("gridcell").all()).slice(0, 24)) {
    const box = (await seat.boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(24);
    expect(box.height).toBeGreaterThanOrEqual(24);
  }
  await page.keyboard.press("Tab");
  await page.keyboard.press("End");
  const last = grid.getByRole("gridcell", { name: /^Seat A18,/ });
  await expect(last).toBeFocused();
  await expect(last).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page.locator("#storybook-root").getByRole("status")).toHaveText("1 of 2 seats selected: A18");
  await noPageScrollX(page);
  await noAxeViolations(page);
});

// Contraste: o texto da linha do tempo, a pílula "Hoje", a porcentagem e o rótulo dos assentos sobre
// cada categoria passam em todos os temas, claro e escuro.
const themes = ["refy-site", "cobalto", "gradient", "terracota", "vidro"];
for (const theme of themes)
  for (const mode of ["light", "dark"])
    test(`Gantt e SeatMap: contraste no tema ${theme} (${mode})`, async ({ page }) => {
      for (const id of ["components-organisms-gantt--padrao", "components-organisms-seatmap--padrao", "components-organisms-seatmap--cinema"]) {
        await page.goto(`/iframe.html?id=${id}&viewMode=story&globals=theme:${theme};mode:${mode}`);
        await expect(page.locator("#storybook-root [role='grid'], #storybook-root [role='treegrid']")).toBeVisible();
        await page.addScriptTag({ content: axe });
        const violations = await page.evaluate(async () => {
          const result = await (window as unknown as { axe: { run: (el: Element, opts: object) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe.run(document.querySelector("#storybook-root")!, { runOnly: ["color-contrast"], resultTypes: ["violations"] });
          return result.violations.flatMap((v) => v.nodes.map((n) => n.target.join(" ")));
        });
        expect(violations, id).toEqual([]);
      }
    });
