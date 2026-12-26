import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { axeSource } from "./support/axe";
test.use({ screenshot: "off", trace: "off", locale: "en-US", viewport: { width: 1100, height: 900 } });
const story = (page: Page, id: string, mode = "light", extra = "", theme = "refy") =>
  page.goto(`/iframe.html?id=components-organisms-datagrid--${id}&viewMode=story&globals=theme:${theme};mode:${mode}${extra}`);
async function noAxeViolations(page: Page) {
  await page.addScriptTag({ content: axeSource });
  const violations = await page.evaluate(async () => {
    const result = await (window as unknown as { axe: { run: (el: Element, opts: object) => Promise<{ violations: { id: string; nodes: unknown[] }[] }> } }).axe.run(document.querySelector("#storybook-root")!, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] }, resultTypes: ["violations"] });
    return result.violations.map((v) => `${v.id} (${v.nodes.length})`);
  });
  expect(violations).toEqual([]);
}
const grid = (page: Page) => page.getByRole("grid", { name: /Inventory|Tasks/ });
/** Texto da coluna Product, na ordem em que as linhas aparecem. */
const products = (page: Page) => grid(page).locator("tbody tr").evaluateAll((rows) => rows.map((row) => row.querySelector('[data-cell$=":0"] span')?.textContent ?? ""));
const status = (page: Page) => page.locator("#storybook-root [role=status]");

for (const [theme, mode] of [["refy", "light"], ["refy", "dark"], ["refy-site", "light"]]) {
  // interação: DataGrid, Checkbox
  test(`DataGrid: ordena pelo cabeçalho em três tempos e anuncia, com axe (${theme} ${mode})`, async ({ page }) => {
    await story(page, "ordenar-selecionar", mode, "", theme);
    const price = grid(page).getByRole("columnheader", { name: "Price" });
    // Começa por preço crescente (defaultSort).
    await expect(price).toHaveAttribute("aria-sort", "ascending");
    await expect.poll(() => products(page)).toEqual(["Ceramic vase", "Desk lamp", "Linen curtain", "Oak shelf", "Wool rug"]);
    await price.getByRole("button").click();
    await expect(price).toHaveAttribute("aria-sort", "descending");
    await expect(status(page)).toHaveText("Sorted by Price, descending");
    await expect.poll(() => products(page)).toEqual(["Wool rug", "Oak shelf", "Linen curtain", "Desk lamp", "Ceramic vase"]);
    await price.getByRole("button").click();
    await expect(price).not.toHaveAttribute("aria-sort", /./);
    await expect(status(page)).toHaveText("Original order");
    await expect.poll(() => products(page)).toEqual(["Desk lamp", "Oak shelf", "Wool rug", "Ceramic vase", "Linen curtain"]);
    await expect(page.getByText("Sorted by Original order. 1 row selected")).toBeVisible();
    await noAxeViolations(page);
  });
}

// interação: DataGrid
test("DataGrid: vazio fica no fim nas duas direções e a opção ordena pelo texto que aparece", async ({ page }) => {
  await story(page, "ordenar-selecionar");
  const restock = grid(page).getByRole("columnheader", { name: "Restock" }).getByRole("button");
  await restock.click();
  await expect.poll(() => products(page)).toEqual(["Desk lamp", "Ceramic vase", "Oak shelf", "Wool rug", "Linen curtain"]);
  await restock.click();
  await expect.poll(() => products(page)).toEqual(["Oak shelf", "Ceramic vase", "Desk lamp", "Wool rug", "Linen curtain"]);
  const category = grid(page).getByRole("columnheader", { name: "Category" }).getByRole("button");
  await category.click();
  // Decor, Furniture, Lighting, Textiles, Textiles (empate mantém a ordem de chegada).
  await expect.poll(() => products(page)).toEqual(["Ceramic vase", "Oak shelf", "Desk lamp", "Wool rug", "Linen curtain"]);
});

// interação: DataGrid
test("DataGrid: editar o preço numa coluna ordenada não faz a linha pular, e a mudança sai com o id certo", async ({ page }) => {
  await story(page, "ordenar-selecionar");
  // Primeira linha em preço crescente: Ceramic vase, 35,50.
  const cell = grid(page).locator('[data-cell="0:3"]');
  await cell.dblclick();
  const editor = grid(page).getByRole("textbox", { name: "Price, row 1" });
  await editor.fill("999");
  await editor.press("Enter");
  await expect(grid(page).locator('[data-cell="0:3"]')).toHaveText("$999.00");
  await expect.poll(() => products(page)).toEqual(["Ceramic vase", "Desk lamp", "Linen curtain", "Oak shelf", "Wool rug"]);
});

// interação: DataGrid, Checkbox
test("DataGrid: seleção de linhas por clique, por Espaço na célula da caixa e pelo cabeçalho", async ({ page }) => {
  await story(page, "ordenar-selecionar");
  const rows = grid(page).locator("tbody tr");
  // Oak shelf (p2) vem marcada; com preço crescente ela é a quarta linha.
  await expect(rows.nth(3)).toHaveAttribute("aria-selected", "true");
  await expect(rows.nth(0)).toHaveAttribute("aria-selected", "false");
  await grid(page).locator('[data-cell="0:-1"] label').click();
  await expect(rows.nth(0)).toHaveAttribute("aria-selected", "true");
  await expect(status(page)).toHaveText("2 rows selected");
  // Teclado: da primeira célula de dado, Home leva à coluna da caixa e Espaço marca.
  await grid(page).locator('[data-cell="1:0"]').click();
  await page.keyboard.press("Home");
  await expect(grid(page).locator('[data-cell="1:-1"]')).toBeFocused();
  await page.keyboard.press("Space");
  await expect(rows.nth(1)).toHaveAttribute("aria-selected", "true");
  await expect(status(page)).toHaveText("3 rows selected");
  // Digitar na coluna da caixa não abre editor; Delete não limpa nada.
  await page.keyboard.press("x");
  await expect(grid(page).getByRole("textbox")).toHaveCount(0);
  const all = grid(page).getByRole("columnheader").first().locator("label");
  await expect(grid(page).getByRole("checkbox", { name: "Select all rows" })).toBeChecked({ checked: false });
  await all.click();
  await expect(rows.and(page.locator("[aria-selected=true]"))).toHaveCount(5);
  await all.click();
  await expect(rows.and(page.locator("[aria-selected=true]"))).toHaveCount(0);
  await expect(status(page)).toHaveText("0 rows selected");
  await expect(grid(page)).toHaveAttribute("aria-colcount", "8");
  await expect(grid(page).getByRole("columnheader", { name: "Product" })).toHaveAttribute("aria-colindex", "2");
});

// interação: DataGrid
test("DataGrid: coluna muda de largura arrastando a borda e pelas setas, com mínimo, também em RTL", async ({ page }) => {
  for (const dir of ["", ";dir:rtl"]) {
    await story(page, "colunas-redimensionaveis", "light", dir);
    const header = grid(page).getByRole("columnheader", { name: "Task" });
    const handle = grid(page).getByRole("separator", { name: "Resize Task" });
    const before = (await header.boundingBox())!.width;
    const box = (await handle.boundingBox())!;
    const rtl = dir !== "";
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + (rtl ? -80 : 80), box.y + box.height / 2, { steps: 5 });
    await page.mouse.up();
    await expect.poll(async () => Math.round((await header.boundingBox())!.width - before)).toBe(80);
    await expect(handle).toBeFocused();
    const wide = Number(await handle.getAttribute("aria-valuenow"));
    await page.keyboard.press("ArrowLeft");
    await expect(handle).toHaveAttribute("aria-valuenow", String(rtl ? wide + 16 : wide - 16));
    await page.keyboard.press("Home");
    await expect(handle).toHaveAttribute("aria-valuenow", "64");
    await expect.poll(async () => Math.round((await header.boundingBox())!.width)).toBe(64);
  }
});

// interação: DataGrid
test("DataGrid: sem resizableColumns, sortable nem selectable, nada disso aparece", async ({ page }) => {
  await story(page, "padrao");
  await expect(grid(page).getByRole("separator")).toHaveCount(0);
  await expect(grid(page).locator("thead button")).toHaveCount(0);
  await expect(grid(page).getByRole("checkbox")).toHaveCount(0);
  await expect(grid(page).locator("[aria-sort]")).toHaveCount(0);
});
