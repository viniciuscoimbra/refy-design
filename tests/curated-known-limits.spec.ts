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

// Nenhum rótulo do cabeçalho de datas aparece cortado: o visível cabe inteiro na área da linha do tempo
// que está à vista (entre a coluna de nomes e a borda) e dentro da própria coluna.
export async function headLabelsFit(grid: import("@playwright/test").Locator) {
  return grid.evaluate((g) => {
    const sc = g.parentElement!;
    const view = sc.getBoundingClientRect();
    const name = g.querySelector("[role='columnheader']")!.getBoundingClientRect();
    const bad: string[] = [];
    let shown = 0;
    for (const unit of g.querySelectorAll<HTMLElement>("[data-unit-start]")) {
      const text = unit.firstElementChild as HTMLElement;
      if (getComputedStyle(text).visibility === "hidden") continue;
      const t = text.getBoundingClientRect();
      const u = unit.getBoundingClientRect();
      if (t.right <= name.right || t.left >= view.right) continue;
      shown++;
      if (t.left < name.right - 0.5 || t.right > view.right + 0.5 || t.left < u.left - 0.5 || t.right > u.right + 0.5) bad.push(`${text.textContent} [${Math.round(t.left)}, ${Math.round(t.right)}]`);
    }
    return { bad, shown };
  });
}

// Limitações conhecidas do lote 3 corrigidas no lote 4: nome do Gantt no celular, dia desligado no
// Calendar e SeatMap com mais de um passageiro.

test("Gantt: em 375px o nome inteiro de cada linha aparece, em até duas linhas, sem reticências", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  for (const id of ["components-organisms-gantt--nomes-longos", "components-organisms-gantt--celular"]) {
    await story(page, id);
    const grid = page.getByRole("treegrid");
    await expect(grid).toBeVisible();
    const labels = grid.getByRole("rowheader").locator("span[class*='label']");
    expect(await labels.count()).toBeGreaterThan(0);
    for (const label of await labels.all()) {
      const box = await label.evaluate((el) => ({ text: el.textContent, sw: el.scrollWidth, cw: el.clientWidth, sh: el.scrollHeight, ch: el.clientHeight, lines: Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight)) }));
      expect(box.sw, `${id}: ${box.text}`).toBeLessThanOrEqual(box.cw);
      expect(box.sh, `${id}: ${box.text}`).toBeLessThanOrEqual(box.ch);
      expect(box.lines, `${id}: ${box.text}`).toBeLessThanOrEqual(2);
    }
    // A página não rola de lado; quem rola é a linha do tempo, por dentro.
    const widths = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, view: window.innerWidth }));
    expect(widths.doc).toBeLessThanOrEqual(widths.view);
    const scroller = grid.locator("..");
    expect(await scroller.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
    // Rótulos de mês: no começo, no meio da rolagem (coluna cortada à esquerda) e no fim.
    for (const at of [0, 0.37, 1]) {
      await scroller.evaluate((el, f) => { el.scrollLeft = (el.scrollWidth - el.clientWidth) * f; el.dispatchEvent(new Event("scroll")); }, at);
      await expect.poll(async () => (await headLabelsFit(grid)).bad, `${id} em ${at}`).toEqual([]);
      expect((await headLabelsFit(grid)).shown, `${id} em ${at}`).toBeGreaterThan(0);
    }
  }
  await expect(page.getByRole("row", { name: /^Mobile app,/ })).toHaveJSProperty("offsetHeight", 40);
  await noAxeViolations(page);
});

for (const mode of ["light", "dark"]) {
  // interação: Calendar
  test(`Calendar isDateDisabled: dia desligado focável, lido como indisponível e não escolhido (${mode})`, async ({ page }) => {
    await story(page, "components-molecules-calendar--unavailable-days", mode);
    const grid = page.getByRole("grid", { name: "March 2027" });
    const day19 = grid.getByRole("gridcell", { name: "19", exact: true });
    const day18 = grid.getByRole("gridcell", { name: "18", exact: true });
    await expect(day19).toHaveAttribute("aria-disabled", "true");
    await expect(day19).not.toHaveAttribute("disabled", /.*/);
    // Domingo desligado também; os outros dias seguem livres.
    await expect(grid.getByRole("gridcell", { name: "21", exact: true })).toHaveAttribute("aria-disabled", "true");
    await expect(day18).not.toHaveAttribute("aria-disabled", /.*/);
    // Clique não escolhe (aria-disabled: o Playwright só clica com force).
    await day19.click({ force: true });
    await expect(day19).toHaveAttribute("aria-selected", "false");
    // Teclado: Enter no dia desligado não escolhe; no dia livre, escolhe.
    await day18.click();
    await expect(day18).toHaveAttribute("aria-selected", "true");
    // As setas levam o foco ao dia desligado (aria-disabled continua focável); Enter não escolhe.
    await page.keyboard.press("ArrowRight");
    await expect(day19).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(day19).toHaveAttribute("aria-selected", "false");
    await expect(day18).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("ArrowRight");
    await expect(grid.getByRole("gridcell", { name: "20", exact: true })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(grid.getByRole("gridcell", { name: "20", exact: true })).toHaveAttribute("aria-selected", "true");
    // Marca além da cor: o número leva um risco.
    expect(await day19.locator("span").first().evaluate((el) => getComputedStyle(el).textDecorationLine)).toBe("line-through");
    expect(await day18.locator("span").first().evaluate((el) => getComputedStyle(el).textDecorationLine)).toBe("none");
    await noAxeViolations(page);
  });
}

test("Calendar sem isDateDisabled: nenhum aria-disabled nem risco (DOM igual ao de antes)", async ({ page }) => {
  await story(page, "components-molecules-calendar--range-single-month");
  await expect(page.getByRole("grid").first()).toBeVisible();
  await expect(page.locator("#storybook-root [aria-disabled]")).toHaveCount(0);
  await expect(page.locator("#storybook-root [class*='unavailable']")).toHaveCount(0);
});

for (const mode of ["light", "dark"]) {
  // interação: SeatMap
  test(`SeatMap passengers: assento do passageiro ativo, troca de passageiro, troca de assento no limite e anúncio (${mode})`, async ({ page }) => {
    await story(page, "components-organisms-seatmap--dois-passageiros", mode);
    const grid = page.getByRole("grid", { name: "Seats for 2 travelers" });
    const status = page.locator("#storybook-root").getByRole("status");
    const travelers = page.getByRole("radiogroup", { name: "Travelers" });
    const ana = travelers.getByRole("radio", { name: /^Ana/ });
    const leo = travelers.getByRole("radio", { name: /^Leo/ });
    await expect(ana).toHaveAttribute("aria-checked", "true");
    await expect(ana).toContainText("No seat yet");
    await expect(travelers.locator("[tabindex='0']")).toHaveCount(1);

    await grid.getByRole("gridcell", { name: /^Seat 2D,/ }).click();
    await expect(status).toHaveText("Seat 2D assigned to Ana");
    await expect(grid.getByRole("gridcell", { name: "Seat 2D, aisle, Comfort, $45, assigned to Ana, traveler 1" })).toHaveAttribute("aria-selected", "true");
    await expect(ana).toContainText("Seat 2D");
    // Depois do assento, a vez passa para quem ainda não tem.
    await expect(leo).toHaveAttribute("aria-checked", "true");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Enter");
    await expect(status).toHaveText("Seat 2E assigned to Leo");
    await expect(grid.getByRole("gridcell", { name: /^Seat 2E,/ })).toHaveText("2");

    // Limite atingido: outro assento troca o do passageiro ativo (Leo), em vez de recusar.
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(status).toHaveText("Seat 3E assigned to Leo");
    await expect(grid.getByRole("gridcell", { name: /^Seat 2E,.*available$/ })).toHaveAttribute("aria-selected", "false");
    await expect(grid.locator("[aria-selected='true']")).toHaveCount(2);

    // Teclado no grupo de passageiros: setas trocam quem escolhe.
    await leo.focus();
    await page.keyboard.press("ArrowLeft");
    await expect(ana).toBeFocused();
    await expect(ana).toHaveAttribute("aria-checked", "true");
    await grid.getByRole("gridcell", { name: /^Seat 3A,/ }).click();
    await expect(status).toHaveText("Seat 3A assigned to Ana");
    await expect(grid.getByRole("gridcell", { name: /^Seat 2D,.*available$/ })).toBeVisible();
    // Assento de outro passageiro passa a vez para ele; o próprio assento de novo libera.
    await grid.getByRole("gridcell", { name: /^Seat 3E,/ }).click();
    await expect(status).toHaveText("Choosing a seat for Leo");
    await expect(leo).toHaveAttribute("aria-checked", "true");
    await grid.getByRole("gridcell", { name: /^Seat 3E,/ }).click();
    await expect(status).toHaveText("Seat 3E released, Leo has no seat");
    await expect(leo).toContainText("No seat yet");
    await noAxeViolations(page);
  });
}

// Contraste das partes novas (lista de passageiros, número no assento, nome em duas linhas) em todos os temas.
const themes = ["refy-site", "cobalto", "gradient", "terracota", "vidro"];
for (const theme of themes)
  for (const mode of ["light", "dark"])
    test(`Gantt, Calendar e SeatMap (limitações do lote 3): contraste no tema ${theme} (${mode})`, async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 800 });
      for (const id of ["components-organisms-gantt--nomes-longos", "components-molecules-calendar--unavailable-days", "components-organisms-seatmap--dois-passageiros"]) {
        await page.goto(`/iframe.html?id=${id}&viewMode=story&globals=theme:${theme};mode:${mode}`);
        await expect(page.locator("#storybook-root [role='grid'], #storybook-root [role='treegrid']").first()).toBeVisible();
        if (id.includes("seatmap")) await page.getByRole("grid").getByRole("gridcell", { name: /^Seat 2D,/ }).click();
        await page.addScriptTag({ content: axe });
        const violations = await page.evaluate(async () => {
          const result = await (window as unknown as { axe: { run: (el: Element, opts: object) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe.run(document.querySelector("#storybook-root")!, { runOnly: ["color-contrast"], resultTypes: ["violations"] });
          return result.violations.flatMap((v) => v.nodes.map((n) => n.target.join(" ")));
        });
        expect(violations, id).toEqual([]);
      }
    });

test("Calendar: setas levam o foco do teclado ao dia; com dois meses, ao dia do próprio mês (não à cópia apagada)", async ({ page }) => {
  await story(page, "components-molecules-calendar--range-dual-month");
  const grids = page.getByRole("grid");
  await expect(grids).toHaveCount(2);
  const last = grids.nth(0).locator("[role='gridcell']:not([class*='outside'])").last();
  await last.focus();
  await page.keyboard.press("ArrowRight");
  const focused = page.locator(":focus");
  await expect(focused).toHaveText(/^1$/);
  await expect(focused).not.toHaveClass(/outside/);
  expect(await grids.nth(1).evaluate((el) => el.contains(document.activeElement))).toBe(true);
});
