import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { axeSource } from "./support/axe";
test.use({ screenshot: "off", trace: "off", locale: "en-US", viewport: { width: 1024, height: 900 } });
const story = (page: Page, id: string, mode = "light", extra = "", theme = "refy", args = "") =>
  page.goto(`/iframe.html?id=${id}&viewMode=story&globals=theme:${theme};mode:${mode}${extra}${args ? `&args=${args}` : ""}`);
const root = (page: Page) => page.locator("#storybook-root");
async function noAxeViolations(page: Page) {
  await page.addScriptTag({ content: axeSource });
  const violations = await page.evaluate(async () => {
    const result = await (window as unknown as { axe: { run: (el: Element, opts: object) => Promise<{ violations: { id: string; nodes: unknown[] }[] }> } }).axe.run(document.querySelector("#storybook-root")!, { resultTypes: ["violations"] });
    return result.violations.map((v) => `${v.id} (${v.nodes.length})`);
  });
  expect(violations).toEqual([]);
}

for (const [theme, mode] of [["refy", "light"], ["refy", "dark"], ["refy-site", "light"]]) {
  // interação: Money
  test(`Money: o mesmo valor em três idiomas, cada um com a sua moeda, e axe (${theme} ${mode})`, async ({ page }) => {
    await story(page, "components-atoms-money--tres-idiomas", mode, "", theme);
    const amounts = root(page).locator("[data-refy-money]");
    await expect(amounts).toHaveText([/^\$\s?12,480\.50$/, /^R\$\s?12\.480,50$/, /^12\.480,50\s?€$/]);
    // A moeda é um trecho próprio, com o espaço do gancho do lado certo: antes em en e pt, depois em es.
    const gaps = await amounts.evaluateAll((nodes) => nodes.map((n) => {
      const c = [...n.querySelectorAll("span")].find((el) => /[$€]/.test(el.textContent ?? "")) as HTMLElement; const s = getComputedStyle(c);
      return { text: c.textContent, end: s.marginInlineEnd, start: s.marginInlineStart, first: c === n.firstElementChild };
    }));
    expect(gaps[0]).toMatchObject({ text: "$", first: true });
    expect(parseFloat(gaps[0].end)).toBeGreaterThan(0);
    expect(gaps[2]).toMatchObject({ text: "€", first: false });
    expect(parseFloat(gaps[2].start)).toBeGreaterThan(0);
    await noAxeViolations(page);
  });

  // interação: LevelMeter
  test(`LevelMeter: meter com o nível falado, faixas acesas até ele e axe (${theme} ${mode})`, async ({ page }) => {
    await story(page, "components-atoms-levelmeter--padrao", mode, "", theme);
    const meter = root(page).getByRole("meter", { name: "Priority" });
    await expect(meter).toHaveAttribute("aria-valuenow", "1");
    await expect(meter).toHaveAttribute("aria-valuetext", "Medium");
    await expect(meter).toHaveAttribute("aria-valuemax", "3");
    const lit = await meter.locator(":scope > span").evaluateAll((nodes) => nodes.map((n) => n.hasAttribute("data-on")));
    expect(lit).toEqual([true, true, false, false]);
    // Faixa acesa e apagada têm cores diferentes, e a acesa é a primária do tema.
    const colors = await meter.locator(":scope > span").evaluateAll((nodes) => nodes.map((n) => getComputedStyle(n, "::before").backgroundColor));
    expect(colors[0]).toBe(colors[1]);
    expect(colors[1]).not.toBe(colors[2]);
    await noAxeViolations(page);
  });

  // interação: MediaRail, Money
  test(`MediaRail: lista nomeada, cartões são links e axe (${theme} ${mode})`, async ({ page }) => {
    await story(page, "components-molecules-mediarail--padrao", mode, "", theme);
    const list = root(page).getByRole("list", { name: "Recently viewed" });
    await expect(list.getByRole("listitem")).toHaveCount(6);
    await expect(list.getByRole("link")).toHaveCount(6);
    await expect(list.getByRole("link").first()).toHaveAccessibleName(/Ceramic teapot/);
    await noAxeViolations(page);
  });
}

// interação: LevelMeter
test("LevelMeter: valor fora da faixa vai para a ponta mais próxima", async ({ page }) => {
  for (const [value, now] of [["9", "3"], ["-2", "0"]]) {
    await story(page, "components-atoms-levelmeter--padrao", "light", "", "refy", `value:${value}`);
    await expect(root(page).getByRole("meter")).toHaveAttribute("aria-valuenow", now);
  }
});

// interação: MediaRail
test("MediaRail: rola de lado, o Tab traz o cartão escondido para a vista e a borda de saída esmaece", async ({ page }) => {
  await page.setViewportSize({ width: 420, height: 800 });
  await story(page, "components-molecules-mediarail--padrao");
  const list = root(page).getByRole("list");
  const scroll = await list.evaluate((n) => ({ width: n.scrollWidth, client: n.clientWidth, overflow: getComputedStyle(n).overflowX, mask: getComputedStyle(n).maskImage || getComputedStyle(n).webkitMaskImage }));
  expect(scroll.width).toBeGreaterThan(scroll.client);
  expect(scroll.overflow).toBe("auto");
  expect(scroll.mask).toContain("linear-gradient");
  const last = list.getByRole("link").last();
  await page.keyboard.press("Tab");
  for (let i = 0; i < 6 && !(await last.evaluate((n) => n === document.activeElement)); i++) await page.keyboard.press("Tab");
  await expect(last).toBeFocused();
  expect(await list.evaluate((n) => n.scrollLeft)).toBeGreaterThan(0);
  await expect(last).toBeInViewport();
});

// interação: MediaRail
test("MediaRail: em RTL a borda esmaecida fica à esquerda", async ({ page }) => {
  await story(page, "components-molecules-mediarail--padrao", "light", ";dir:rtl");
  const mask = await root(page).getByRole("list").evaluate((n) => getComputedStyle(n).maskImage || getComputedStyle(n).webkitMaskImage);
  expect(mask).toMatch(/to left|270deg/);
});
