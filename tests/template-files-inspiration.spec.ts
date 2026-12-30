import { test, expect, type Page } from "@playwright/test";
import { showPreview } from "./support/preview";
test.use({ screenshot: "off", trace: "off" });
const story = `/iframe.html?id=fundamentos-playground--blocks&viewMode=story&globals=theme:refy;mode:light`;

// Abre o template na vitrine e devolve o documento do iframe. Os textos do template ficam em
// inglês; as mensagens dos componentes seguem o idioma do navegador (pt-BR nos testes).
async function openBlock(page: Page, id: string) {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(story);
  const root = page.getByTestId("playground");
  await root.getByRole("navigation", { name: "Escolher template" }).locator(`[data-block-target="${id}"]`).click();
  const block = root.getByRole("region", { name: `Template: ${id}`, exact: true });
  const frame = block.locator("iframe").contentFrame();
  await expect(frame.locator("[data-refy-scope]")).toBeVisible({ timeout: 15000 });
  // Prévia inteira na tela: ver tests/support/preview.ts.
  await showPreview(block);
  return { block, frame };
}

// interação: TreeView, BulkActionBar
test("files-01: pasta pela árvore, marcar arquivos, ação em massa e excluir", async ({ page }) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const { frame } = await openBlock(page, "files-01");
  const tree = frame.getByRole("tree", { name: "Folders" });
  await expect(tree.getByRole("treeitem", { name: /^Spring launch/ })).toBeVisible();
  await tree.getByRole("treeitem", { name: /^Finance/ }).click();
  await expect(frame.getByRole("heading", { level: 1, name: "Finance" })).toBeVisible();
  await expect(frame.getByRole("group", { name: "Ações em massa" })).toHaveCount(0);
  for (const name of ["Taxes.pdf", "Payroll.xlsx"]) {
    await frame.getByRole("checkbox", { name: `Select ${name}` }).focus();
    await page.keyboard.press("Space");
  }
  const bar = frame.getByRole("group", { name: "Ações em massa" });
  await expect(bar.getByText("2 selecionados")).toBeVisible();
  await bar.getByRole("button", { name: "Share" }).click();
  await expect(frame.getByText(/^Sharing 2 files\./)).toBeVisible();
  await frame.getByRole("checkbox", { name: "Select Taxes.pdf" }).focus();
  await page.keyboard.press("Space");
  await bar.getByRole("button", { name: "Delete" }).click();
  await expect(frame.getByText("1 file moved to the trash. Undo is available.")).toBeVisible();
  await expect(frame.getByRole("cell", { name: "Taxes.pdf" })).toHaveCount(0);
  expect(errors).toEqual([]);
});

// interação: Masonry
test("inspiration-01: colunas de alturas diferentes, filtro, salvar e carregar mais", async ({ page }) => {
  test.setTimeout(90000);
  const { frame } = await openBlock(page, "inspiration-01");
  const wall = frame.getByRole("list", { name: "Inspiration" });
  const before = await wall.getByRole("listitem").count();
  expect(before).toBeGreaterThan(4);
  const save = frame.getByRole("button", { name: "Save: Cast iron teapot" });
  await save.click();
  await expect(frame.getByRole("button", { name: "Remove from saved: Cast iron teapot" })).toHaveAttribute("aria-pressed", "true");
  await frame.getByRole("radio", { name: "Objects" }).click();
  await expect(wall.getByRole("listitem")).not.toHaveCount(before);
  await expect(wall.getByText("Neon city at night")).toHaveCount(0);
  await frame.getByRole("radio", { name: "All" }).click();
  const more = frame.getByRole("button", { name: "Carregar mais" });
  const count = await wall.getByRole("listitem").count();
  await more.click();
  await expect.poll(() => wall.getByRole("listitem").count()).toBeGreaterThan(count);
  await expect(wall.getByRole("listitem").nth(count)).toBeFocused();
});

test("inspiration-01 e files-01 cabem no celular sem rolagem lateral", async ({ page }) => {
  test.setTimeout(90000);
  for (const id of ["inspiration-01", "files-01"]) {
    const { block, frame } = await openBlock(page, id);
    await page.getByRole("radiogroup", { name: "Largura da prévia", exact: true }).getByRole("radio", { name: "Celular", exact: true }).click();
    await expect.poll(() => block.locator("iframe").evaluate((el) => Math.round(el.getBoundingClientRect().width))).toBe(375);
    const overflow = await frame.locator("html").evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(overflow, id).toBeLessThanOrEqual(0);
  }
});
