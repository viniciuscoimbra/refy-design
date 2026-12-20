import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { readFileSync } from "node:fs";
test.use({ screenshot: "off", trace: "off" });
const axe = readFileSync("node_modules/axe-core/axe.min.js", "utf8");
const story = (page: Page, id: string, mode = "light") =>
  page.goto(`/iframe.html?id=${id}&viewMode=story&globals=theme:refy;mode:${mode}`);
async function noAxeViolations(page: Page) {
  if (!(await page.evaluate(() => "axe" in window))) await page.addScriptTag({ content: axe });
  // A lista entra com um fade curto: o contraste vale com a animação terminada.
  await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished)));
  const violations = await page.evaluate(async () => {
    const result = await (window as unknown as { axe: { run: (el: Element, opts: object) => Promise<{ violations: { id: string; nodes: unknown[] }[] }> } }).axe.run(document.querySelector("#storybook-root")!, { resultTypes: ["violations"] });
    return result.violations.map((v) => `${v.id} (${v.nodes.length})`);
  });
  expect(violations).toEqual([]);
}
const field = (page: Page, name = "Comment") => page.getByRole("textbox", { name });
const combo = (page: Page) => page.getByRole("combobox");
const marks = (page: Page) => page.locator('[aria-hidden="true"] mark');

for (const mode of ["light", "dark"]) {
  test(`Mentions: teclado completo, inserção e axe com a lista aberta e fechada (${mode})`, async ({ page }) => {
    await story(page, "components-molecules-mentions--padrao", mode);
    const box = field(page);
    await expect(combo(page)).toHaveAttribute("aria-expanded", "false");
    await noAxeViolations(page);
    await box.click();
    await page.keyboard.type("Hi @");
    // "@" sozinho mostra as primeiras sugestões, e a região live diz quantas são.
    await expect(combo(page)).toHaveAttribute("aria-expanded", "true");
    const list = page.getByRole("listbox", { name: "Suggestions" });
    await expect(list.getByRole("option")).toHaveCount(6);
    await expect(page.getByRole("status")).toHaveText("6 suggestions");
    await page.keyboard.type("an");
    await expect(list.getByRole("option")).toHaveCount(2);
    await expect(page.getByRole("status")).toHaveText("2 suggestions");
    await expect(list.getByRole("option").first()).toHaveAttribute("aria-selected", "true");
    await expect(box).toHaveAttribute("aria-activedescendant", (await list.getByRole("option").first().getAttribute("id"))!);
    await noAxeViolations(page);
    // Setas andam em volta; o item ativo é o activedescendant do textarea.
    await page.keyboard.press("ArrowDown");
    const second = list.getByRole("option").nth(1);
    await expect(second).toHaveAttribute("aria-selected", "true");
    await expect(box).toHaveAttribute("aria-activedescendant", (await second.getAttribute("id"))!);
    await page.keyboard.press("ArrowUp");
    await page.keyboard.press("ArrowUp");
    await expect(list.getByRole("option").last()).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("ArrowDown");
    // Enter insere a primeira (Ana Souza) com espaço depois e fecha a lista.
    await page.keyboard.press("Enter");
    await expect(box).toHaveValue("Hi @Ana Souza ");
    await expect(combo(page)).toHaveAttribute("aria-expanded", "false");
    await expect(box).not.toHaveAttribute("aria-activedescendant");
    await expect(marks(page)).toHaveText(["@Ana Souza"]);
    // Tab também insere.
    await page.keyboard.type("and @bru");
    await expect(list.getByRole("option")).toHaveCount(1);
    await page.keyboard.press("Tab");
    await expect(box).toHaveValue("Hi @Ana Souza and @Bruno Lima ");
    await expect(box).toBeFocused();
    await expect(marks(page)).toHaveText(["@Ana Souza", "@Bruno Lima"]);
    // Esc fecha e a lista não volta enquanto a pessoa segue no mesmo gatilho.
    await page.keyboard.type("@cl");
    await expect(combo(page)).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Escape");
    await expect(combo(page)).toHaveAttribute("aria-expanded", "false");
    await page.keyboard.type("a");
    await expect(combo(page)).toHaveAttribute("aria-expanded", "false");
    // Fora da lista, Enter quebra a linha.
    await page.keyboard.press("Enter");
    await expect(box).toHaveValue("Hi @Ana Souza and @Bruno Lima @cla\n");
    await noAxeViolations(page);
  });
}

// interação: Mentions
test("Mentions: clique insere, apagar dentro da menção a remove inteira e o filtro ignora acento", async ({ page }) => {
  await story(page, "components-molecules-mentions--padrao");
  const box = field(page);
  await box.click();
  await page.keyboard.type("@joao");
  const list = page.getByRole("listbox", { name: "Suggestions" });
  await expect(list.getByRole("option")).toHaveText([/João Pereira/]);
  await page.keyboard.press("Backspace");
  await page.keyboard.press("Backspace");
  await page.keyboard.press("Backspace");
  await page.keyboard.press("Backspace");
  await page.keyboard.type("MÁR");
  await expect(list.getByRole("option")).toHaveText([/Mariana Costa/]);
  await list.getByRole("option", { name: /Mariana Costa/ }).click();
  await expect(box).toHaveValue("@Mariana Costa ");
  await expect(box).toBeFocused();
  // 1º Backspace tira o espaço; o 2º apaga "@Mariana Costa" inteira.
  await page.keyboard.press("Backspace");
  await expect(box).toHaveValue("@Mariana Costa");
  await page.keyboard.press("Backspace");
  await expect(box).toHaveValue("");
  await expect(marks(page)).toHaveCount(0);
  // Delete com o cursor no meio de uma menção também apaga tudo.
  await page.keyboard.type("Ping @ped");
  await page.keyboard.press("Enter");
  await page.keyboard.type("today");
  await expect(box).toHaveValue("Ping @Pedro Alves today");
  await box.evaluate((el: HTMLTextAreaElement) => el.setSelectionRange(8, 8));
  await page.keyboard.press("Delete");
  await expect(box).toHaveValue("Ping  today");
  await expect(box).toHaveJSProperty("selectionStart", 5);
  // Digitar no meio da menção a desfaz: o texto fica e a marca sai.
  await page.keyboard.type("@Pe");
  await page.keyboard.press("Enter");
  await expect(box).toHaveValue("Ping @Pedro Alves today");
  await box.evaluate((el: HTMLTextAreaElement) => el.setSelectionRange(9, 9));
  await page.keyboard.type("x");
  await expect(box).toHaveValue("Ping @Pedxro Alves today");
  await expect(marks(page)).toHaveCount(0);
  // E-mail não abre a lista: o gatilho precisa vir no começo ou depois de espaço.
  await box.fill("");
  await page.keyboard.type("ana@an");
  await expect(combo(page)).toHaveAttribute("aria-expanded", "false");
});

test("Mentions: menções do texto inicial ficam marcadas e onChange devolve as referências", async ({ page }) => {
  await story(page, "components-molecules-mentions--comentario-pr");
  const box = field(page, "Review comment");
  await expect(marks(page)).toHaveText(["@Ana Souza", "@Bruno Lima"]);
  await expect(page.getByText("Notified: Ana Souza, Bruno Lima")).toBeVisible();
  await box.focus();
  await box.evaluate((el: HTMLTextAreaElement) => el.setSelectionRange(10, 10));
  await page.keyboard.press("Backspace");
  await expect(page.getByText("Notified: Bruno Lima")).toBeVisible();
  await expect(box).toHaveValue(/^ and @Bruno Lima, the empty state/);
  await expect(page.getByText(/^\d+ of 500$/)).toBeVisible();
  await noAxeViolations(page);
});

test("Mentions: dois gatilhos buscam pessoas e canais", async ({ page }) => {
  await story(page, "components-molecules-mentions--dois-gatilhos");
  const box = field(page, "Message");
  await box.click();
  await page.keyboard.type("Ship it in #rel");
  const list = page.getByRole("listbox", { name: "Suggestions" });
  await expect(list.getByRole("option")).toHaveText([/releases/]);
  await page.keyboard.press("Enter");
  await page.keyboard.type("cc @an");
  await expect(list.getByRole("option").first()).toContainText("Ana Souza");
  await page.keyboard.press("Enter");
  await expect(box).toHaveValue("Ship it in #releases cc @Ana Souza ");
  await expect(marks(page)).toHaveText(["#releases", "@Ana Souza"]);
  await page.keyboard.type("#zzz");
  await expect(page.locator("div").filter({ hasText: /^No one found$/ }).last()).toBeVisible();
  await expect(page.getByRole("status")).toHaveText("No one found");
  await expect(combo(page)).toHaveAttribute("aria-expanded", "false");
  await noAxeViolations(page);
});

test("Mentions: busca remota mostra Carregando e depois as sugestões", async ({ page }) => {
  await story(page, "components-molecules-mentions--busca-remota");
  const box = field(page, "Assign to");
  await box.click();
  await page.keyboard.type("@cla");
  await expect(page.getByRole("status")).toHaveText("Loading…");
  await noAxeViolations(page);
  const list = page.getByRole("listbox", { name: "Suggestions" });
  await expect(list.getByRole("option")).toHaveText([/Clara Mendes/]);
  await expect(page.getByRole("status")).toHaveText("1 suggestion");
  await page.keyboard.press("Enter");
  await expect(box).toHaveValue("@Clara Mendes ");
});

test("Mentions: estados (limite, erro e desligado) passam no axe nos dois modos", async ({ page }) => {
  for (const mode of ["light", "dark"]) {
    await story(page, "components-molecules-mentions--estados", mode);
    await expect(page.getByText("Write a note before sending.")).toBeVisible();
    await expect(page.getByRole("textbox", { name: "Locked comment" })).toBeDisabled();
    await expect(page.getByRole("textbox", { name: "Note" })).toHaveAttribute("aria-invalid", "true");
    await noAxeViolations(page);
  }
  // Menção que não cabe no limite não entra.
  const reply = page.getByRole("textbox", { name: "Reply" });
  await reply.click();
  await reply.press("End");
  await page.keyboard.type(" @mar");
  await expect(page.getByRole("option", { name: /Mariana Costa/ })).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(reply).toHaveValue("Thanks @Clara Mendes @mar");
});
