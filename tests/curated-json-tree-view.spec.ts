import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { axeSource } from "./support/axe";
test.use({ screenshot: "off", trace: "off", locale: "en-US", permissions: ["clipboard-read", "clipboard-write"] });
const story = (page: Page, id: string, mode = "light") =>
  page.goto(`/iframe.html?id=${id}&viewMode=story&globals=theme:refy;mode:${mode}`);
async function noAxeViolations(page: Page) {
  await page.addScriptTag({ content: axeSource });
  const violations = await page.evaluate(async () => {
    const result = await (window as unknown as { axe: { run: (el: Element, opts: object) => Promise<{ violations: { id: string; nodes: unknown[] }[] }> } }).axe.run(document.querySelector("#storybook-root")!, { resultTypes: ["violations"] });
    return result.violations.map((v) => `${v.id} (${v.nodes.length})`);
  });
  expect(violations).toEqual([]);
}

for (const mode of ["light", "dark"]) {
  // interação: JsonTreeView, TreeView
  test(`JsonTreeView: primeiro nível aberto, teclado do TreeView, caminho com aspas onde precisa e axe (${mode})`, async ({ page }) => {
    await story(page, "components-organisms-jsontreeview--padrao", mode);
    const tree = page.getByRole("tree", { name: "Webhook payload" });
    const item = (name: RegExp) => tree.getByRole("treeitem", { name });
    await expect(item(/^order\s*\{7 keys\}/)).toHaveAttribute("aria-expanded", "true");
    await expect(item(/^customer/)).toHaveAttribute("aria-expanded", "false");
    await expect(item(/^tags\s*\[\]/)).not.toHaveAttribute("aria-expanded");
    await expect(item(/^metadata\s*\{\}/)).not.toHaveAttribute("aria-expanded");
    await expect(item(/^livemode\s*false/)).toBeVisible();
    // Texto longo: a linha corta, o valor inteiro continua no dado.
    await expect(item(/^notes/)).toContainText("…");

    const copy = page.getByRole("button", { name: "Copy path" });
    await expect(copy).toBeDisabled();
    await expect(page.getByText("Choose an item to see its path")).toBeVisible();

    // O clique abre o objeto (como no TreeView); a seta para a direita entra no primeiro item.
    await item(/^customer/).click();
    await expect(item(/^customer/)).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await expect(item(/^tax-id\s*null/)).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#storybook-root code")).toHaveText('event.order.customer["tax-id"]');
    await copy.click();
    await expect(page.getByRole("status")).toHaveText('Path event.order.customer["tax-id"] copied');
    await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('event.order.customer["tax-id"]');

    await item(/^items/).click();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Enter");
    await expect(page.locator("#storybook-root code")).toHaveText("event.order.items[0]");
    await expect(page.getByRole("button", { name: "Copy path" })).toBeEnabled();
    await noAxeViolations(page);
  });
}

// interação: JsonTreeView
test("JsonTreeView: JSON Pointer escapa / e ~, e onSelect recebe o valor inteiro", async ({ page }) => {
  await story(page, "components-organisms-jsontreeview--pointer");
  const tree = page.getByRole("tree", { name: "Webhook payload" });
  await expect(tree.getByRole("treeitem", { name: /^customer/ })).toHaveAttribute("aria-expanded", "true");
  await tree.getByRole("treeitem", { name: /^email/ }).click();
  await expect(page.locator("#storybook-root code")).toHaveText("/order/customer/email");

  await story(page, "components-organisms-jsontreeview--escolha");
  await expect(page.getByRole("button", { name: "Copy path" })).toHaveCount(0);
  await page.getByRole("treeitem", { name: /^notes/ }).click();
  await expect(page.getByText(/^event\.order\.notes = "Leave the package/)).toContainText("6 pm on weekdays.");
});

// interação: JsonTreeView
test("JsonTreeView: valor simples vira uma linha com o nome da raiz; celular sem rolagem lateral", async ({ page }) => {
  await story(page, "components-organisms-jsontreeview--valor-simples");
  const only = page.getByRole("treeitem");
  await expect(only).toHaveCount(1);
  await expect(only).toHaveAccessibleName(/^response\s*"Accepted"/);
  await only.click();
  await expect(page.locator("#storybook-root code")).toHaveText("response");

  await page.setViewportSize({ width: 320, height: 640 });
  await story(page, "components-organisms-jsontreeview--padrao");
  await page.getByRole("treeitem", { name: /^notes/ }).click();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
