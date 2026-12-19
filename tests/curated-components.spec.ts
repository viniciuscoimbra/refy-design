import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { readFileSync } from "node:fs";
test.use({ screenshot: "off", trace: "off" });
const axe = readFileSync("node_modules/axe-core/axe.min.js", "utf8");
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

for (const mode of ["light", "dark"]) {
  // interação: NumberInput
  test(`NumberInput: setas, PageUp, Home/End e botões respeitam os limites (${mode})`, async ({ page }) => {
    await story(page, "components-atoms-numberinput--controlado", mode);
    const field = page.getByRole("spinbutton", { name: "Guests" });
    await expect(field).toHaveAttribute("aria-valuenow", "2");
    await expect(field).toHaveAttribute("aria-valuemin", "1");
    await expect(field).toHaveAttribute("aria-valuemax", "8");
    await field.focus();
    await page.keyboard.press("ArrowUp");
    await expect(page.getByText("Value: 3", { exact: true })).toBeVisible();
    await page.keyboard.press("PageUp");
    await expect(page.getByText("Value: 8", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Increase Guests" })).toBeDisabled();
    await page.keyboard.press("ArrowUp");
    await expect(field).toHaveAttribute("aria-valuenow", "8");
    await page.keyboard.press("Home");
    await expect(page.getByText("Value: 1", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Decrease Guests" })).toBeDisabled();
    await page.getByRole("button", { name: "Increase Guests" }).click();
    await expect(page.getByText("Value: 2", { exact: true })).toBeVisible();
    await expect(field).toBeFocused();
    await page.keyboard.press("End");
    await expect(field).toHaveAttribute("aria-valuenow", "8");
    await noAxeViolations(page);
  });
}

test("NumberInput: segurar o + repete até o máximo e para ao soltar", async ({ page }) => {
  await story(page, "components-atoms-numberinput--controlado");
  const plus = page.getByRole("button", { name: "Increase Guests" });
  const box = (await plus.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await expect(page.getByText("Value: 8", { exact: true })).toBeVisible({ timeout: 3000 });
  await page.mouse.up();
  await expect(page.getByRole("spinbutton", { name: "Guests" })).toHaveAttribute("aria-valuenow", "8");
});

test("NumberInput: número digitado vale no Enter, Esc volta e o passo decimal não acumula erro", async ({ page }) => {
  await story(page, "components-atoms-numberinput--formato");
  const weight = page.getByRole("spinbutton", { name: "Weight (kg)" });
  await weight.fill("2.5");
  await weight.press("Enter");
  await expect(weight).toHaveAttribute("aria-valuenow", "2.5");
  await weight.press("ArrowUp");
  await expect(weight).toHaveAttribute("aria-valuenow", "2.6");
  await weight.fill("abc");
  await weight.press("Escape");
  await expect(weight).toHaveValue("2.6");
  // Acima do máximo, o valor encosta no limite ao confirmar.
  await weight.fill("99");
  await weight.press("Enter");
  await expect(weight).toHaveAttribute("aria-valuenow", "30");
});

// interação: TreeView
test("TreeView: teclado do padrão WAI-ARIA tree e busca ao digitar", async ({ page }) => {
  await story(page, "components-organisms-treeview--padrao");
  const tree = page.getByRole("tree", { name: "Project files" });
  const item = (name: string) => tree.getByRole("treeitem", { name: new RegExp(`^${name.replace(".", "\\.")}`) });
  // Só um item tabulável: o selecionado.
  await expect(tree.locator('[role="treeitem"][tabindex="0"]')).toHaveCount(1);
  await item("TreeView.tsx").focus();
  await expect(item("TreeView.tsx")).toHaveAttribute("aria-selected", "true");
  await expect(item("TreeView.tsx")).toHaveAttribute("aria-level", "3");
  await expect(item("TreeView.tsx")).toHaveAttribute("aria-posinset", "3");
  await expect(item("TreeView.tsx")).toHaveAttribute("aria-setsize", "3");
  await page.keyboard.press("ArrowLeft");
  await expect(item("components")).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await expect(item("components")).toHaveAttribute("aria-expanded", "false");
  await page.keyboard.press("ArrowDown");
  await expect(item("hooks")).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(item("hooks")).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("ArrowRight");
  await expect(item("useTheme.ts")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(item("useTheme.ts")).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("End");
  await expect(item("LICENSE")).toBeFocused();
  await page.keyboard.press("Home");
  await expect(item("src")).toBeFocused();
  await page.keyboard.type("pa");
  await expect(item("package.json")).toBeFocused();
  await page.keyboard.press("Home");
  await page.keyboard.press("*");
  await expect(item("docs")).toHaveAttribute("aria-expanded", "true");
  await noAxeViolations(page);
});

test("TreeView: filhos sob demanda marcam o item ocupado e a falha aparece", async ({ page }) => {
  await story(page, "components-organisms-treeview--sob-demanda");
  // Enquanto carrega, o nome do item ganha "Loading": localiza pela posição.
  const photos = page.locator('[role="treeitem"][aria-level="1"]').first();
  await expect(photos).toHaveAccessibleName("Photos");
  await photos.click();
  await expect(photos).toHaveAccessibleName(/Loading/);
  await expect(photos).toHaveAttribute("aria-busy", "true");
  await expect(page.getByRole("treeitem", { name: /^Photos 1\.pdf/ })).toBeVisible();
  await expect(photos).not.toHaveAttribute("aria-busy", "true");
  await page.keyboard.press("Enter");
  await expect(page.getByText("Selected: photos", { exact: true })).toBeVisible();
  const broken = page.getByRole("treeitem", { name: /^Shared with me/ });
  await broken.click();
  await expect(broken.getByText("Could not load")).toBeVisible();
});

// interação: BulkActionBar
test("BulkActionBar: contagem, selecionar todos, Esc limpa e o foco volta à tabela", async ({ page }) => {
  await story(page, "components-molecules-bulkactionbar--com-tabela");
  const bar = page.getByRole("group", { name: "Bulk actions" });
  await expect(bar.getByText("2 selected")).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: "2 selected" })).toHaveCount(1);
  await bar.getByRole("button", { name: "Select all 5" }).click();
  await expect(bar.getByText("5 selected")).toBeVisible();
  await expect(bar.getByRole("button", { name: /^Select all/ })).toHaveCount(0);
  await bar.getByRole("button", { name: "Archive" }).focus();
  await page.keyboard.press("Escape");
  await expect(bar).toHaveCount(0);
  await expect(page.getByLabel("Files", { exact: true }).first()).toBeFocused();
  // Marcar de novo e excluir: as linhas saem e o foco não cai no body.
  // A caixa nativa fica escondida sob o desenho do refy: marca pelo teclado.
  await page.getByRole("checkbox", { name: "Select Team photo.jpg" }).focus();
  await page.keyboard.press("Space");
  // Quatro ações e maxVisible 3: Delete vai para Mais ações.
  await page.getByRole("button", { name: "More actions" }).click();
  await page.getByRole("menuitem", { name: "Delete" }).click();
  await expect(page.getByRole("cell", { name: "Team photo.jpg" })).toHaveCount(0);
  expect(await page.evaluate(() => document.activeElement?.tagName)).not.toBe("BODY");
  await noAxeViolations(page);
});

test("BulkActionBar: ações além de maxVisible vão para Mais ações", async ({ page }) => {
  await story(page, "components-molecules-bulkactionbar--padrao");
  const bar = page.getByRole("group", { name: "Bulk actions" });
  await expect(bar.getByRole("button", { name: "Archive" })).toBeVisible();
  await expect(bar.getByRole("button", { name: "Delete" })).toHaveCount(0);
  await bar.getByRole("button", { name: "More actions" }).click();
  await expect(page.getByRole("menuitem", { name: "Delete" })).toBeVisible();
});

// interação: Masonry
test("Masonry: alturas diferentes em colunas e Tab na ordem dos itens", async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 900 });
  await story(page, "components-organisms-masonry--padrao");
  const list = page.getByRole("list", { name: "Inspiration" });
  const items = list.getByRole("listitem");
  await expect(items).toHaveCount(12);
  await page.waitForFunction(() => Array.from(document.querySelectorAll("img")).every((img) => img.complete));
  const boxes = await items.evaluateAll((els) => els.map((el) => { const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), h: Math.round(r.height) }; }));
  const columns = new Set(boxes.map((b) => b.x));
  expect(columns.size).toBeGreaterThanOrEqual(3);
  expect(new Set(boxes.map((b) => b.h)).size).toBeGreaterThan(2);
  // Sem buraco grande nem sobreposição dentro da coluna.
  for (const x of columns) {
    const col = boxes.filter((b) => b.x === x).sort((a, b) => a.y - b.y);
    for (let i = 1; i < col.length; i++) expect(col[i].y).toBeGreaterThanOrEqual(col[i - 1].y + col[i - 1].h - 1);
  }
  // A ordem do DOM é a ordem visual de cima para baixo: cada item começa na altura do anterior ou abaixo.
  for (let i = 1; i < boxes.length; i++) expect(boxes[i].y).toBeGreaterThanOrEqual(boxes[i - 1].y - 1);
  await page.keyboard.press("Tab");
  const order: string[] = [];
  for (let i = 0; i < 4; i++) {
    order.push(await page.evaluate(() => (document.activeElement as HTMLAnchorElement).getAttribute("href") ?? ""));
    await page.keyboard.press("Tab");
  }
  expect(order).toEqual(["#pin-0", "#pin-1", "#pin-2", "#pin-3"]);
  await noAxeViolations(page);
});

test("Masonry: carregar mais leva o foco ao primeiro item novo e anuncia", async ({ page }) => {
  await story(page, "components-organisms-masonry--carregar-mais");
  const list = page.getByRole("list", { name: "Inspiration" });
  await expect(list.getByRole("listitem")).toHaveCount(8);
  await page.getByRole("button", { name: "Load more" }).click();
  await expect(list.getByRole("listitem")).toHaveCount(16);
  await expect(list.getByRole("listitem").nth(8)).toBeFocused();
  await expect(page.getByRole("status").filter({ hasText: "8 items added" })).toHaveCount(1);
});

test("Masonry: no celular cai para uma ou duas colunas", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await story(page, "components-organisms-masonry--padrao");
  const xs = await page.getByRole("listitem").evaluateAll((els) => new Set(els.map((el) => Math.round(el.getBoundingClientRect().x))).size);
  expect(xs).toBeLessThanOrEqual(2);
});
