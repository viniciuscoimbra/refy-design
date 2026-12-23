// Direção de escrita: com dir="rtl" o layout espelha (propriedades lógicas no CSS)
// e as setas seguem a leitura (src/lib/direction.ts), como pede o APG.
import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { axeSource } from "./support/axe";
test.use({ screenshot: "off", trace: "off" });

const story = (page: Page, id: string, dir: "ltr" | "rtl") =>
  page.goto(`/iframe.html?id=${id}&viewMode=story&globals=theme:refy;mode:light;dir:${dir}`);

async function noAxeViolations(page: Page) {
  await page.addScriptTag({ content: axeSource });
  const violations = await page.evaluate(async () => {
    const run = (window as unknown as { axe: { run: (el: Element, opts: object) => Promise<{ violations: { id: string; nodes: unknown[] }[] }> } }).axe.run;
    const result = await run(document.querySelector("#storybook-root")!, { resultTypes: ["violations"] });
    return result.violations.map((v) => `${v.id} (${v.nodes.length})`);
  });
  expect(violations).toEqual([]);
}

test("a barra do Storybook põe a página inteira em dir=rtl", async ({ page }) => {
  await story(page, "components-atoms-input--input-com-prefixo", "rtl");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await story(page, "components-atoms-input--input-com-prefixo", "ltr");
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
});

test("Input: o prefixo troca de lado e a divisória acompanha", async ({ page }) => {
  const sides = async (dir: "ltr" | "rtl") => {
    await story(page, "components-atoms-input--input-com-prefixo", dir);
    const input = page.locator("#storybook-root input").first();
    await expect(input).toBeVisible();
    return input.evaluate((el) => {
      const field = el.getBoundingClientRect();
      const prefix = el.parentElement!.firstElementChild!.getBoundingClientRect();
      return { prefixBeforeText: prefix.right <= field.left + 1, prefixAfterText: prefix.left >= field.right - 1 };
    });
  };
  expect(await sides("ltr")).toEqual({ prefixBeforeText: true, prefixAfterText: false });
  expect(await sides("rtl")).toEqual({ prefixBeforeText: false, prefixAfterText: true });
  await noAxeViolations(page);
});

// interação: Switch
test("Switch: ligado, a alça vai para o fim da leitura", async ({ page }) => {
  const thumbAtEnd = async (dir: "ltr" | "rtl") => {
    await story(page, "components-atoms-switch--ligado", dir);
    const control = page.getByRole("switch").first();
    await expect(control).toBeChecked();
    await page.waitForTimeout(300);
    return control.evaluate((el) => {
      const track = el.parentElement!.querySelector("[class*=track]")!.getBoundingClientRect();
      const thumb = el.parentElement!.querySelector("[class*=thumb]")!.getBoundingClientRect();
      const center = thumb.left + thumb.width / 2;
      return center > track.left + track.width / 2 ? "direita" : "esquerda";
    });
  };
  expect(await thumbAtEnd("ltr")).toBe("direita");
  expect(await thumbAtEnd("rtl")).toBe("esquerda");
  const control = page.getByRole("switch").first();
  await control.press("Space");
  await expect(control).not.toBeChecked();
  await noAxeViolations(page);
});

// interação: Tabs
test("Tabs: em RTL, a seta para a esquerda vai para a próxima aba", async ({ page }) => {
  await story(page, "components-molecules-tabs--sublinhado", "rtl");
  const tabs = page.getByRole("tab");
  await tabs.first().focus();
  const first = await tabs.nth(0).boundingBox();
  const second = await tabs.nth(1).boundingBox();
  expect(second!.x).toBeLessThan(first!.x);
  await page.keyboard.press("ArrowLeft");
  await expect(tabs.nth(1)).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(tabs.nth(0)).toBeFocused();
  await noAxeViolations(page);

  await story(page, "components-molecules-tabs--sublinhado", "ltr");
  await page.getByRole("tab").first().focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab").nth(1)).toBeFocused();
});

// interação: TreeView
test("TreeView: em RTL, a seta para a esquerda abre a pasta", async ({ page }) => {
  await story(page, "components-organisms-treeview--padrao", "rtl");
  const closed = page.locator('[role=treeitem][aria-expanded="false"]').first();
  await expect(closed).toBeVisible();
  const label = await closed.getAttribute("aria-label") ?? (await closed.innerText()).split("\n")[0];
  await closed.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator('[role=treeitem][aria-expanded="true"]').filter({ hasText: label }).first()).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator('[role=treeitem][aria-expanded="false"]').filter({ hasText: label }).first()).toBeVisible();
  await noAxeViolations(page);
});
