import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { axeSource } from "./support/axe";
test.use({ screenshot: "off", trace: "off", locale: "en-US", viewport: { width: 1024, height: 900 } });
const story = (page: Page, id: string, mode = "light", extra = "", theme = "refy", args = "") =>
  page.goto(`/iframe.html?id=components-atoms-stack--${id}&viewMode=story&globals=theme:${theme};mode:${mode}${extra}${args ? `&args=${args}` : ""}`);
const root = (page: Page) => page.locator("#storybook-root");
/** O Stack de fora: o primeiro filho da raiz do Storybook dentro do decorador. */
const stack = (page: Page) => root(page).locator("[data-gap]").first();
async function noAxeViolations(page: Page) {
  await page.addScriptTag({ content: axeSource });
  const violations = await page.evaluate(async () => {
    const result = await (window as unknown as { axe: { run: (el: Element, opts: object) => Promise<{ violations: { id: string; nodes: unknown[] }[] }> } }).axe.run(document.querySelector("#storybook-root")!, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] }, resultTypes: ["violations"] });
    return result.violations.map((v) => `${v.id} (${v.nodes.length})`);
  });
  expect(violations).toEqual([]);
}

for (const [theme, mode] of [["refy", "light"], ["refy", "dark"], ["refy-site", "light"]]) {
  // interação: Stack, Input
  test(`Stack: campos em coluna com o espaço md do tema entre eles e axe (${theme} ${mode})`, async ({ page }) => {
    await story(page, "padrao", mode, "", theme);
    const el = stack(page);
    await expect(el.getByRole("textbox")).toHaveCount(3);
    const css = await el.evaluate((node) => { const s = getComputedStyle(node); return { dir: s.flexDirection, gap: s.rowGap, align: s.alignItems, wrap: s.flexWrap }; });
    expect(css).toEqual({ dir: "column", gap: "16px", align: "stretch", wrap: "nowrap" });
    // O espaço medido entre dois filhos é o gap, sem margem escondida.
    const boxes = await el.evaluate((node) => [...node.children].map((c) => c.getBoundingClientRect()).map((r) => ({ top: r.top, bottom: r.bottom })));
    expect(Math.round(boxes[1].top - boxes[0].bottom)).toBe(16);
    await noAxeViolations(page);
  });
}

// interação: Stack
test("Stack: cada degrau de gap segue o token --space-*, e trocar o token troca o espaço", async ({ page }) => {
  const steps: Record<string, string> = { none: "0px", xs: "4px", sm: "8px", md: "16px", lg: "24px", xl: "32px" };
  for (const [gap, px] of Object.entries(steps)) {
    await story(page, "padrao", "light", "", "refy", `gap:${gap}`);
    await expect(stack(page)).toHaveAttribute("data-gap", gap);
    expect(await stack(page).evaluate((n) => getComputedStyle(n).rowGap)).toBe(px);
  }
  await story(page, "padrao");
  await stack(page).evaluate((n) => (n.parentElement as HTMLElement).style.setProperty("--space-4", "20px"));
  expect(await stack(page).evaluate((n) => getComputedStyle(n).rowGap)).toBe("20px");
});

// interação: Stack, Button
test("Stack horizontal: ações no fim da linha, que em RTL é a esquerda", async ({ page }) => {
  for (const dir of ["", ";dir:rtl"]) {
    await story(page, "horizontal", "light", dir);
    // A fonte do tema chega depois do primeiro render e alarga os botões (73 → 79 px no Linux).
    // Medir em três idas ao navegador pegava metade antes e metade depois da troca: o layout
    // é forçado para a fonte começar a carregar, espera-se por ela e tudo é medido no mesmo quadro.
    const { box, save, cancel } = await stack(page).evaluate(async (el) => {
      el.getBoundingClientRect();
      await document.fonts.ready;
      const rect = (node: Element) => { const r = node.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width }; };
      const [cancel, save] = ["Cancel", "Save"].map((name) => rect([...el.querySelectorAll("button")].find((b) => b.textContent?.trim() === name)!));
      return { box: rect(el), save, cancel };
    });
    expect(Math.abs(save.y - cancel.y)).toBeLessThanOrEqual(1);
    if (dir) {
      expect(Math.abs(save.x - box.x)).toBeLessThanOrEqual(1);
      expect(Math.round(cancel.x - (save.x + save.width))).toBe(8);
    } else {
      expect(Math.abs(save.x + save.width - (box.x + box.width))).toBeLessThanOrEqual(1);
      expect(Math.round(save.x - (cancel.x + cancel.width))).toBe(8);
    }
  }
});

// interação: Stack, Badge
test("Stack com wrap: selos passam para a linha de baixo quando não cabem; sem wrap ficam numa linha", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await story(page, "quebra-de-linha");
  const tops = () => stack(page).evaluate((n) => [...new Set([...n.children].map((c) => Math.round(c.getBoundingClientRect().top)))].length);
  expect(await tops()).toBeGreaterThan(1);
  const width = await stack(page).evaluate((n) => n.getBoundingClientRect().width);
  const right = await stack(page).evaluate((n) => Math.max(...[...n.children].map((c) => c.getBoundingClientRect().right)) - n.getBoundingClientRect().left);
  expect(right).toBeLessThanOrEqual(width + 0.5);
  await story(page, "quebra-de-linha", "light", "", "refy", "wrap:!false");
  expect(await tops()).toBe(1);
});

// interação: Stack
test("Stack aninhado: seções com lg, itens com xs", async ({ page }) => {
  await story(page, "aninhado");
  const outer = root(page).locator("[data-gap]").first();
  expect(await outer.evaluate((n) => getComputedStyle(n).rowGap)).toBe("24px");
  const inner = root(page).locator("[data-gap=xs]");
  await expect(inner).toHaveCount(1);
  expect(await inner.evaluate((n) => getComputedStyle(n).rowGap)).toBe("4px");
});

// interação: Stack
test("Stack com as=ul: lista com nome e três itens, sem marcador nem recuo", async ({ page }) => {
  await story(page, "lista");
  const list = root(page).getByRole("list", { name: "Recent files" });
  await expect(list.getByRole("listitem")).toHaveCount(3);
  const css = await list.evaluate((n) => { const s = getComputedStyle(n); return { tag: n.tagName, padding: s.paddingInlineStart, style: s.listStyleType, gap: s.rowGap }; });
  expect(css).toEqual({ tag: "UL", padding: "0px", style: "none", gap: "8px" });
  await noAxeViolations(page);
});
