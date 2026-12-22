import { test, expect } from "@playwright/test";
import type { Locator, Page } from "@playwright/test";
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
/** Contraste WCAG entre duas cores `rgb()` calculadas pelo navegador. */
const contrast = (a: string, b: string) => {
  const lum = (c: string) => {
    const [r, g, bl] = c.match(/[\d.]+/g)!.slice(0, 3).map((n) => {
      const v = Number(n) / 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
/** Cor do texto contra o primeiro fundo opaco subindo a árvore. */
const textContrast = (locator: Locator) =>
  locator.evaluate((el) => {
    const color = getComputedStyle(el).color;
    let node: Element | null = el;
    let bg = "rgb(255, 255, 255)";
    while (node) {
      const c = getComputedStyle(node).backgroundColor;
      if (c && !c.endsWith(", 0)") && c !== "transparent") { bg = c; break; }
      node = node.parentElement;
    }
    return [color, bg];
  });
const minTarget = async (locator: Locator, size = 24) => {
  const box = (await locator.boundingBox())!;
  expect(box.width).toBeGreaterThanOrEqual(size);
  expect(box.height).toBeGreaterThanOrEqual(size);
};
/** Célula pela posição ARIA (linha 1 é o cabeçalho). */
const cell = (grid: Locator, row: number, col: number) =>
  grid.locator(`[role="row"][aria-rowindex="${row}"] [role="gridcell"][aria-colindex="${col}"]`);
/** Cola TSV pelo evento paste, com DataTransfer, na célula em foco: não depende da área de transferência do sistema. */
const pasteEvent = (target: Locator, text: string) =>
  target.evaluate((el, tsv) => {
    const data = new DataTransfer();
    data.setData("text/plain", tsv);
    el.dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }));
  }, text);

const GRID = "components-organisms-datagrid--padrao";
const PICKER = "components-molecules-propertypicker--padrao";

for (const mode of ["light", "dark"]) {
  // interação: DataGrid
  test(`DataGrid: grid ARIA com índices, uma célula no Tab, setas, edição com Enter/Tab/Esc e axe (${mode})`, async ({ page }) => {
    await story(page, GRID, mode);
    const grid = page.getByRole("grid", { name: "Inventory" });
    await expect(grid).toBeVisible();
    await expect(grid).toHaveAttribute("aria-rowcount", "6");
    await expect(grid).toHaveAttribute("aria-colcount", "7");
    await expect(grid).toHaveAttribute("aria-multiselectable", "true");
    await expect(grid.getByRole("columnheader", { name: "Price" })).toHaveAttribute("aria-colindex", "4");
    // Tabindex móvel: só uma célula entra na ordem do Tab.
    await expect(grid.locator('[role="gridcell"][tabindex="0"]')).toHaveCount(1);
    await expect(cell(grid, 2, 1)).toHaveAttribute("tabindex", "0");
    // Número e data no idioma da página (en na prévia): moeda e data por Intl.
    await expect(cell(grid, 2, 4)).toHaveText("$49.90");
    await expect(cell(grid, 2, 7)).toHaveText("Jan 15, 2027");
    await expect(cell(grid, 2, 2)).toHaveAttribute("aria-readonly", "true");
    await noAxeViolations(page);

    await page.keyboard.press("Tab");
    await expect(cell(grid, 2, 1)).toBeFocused();
    expect(await cell(grid, 2, 1).evaluate((el) => getComputedStyle(el, "::after").borderTopWidth)).toBe("2px");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowDown");
    const price = cell(grid, 3, 4);
    await expect(price).toBeFocused();
    await expect(price).toHaveAttribute("tabindex", "0");
    await expect(cell(grid, 2, 1)).toHaveAttribute("tabindex", "-1");
    // Digitar começa a editar e troca o valor; Enter confirma e desce.
    await page.keyboard.type("210.5");
    const editor = grid.getByRole("textbox", { name: "Price, row 2" });
    await expect(editor).toBeFocused();
    await expect(editor).toHaveValue("210.5");
    await page.keyboard.press("Enter");
    await expect(price).toHaveText("$210.50");
    await expect(cell(grid, 4, 4)).toBeFocused();
    await expect(page.getByText("Last change: 1 cell")).toBeVisible();
    // F2 abre com o valor; Esc cancela e devolve o foco à célula.
    await page.keyboard.press("F2");
    await expect(grid.getByRole("textbox", { name: "Price, row 3" })).toHaveValue("320");
    await page.keyboard.press("Backspace");
    await page.keyboard.press("Escape");
    await expect(cell(grid, 4, 4)).toHaveText("$320.00");
    await expect(cell(grid, 4, 4)).toBeFocused();
    // Tab no editor confirma e vai à direita; fora do editor, Tab sai da grade.
    await page.keyboard.press("Enter");
    await page.keyboard.press("Tab");
    await expect(cell(grid, 4, 5)).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(grid.locator(":focus")).toHaveCount(0);
    await noAxeViolations(page);
  });
}

// interação: DataGrid
test("DataGrid: select com busca, caixa com Espaço, data, validação com mensagem lida, Delete e somente leitura", async ({ page }) => {
  await story(page, GRID);
  const grid = page.getByRole("grid", { name: "Inventory" });
  const status = page.getByRole("status");
  // Select: digitar filtra a lista (combobox com listbox), setas e Enter escolhem.
  await cell(grid, 2, 3).click();
  await page.keyboard.type("t");
  const combo = grid.getByRole("combobox", { name: "Category, row 1" });
  await expect(combo).toBeFocused();
  await expect(combo).toHaveAttribute("aria-expanded", "true");
  const list = page.getByRole("listbox", { name: "Category options" });
  await expect(list.getByRole("option")).toHaveText(["Lighting", "Furniture", "Textiles"]);
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await expect(list.getByRole("option", { name: "Textiles" })).toHaveAttribute("aria-selected", "true");
  await expect(combo).toHaveAttribute("aria-activedescendant", (await list.getByRole("option", { name: "Textiles" }).getAttribute("id"))!);
  await page.keyboard.press("Enter");
  await expect(cell(grid, 2, 3)).toHaveText("Textiles");
  await expect(cell(grid, 3, 3)).toBeFocused();
  // Caixa: Espaço alterna sem modo de edição; o estado é lido como texto.
  await page.keyboard.press("ArrowDown");
  for (let i = 0; i < 3; i += 1) await page.keyboard.press("ArrowRight");
  await expect(cell(grid, 4, 6)).toBeFocused();
  await expect(cell(grid, 4, 6)).toHaveText("No");
  await page.keyboard.press("Space");
  await expect(cell(grid, 4, 6)).toHaveText("Yes");
  // Data: Enter abre o campo de data com o valor ISO.
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  const date = grid.getByLabel("Restock, row 3");
  await expect(date).toHaveAttribute("type", "date");
  await date.fill("2027-03-09");
  await page.keyboard.press("Enter");
  await expect(cell(grid, 4, 7)).toHaveText("Mar 9, 2027");
  // Validação: valor que não serve mantém o editor aberto, com aria-invalid e a mensagem anunciada.
  await cell(grid, 5, 4).click();
  await page.keyboard.type("-3");
  await page.keyboard.press("Enter");
  const bad = grid.getByRole("textbox", { name: "Price, row 4" });
  await expect(bad).toHaveAttribute("aria-invalid", "true");
  const messageId = await bad.getAttribute("aria-describedby");
  await expect(page.locator(`[id="${messageId}"]`)).toHaveText("Price: Price can't be negative.");
  await expect(status).toHaveText("Price: Price can't be negative.");
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.type("abc");
  await page.keyboard.press("Enter");
  await expect(status).toHaveText("Price: Enter a number.");
  await page.keyboard.press("Escape");
  await expect(cell(grid, 5, 4)).toHaveText("$35.50");
  // Obrigatório: Delete limpa e a célula vazia fica inválida, com a mensagem ligada por aria-describedby.
  await cell(grid, 3, 1).click();
  await page.keyboard.press("Delete");
  await expect(status).toHaveText("1 cell cleared");
  const name = cell(grid, 3, 1);
  await expect(name).toHaveAttribute("aria-invalid", "true");
  await expect(page.locator(`[id="${await name.getAttribute("aria-describedby")}"]`)).toHaveText("This cell can't be empty.");
  await expect(page.getByText("Product: This cell can't be empty.")).toBeVisible();
  // Somente leitura: Enter não edita e avisa.
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  await expect(grid.getByRole("textbox")).toHaveCount(0);
  await expect(status).toHaveText("This cell is read-only.");
  await noAxeViolations(page);
});

// interação: DataGrid
test("DataGrid: Shift+setas e arrastar selecionam, copiar sai em TSV e colar TSV preenche respeitando tipo e somente leitura", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await story(page, GRID);
  const grid = page.getByRole("grid", { name: "Inventory" });
  const status = page.getByRole("status");
  // Teclado: Shift+setas estende o intervalo e anuncia o tamanho.
  await cell(grid, 2, 3).click();
  await page.keyboard.press("Shift+ArrowRight");
  await page.keyboard.press("Shift+ArrowDown");
  await expect(status).toHaveText("4 cells selected, 2 rows by 2 columns");
  await expect(grid.locator('[role="gridcell"][aria-selected="true"]')).toHaveCount(4);
  await page.keyboard.press("ControlOrMeta+c");
  await expect(status).toHaveText("4 cells copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("Lighting\t49.9\nFurniture\t189");
  // Arrastar seleciona do mesmo jeito.
  const from = (await cell(grid, 2, 4).boundingBox())!;
  const to = (await cell(grid, 4, 5).boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 6 });
  await page.mouse.up();
  await expect(grid.locator('[role="gridcell"][aria-selected="true"]')).toHaveCount(6);
  await expect(status).toHaveText("6 cells selected, 3 rows by 2 columns");
  // Colar pela área de transferência: preenche a partir da célula ativa, lendo cada coluna pelo tipo.
  await cell(grid, 5, 3).click();
  await page.evaluate(() => navigator.clipboard.writeText("Decor\t12.5\t7\n\"Furniture\"\t1,200.75\tseven\n"));
  await page.keyboard.press("ControlOrMeta+v");
  await expect(status).toHaveText("5 cells pasted, 1 skipped (read-only or not valid)");
  await expect(cell(grid, 5, 3)).toHaveText("Decor");
  await expect(cell(grid, 5, 4)).toHaveText("$12.50");
  await expect(cell(grid, 5, 5)).toHaveText("7");
  await expect(cell(grid, 6, 4)).toHaveText("$1,200.75");
  await expect(cell(grid, 6, 5)).toHaveText("30");
  await expect(grid.locator('[role="gridcell"][aria-selected="true"]')).toHaveCount(6);
  // Colar pelo evento paste: SKU é somente leitura e opção desconhecida não entra.
  await cell(grid, 2, 1).click();
  await pasteEvent(cell(grid, 2, 1), "Floor lamp\tNEW-1\tGarden");
  await expect(status).toHaveText("1 cell pasted, 2 skipped (read-only or not valid)");
  await expect(cell(grid, 2, 1)).toHaveText("Floor lamp");
  await expect(cell(grid, 2, 2)).toHaveText("LMP-001");
  await expect(cell(grid, 2, 3)).toHaveText("Lighting");
  // Um valor só sobre um intervalo preenche o intervalo inteiro.
  await cell(grid, 2, 6).click();
  await page.keyboard.press("Shift+ArrowDown");
  await page.keyboard.press("Shift+ArrowDown");
  await pasteEvent(cell(grid, 4, 6), "FALSE");
  await expect(status).toHaveText("3 cells pasted");
  await expect(cell(grid, 2, 6)).toHaveText("No");
  await expect(cell(grid, 3, 6)).toHaveText("No");
  await noAxeViolations(page);
});

// interação: DataGrid
test("DataGrid: cabeçalho fixo e primeira coluna fixa ao rolar, célula focada fora de baixo do cabeçalho", async ({ page }) => {
  await story(page, "components-organisms-datagrid--cabecalho-fixo");
  const grid = page.getByRole("grid", { name: "Inventory" });
  await cell(grid, 2, 1).click();
  await page.keyboard.press("ControlOrMeta+ArrowDown");
  const last = cell(grid, 41, 1);
  await expect(last).toBeFocused();
  const header = grid.getByRole("columnheader", { name: "Product" });
  const scroller = page.locator("[data-sticky-first]").locator("..");
  expect(await scroller.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
  const headerBox = (await header.boundingBox())!;
  const scrollerBox = (await scroller.boundingBox())!;
  expect(Math.abs(headerBox.y - scrollerBox.y)).toBeLessThan(2);
  await page.keyboard.press("ControlOrMeta+ArrowUp");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  const focused = (await cell(grid, 4, 1).boundingBox())!;
  expect(focused.y).toBeGreaterThanOrEqual(headerBox.y + headerBox.height - 1);
  await page.keyboard.press("End");
  expect(await scroller.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  const first = (await cell(grid, 4, 1).boundingBox())!;
  expect(Math.abs(first.x - scrollerBox.x)).toBeLessThan(3);
  await noAxeViolations(page);
});

for (const mode of ["light", "dark"]) {
  // interação: PropertyPicker
  test(`PropertyPicker: botões com nome e atalho, menu com busca em combobox, escolher devolve o foco, contraste e axe (${mode})`, async ({ page }) => {
    await story(page, PICKER, mode);
    const group = page.getByRole("group", { name: "Issue properties" });
    await expect(group).toBeVisible();
    const status = group.getByRole("button", { name: "Status: In progress" });
    await expect(status).toHaveAttribute("aria-keyshortcuts", "s");
    await expect(status).toHaveAttribute("aria-haspopup", "dialog");
    await expect(group.getByRole("button", { name: "Priority: High" })).toBeVisible();
    await expect(group.getByRole("button", { name: "Assignee: Ada Moreno" })).toBeVisible();
    await expect(group.getByRole("button", { name: "Due date: No date" })).toBeVisible();
    await expect(group.getByRole("button", { name: "Labels: Bug" })).toBeVisible();
    await minTarget(status);
    const empty = await textContrast(group.getByRole("button", { name: "Due date: No date" }).locator("span").last());
    expect(contrast(empty[0], empty[1])).toBeGreaterThanOrEqual(4.5);
    await noAxeViolations(page);
    // Teclado: Enter abre o menu; o foco vai à busca; setas movem e Enter escolhe.
    await status.focus();
    await page.keyboard.press("Enter");
    await expect(status).toHaveAttribute("aria-expanded", "true");
    const dialog = page.getByRole("dialog", { name: "Change Status" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText("S", { exact: true })).toBeVisible();
    const search = dialog.getByRole("combobox", { name: "Search Status" });
    await expect(search).toBeFocused();
    const list = dialog.getByRole("listbox", { name: "Status" });
    await expect(list.getByRole("option", { name: "In progress" })).toHaveAttribute("aria-selected", "true");
    await expect(search).toHaveAttribute("aria-activedescendant", (await list.getByRole("option", { name: "In progress" }).getAttribute("id"))!);
    await noAxeViolations(page);
    await page.keyboard.type("rev");
    await expect(list.getByRole("option")).toHaveText(["In review4"]);
    await page.keyboard.press("Enter");
    await expect(dialog).toBeHidden();
    const changed = group.getByRole("button", { name: "Status: In review" });
    await expect(changed).toBeFocused();
    expect(await changed.evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe("none");
    await expect(page.getByText("Last change: status")).toBeVisible();
    await expect(group.getByRole("status")).toHaveText("Status: In review");
  });
}

// interação: PropertyPicker
test("PropertyPicker: atalho abre o menu, Esc devolve o foco, atalho de opção, responsável, etiquetas várias e data pelo Calendar", async ({ page }) => {
  await story(page, PICKER);
  const group = page.getByRole("group", { name: "Issue properties" });
  // Atalho da propriedade com o foco dentro do grupo.
  await group.getByRole("button", { name: "Status: In progress" }).focus();
  await page.keyboard.press("p");
  const priority = page.getByRole("dialog", { name: "Change Priority" });
  await expect(priority).toBeVisible();
  await expect(priority.getByRole("option")).toHaveText(["Urgent", "High", "Medium", "Low", "No priority"]);
  // Esc fecha e devolve o foco ao botão da propriedade.
  await page.keyboard.press("Escape");
  await expect(priority).toBeHidden();
  await expect(group.getByRole("button", { name: "Priority: High" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(priority.getByRole("combobox", { name: "Search Priority" })).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("Enter");
  await expect(group.getByRole("button", { name: "Priority: Urgent" })).toBeFocused();
  // Atalho de opção com a busca vazia.
  await page.keyboard.press("s");
  await expect(page.getByRole("combobox", { name: "Search Status" })).toBeFocused();
  await page.keyboard.press("5");
  await expect(group.getByRole("button", { name: "Status: Done" })).toBeFocused();
  // Responsável: busca pelas palavras extras (e-mail) e "Unassigned" limpa.
  await page.keyboard.press("a");
  const assignee = page.getByRole("dialog", { name: "Change Assignee" });
  await expect(assignee.getByRole("combobox")).toBeFocused();
  await page.keyboard.type("sam@");
  await expect(assignee.getByRole("option")).toHaveText(["SOSam Okafor"]);
  await page.keyboard.press("Enter");
  await expect(group.getByRole("button", { name: "Assignee: Sam Okafor" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(assignee.getByRole("combobox")).toBeFocused();
  await page.keyboard.type("unas");
  await page.keyboard.press("Enter");
  await expect(group.getByRole("button", { name: "Assignee: Unassigned" })).toBeFocused();
  // Etiquetas: várias, a lista fica aberta e marca aria-selected.
  await page.keyboard.press("l");
  const labels = page.getByRole("dialog", { name: "Change Labels" });
  const labelList = labels.getByRole("listbox", { name: "Labels" });
  await expect(labelList).toHaveAttribute("aria-multiselectable", "true");
  await expect(labels.getByRole("combobox")).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(labels).toBeVisible();
  await expect(labelList.getByRole("option", { name: "Feature" })).toHaveAttribute("aria-selected", "true");
  await expect(labelList.getByRole("option", { name: "Bug" })).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Escape");
  await expect(group.getByRole("button", { name: "Labels: Bug, Feature" })).toBeFocused();
  // Data: o Calendar do refy; escolher um dia fecha e mostra a data no idioma.
  await page.keyboard.press("d");
  const due = page.getByRole("dialog", { name: "Change Due date" });
  await expect(due).toBeVisible();
  await due.getByRole("gridcell").filter({ hasText: /^15$/ }).first().click();
  await expect(due).toBeHidden();
  const dueButton = group.getByRole("button", { name: /^Due date: [A-Z][a-z]{2} 15/ });
  await expect(dueButton).toBeFocused();
  await noAxeViolations(page);
  // Clique fora fecha sem roubar o foco.
  await page.keyboard.press("Enter");
  await expect(due).toBeVisible();
  await page.mouse.click(5, 400);
  await expect(due).toBeHidden();
});

// interação: PropertyPicker
test("PropertyPicker: vertical com nome ao lado, vazio com textos do idioma e desativado", async ({ page }) => {
  await story(page, "components-molecules-propertypicker--vertical");
  const group = page.getByRole("group", { name: "Issue properties" });
  await expect(group).toHaveAttribute("data-layout", "vertical");
  const statusBox = (await group.getByRole("button", { name: "Status: In progress" }).boundingBox())!;
  const labelBox = (await group.getByText("Status", { exact: true }).boundingBox())!;
  expect(statusBox.x).toBeGreaterThan(labelBox.x + labelBox.width);
  await noAxeViolations(page);
  await story(page, "components-molecules-propertypicker--vazio");
  const emptyGroup = page.getByRole("group", { name: "Issue properties" });
  for (const name of ["Status: None", "Priority: No priority", "Assignee: Unassigned", "Due date: No date", "Labels: No labels"])
    await expect(emptyGroup.getByRole("button", { name, exact: true })).toBeVisible();
  await story(page, "components-molecules-propertypicker--desativado");
  const locked = page.getByRole("group", { name: "Locked issue" });
  await expect(locked.getByRole("button", { name: "Status: Done" })).toBeDisabled();
  await noAxeViolations(page);
});
