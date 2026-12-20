import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { readFileSync } from "node:fs";
test.use({ screenshot: "off", trace: "off", locale: "en-US" });
const axe = readFileSync("node_modules/axe-core/axe.min.js", "utf8");
const story = (page: Page, id: string, mode = "light") =>
  page.goto(`/iframe.html?id=components-organisms-virtuallist--${id}&viewMode=story&globals=theme:refy;mode:${mode}`);
async function noAxeViolations(page: Page) {
  await page.addScriptTag({ content: axe });
  const violations = await page.evaluate(async () => {
    const result = await (window as unknown as { axe: { run: (el: Element, opts: object) => Promise<{ violations: { id: string; nodes: unknown[] }[] }> } }).axe.run(document.querySelector("#storybook-root")!, { resultTypes: ["violations"] });
    return result.violations.map((v) => `${v.id} (${v.nodes.length})`);
  });
  expect(violations).toEqual([]);
}
const rendered = (page: Page) => page.getByRole("list", { name: "Activity log" }).locator("*").count();
const scrollerOf = (page: Page, name = "Activity log") => page.getByRole(name === "Cities" ? "listbox" : "list", { name }).locator("xpath=..");

for (const mode of ["light", "dark"]) {
  // interação: VirtualList
  test(`VirtualList: 10.000 linhas com poucos nós, End leva à última com foco e axe (${mode})`, async ({ page }) => {
    await story(page, "padrao", mode);
    const list = page.getByRole("list", { name: "Activity log" });
    const items = list.getByRole("listitem");
    await expect(items.first()).toHaveAttribute("aria-setsize", "10000");
    expect(await items.count()).toBeLessThan(30);
    expect(await rendered(page)).toBeLessThan(100);
    await expect(list.locator('[tabindex="0"]')).toHaveCount(1);
    await noAxeViolations(page);
    await page.keyboard.press("Tab");
    await expect(items.first()).toBeFocused();
    await expect(items.first()).toHaveAttribute("aria-posinset", "1");
    await page.keyboard.press("ArrowDown");
    await expect(list.locator('[aria-posinset="2"]')).toBeFocused();
    await page.keyboard.press("End");
    const lastRow = list.locator('[aria-posinset="10000"]');
    await expect(lastRow).toBeFocused();
    await expect(lastRow).toContainText("#10000");
    await expect(lastRow).toBeInViewport();
    await expect(lastRow).toHaveAttribute("tabindex", "0");
    expect(await rendered(page)).toBeLessThan(100);
    await page.keyboard.press("PageUp");
    await expect(list.locator('[aria-posinset="9993"]')).toBeFocused();
    await page.keyboard.press("Home");
    await expect(items.first()).toBeFocused();
    await expect(items.first()).toBeInViewport();
    await page.keyboard.press("PageDown");
    await expect(list.locator('[aria-posinset="8"]')).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(list.locator(":focus")).toHaveCount(0);
  });
}

// interação: VirtualList
test("VirtualList: o item focado continua montado e com foco quando sai e volta da janela", async ({ page }) => {
  await story(page, "padrao");
  const list = page.getByRole("list", { name: "Activity log" });
  await list.getByRole("listitem").nth(4).click();
  const fifth = list.locator('[aria-posinset="5"]');
  await expect(fifth).toBeFocused();
  await scrollerOf(page).evaluate((el) => { el.scrollTop = 300000; });
  await expect(list.locator('[aria-posinset="5360"]')).toBeAttached();
  await expect(fifth).toBeAttached();
  await expect(fifth).toBeFocused();
  expect(await rendered(page)).toBeLessThan(100);
  await page.keyboard.press("ArrowDown");
  const sixth = list.locator('[aria-posinset="6"]');
  await expect(sixth).toBeFocused();
  await expect(sixth).toBeInViewport();
  await scrollerOf(page).evaluate((el) => { el.scrollTop = 0; });
  await expect(sixth).toBeFocused();
  await expect(list.locator('[tabindex="0"]')).toHaveCount(1);
});

// interação: VirtualList
test("VirtualList: scrollToIndex pelo ref leva à linha pedida, com alinhamento", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await story(page, "ir-para-linha");
  const list = page.getByRole("list", { name: "Activity log" });
  await page.getByRole("button", { name: "Go to row 5,000" }).click();
  const target = list.locator('[aria-posinset="5000"]');
  await expect(target).toBeInViewport();
  const box = await target.boundingBox();
  const view = await scrollerOf(page).boundingBox();
  expect(Math.abs(box!.y + box!.height / 2 - (view!.y + view!.height / 2))).toBeLessThan(4);
  await page.getByRole("button", { name: "Last row" }).click();
  await expect(list.locator('[aria-posinset="10000"]')).toBeInViewport();
  await page.getByRole("button", { name: "First row" }).click();
  await expect(list.locator('[aria-posinset="1"]')).toBeInViewport();
  expect(await rendered(page)).toBeLessThan(100);
});

// interação: VirtualList
test("VirtualList: altura variável mede as linhas e End chega ao fim de verdade", async ({ page }) => {
  await story(page, "altura-variavel");
  const list = page.getByRole("list", { name: "Messages" });
  await expect(list.getByRole("listitem").first()).toBeVisible();
  const heights = await list.getByRole("listitem").evaluateAll((els) => els.slice(0, 4).map((el) => Math.round(el.getBoundingClientRect().height)));
  expect(new Set(heights).size).toBeGreaterThan(1);
  await list.getByRole("listitem").first().focus();
  await page.keyboard.press("End");
  const lastRow = list.locator('[aria-posinset="2000"]');
  await expect(lastRow).toBeFocused();
  await expect(lastRow).toBeInViewport();
  await expect.poll(() => scrollerOf(page, "Messages").evaluate((el) => Math.abs(el.scrollHeight - el.clientHeight - el.scrollTop))).toBeLessThan(2);
  expect(await list.locator("*").count()).toBeLessThan(150);
  await noAxeViolations(page);
});

// interação: VirtualList
test("VirtualList: selecionável vira listbox; clique, Enter e Espaço escolhem a opção", async ({ page }) => {
  await story(page, "selecionavel");
  const box = page.getByRole("listbox", { name: "Cities" });
  await expect(box.getByRole("option", { name: /City 3\b/ })).toHaveAttribute("aria-selected", "true");
  await box.getByRole("option", { name: /City 5\b/ }).click();
  await expect(box.getByRole("option", { name: /City 5\b/ })).toHaveAttribute("aria-selected", "true");
  await expect(box.getByRole("option", { name: /City 3\b/ })).toHaveAttribute("aria-selected", "false");
  await expect(page.getByText("Picked: City 5")).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page.getByText("Picked: City 6")).toBeVisible();
  await page.keyboard.press("End");
  await page.keyboard.press(" ");
  await expect(page.getByText("Picked: City 5000")).toBeVisible();
  await expect(box.locator('[aria-posinset="5000"]')).toHaveAttribute("aria-selected", "true");
  await noAxeViolations(page);
});

// interação: VirtualList
test("VirtualList: onEndReached carrega a próxima página, anuncia e para quando acaba", async ({ page }) => {
  await story(page, "carregar-mais");
  const list = page.getByRole("list", { name: "Activity log" });
  await expect(list.getByRole("listitem").first()).toHaveAttribute("aria-setsize", "40");
  await list.getByRole("listitem").first().focus();
  await page.keyboard.press("End");
  await expect(list).toHaveAttribute("aria-busy", "true");
  await expect(page.getByText("Loading more…", { exact: true }).first()).toBeAttached();
  await expect(list.getByRole("listitem").first()).toHaveAttribute("aria-setsize", "80");
  await expect(page.getByText("40 more items loaded")).toBeAttached();
  await expect(list).not.toHaveAttribute("aria-busy", "true");
  for (const size of ["120", "160", "200"]) {
    await page.keyboard.press("End");
    await expect(list.getByRole("listitem").first()).toHaveAttribute("aria-setsize", size);
  }
  await page.keyboard.press("End");
  await expect(list.locator('[aria-posinset="200"]')).toBeFocused();
  await expect(list).not.toHaveAttribute("aria-busy", "true");
  await expect(list.getByRole("listitem").first()).toHaveAttribute("aria-setsize", "200");
});

const ids = ["padrao", "altura-variavel", "selecionavel", "carregar-mais", "ir-para-linha", "vazio"];
for (const mode of ["light", "dark"])
  for (const id of ids)
    test(`axe: virtuallist--${id} (${mode})`, async ({ page }) => {
      await story(page, id, mode);
      await expect(page.locator("#storybook-root > *").first()).toBeVisible();
      if (id === "vazio") await expect(page.getByText("No events in the last 30 days.")).toBeVisible();
      await noAxeViolations(page);
    });
