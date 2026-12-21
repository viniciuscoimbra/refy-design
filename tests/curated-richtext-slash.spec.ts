import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { axeSource } from "./support/axe";
test.use({ screenshot: "off", trace: "off" });
const axe = axeSource;
const story = (page: Page, id: string, mode = "light") =>
  page.goto(`/iframe.html?id=${id}&viewMode=story&globals=theme:refy;mode:${mode}`);
async function noAxeViolations(page: Page) {
  await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => undefined))));
  if (!(await page.evaluate(() => "axe" in window))) await page.addScriptTag({ content: axe });
  const violations = await page.evaluate(async () => {
    const result = await (window as unknown as { axe: { run: (el: Element, opts: object) => Promise<{ violations: { id: string; nodes: unknown[] }[] }> } }).axe.run(document.querySelector("#storybook-root")!, { resultTypes: ["violations"] });
    return result.violations.map((v) => `${v.id} (${v.nodes.length})`);
  });
  expect(violations).toEqual([]);
}
const html = (page: Page) => page.locator("[data-output='html']");
const markdown = (page: Page) => page.locator("[data-output='markdown']");
/** Seleciona um trecho do texto do editor, como faria o mouse. */
const select = async (page: Page, text: string) =>
  (await page.locator("[role='textbox'][contenteditable]").filter({ hasText: text }).waitFor()) ?? page.evaluate((needle) => {
    const editor = document.querySelector("[role='textbox'][contenteditable]")!;
    const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const at = node.nodeValue!.indexOf(needle);
      if (at < 0) continue;
      (editor as HTMLElement).focus();
      const range = document.createRange();
      range.setStart(node, at);
      range.setEnd(node, at + needle.length);
      getSelection()!.removeAllRanges();
      getSelection()!.addRange(range);
      return true;
    }
    return false;
  }, text);
/** Cursor no fim do editor. */
const caretAtEnd = async (page: Page) =>
  (await page.locator("[role='textbox'][contenteditable]").waitFor()) ?? page.evaluate(() => {
    const editor = document.querySelector("[role='textbox'][contenteditable]") as HTMLElement;
    editor.focus();
    const range = document.createRange();
    range.selectNodeContents(editor.lastElementChild ?? editor);
    range.collapse(false);
    getSelection()!.removeAllRanges();
    getSelection()!.addRange(range);
  });

for (const mode of ["light", "dark"]) {
  // interação: RichTextEditor
  test(`RichTextEditor: toolbar com setas e aria-pressed, negrito pelo teclado e axe (${mode})`, async ({ page }) => {
    await story(page, "components-organisms-richtexteditor--padrao", mode);
    const editor = page.getByRole("textbox", { name: "Description" });
    await expect(editor).toHaveAttribute("aria-multiline", "true");
    await expect(editor).toContainText("The launch moves to");
    const toolbar = page.getByRole("toolbar", { name: "Formatting" });
    const bold = toolbar.getByRole("button", { name: "Bold" });
    const italic = toolbar.getByRole("button", { name: "Italic" });
    await noAxeViolations(page);
    // Um só ponto de Tab na barra: o primeiro botão.
    await page.keyboard.press("Tab");
    await expect(bold).toBeFocused();
    expect(await bold.evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe("none");
    await page.keyboard.press("Tab");
    await expect(editor).toBeFocused();
    expect(await toolbar.getByRole("button").evaluateAll((els) => els.map((el) => el.getAttribute("tabindex")))).toEqual(["0", "-1", "-1", "-1", "-1"]);
    // Seleção dentro do negrito: o botão diz que está ligado.
    await select(page, "next");
    await expect(bold).toHaveAttribute("aria-pressed", "true");
    await select(page, "launch");
    await expect(bold).toHaveAttribute("aria-pressed", "false");
    // Shift+Tab leva à barra; setas andam; Enter aplica sobre a seleção guardada.
    await page.keyboard.press("Shift+Tab");
    await expect(bold).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(italic).toBeFocused();
    await page.keyboard.press("End");
    await expect(toolbar.getByRole("button", { name: "Link" })).toBeFocused();
    await page.keyboard.press("Home");
    await expect(bold).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(html(page)).toContainText("<strong>launch</strong>");
    await expect(markdown(page)).toContainText("The **launch** moves to **next Tuesday**");
    await expect(bold).toHaveAttribute("aria-pressed", "true");
    // Alvos de toque ≥ 24 px.
    for (const button of await toolbar.getByRole("button").all()) {
      const box = (await button.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(24);
      expect(box.height).toBeGreaterThanOrEqual(24);
    }
  });

  // interação: RichTextEditor
  test(`RichTextEditor: @menção e / de bloco com combobox, contagem anunciada e axe com a lista aberta (${mode})`, async ({ page }) => {
    await story(page, "components-organisms-richtexteditor--mencoes-e-blocos", mode);
    const editor = page.getByRole("textbox", { name: "Update" });
    await expect(editor).toHaveAttribute("aria-placeholder", "Type @ to mention someone or / for blocks");
    await expect(editor).toHaveAttribute("data-empty", "");
    await editor.click();
    await page.keyboard.type("Thanks @");
    const people = page.getByRole("listbox", { name: "Suggestions" });
    await expect(people).toBeVisible();
    await expect(people.getByRole("option")).toHaveCount(4);
    await expect(page.getByRole("combobox")).toHaveAttribute("aria-expanded", "true");
    await expect(editor).toHaveAttribute("aria-activedescendant", (await people.getByRole("option").first().getAttribute("id"))!);
    await expect(page.getByRole("status")).toHaveText("4 suggestions");
    await noAxeViolations(page);
    await page.keyboard.press("ArrowDown");
    await expect(editor).toHaveAttribute("aria-activedescendant", (await people.getByRole("option").nth(1).getAttribute("id"))!);
    await page.keyboard.type("an");
    await expect(people.getByRole("option")).toHaveText([/Ana Souza/]);
    await expect(page.getByRole("status")).toHaveText("1 suggestion");
    await page.keyboard.press("Enter");
    await expect(people).toHaveCount(0);
    await expect(html(page)).toContainText('<span data-mention-id="ana">@Ana Souza</span>');
    await expect(markdown(page)).toHaveText("Thanks @Ana Souza");
    await noAxeViolations(page);
    await expect(editor).not.toHaveAttribute("data-empty", "");
    // Esc fecha sem inserir; a mesma barra não reabre até mudar de lugar.
    await page.keyboard.type("and @bru");
    await expect(people).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(people).toHaveCount(0);
    await expect(page.getByRole("combobox")).toHaveAttribute("aria-expanded", "false");
    await expect(editor).not.toHaveAttribute("aria-activedescendant");
    // "/" no começo da linha abre os blocos; o texto depois da barra filtra.
    await page.keyboard.press("Enter");
    await page.keyboard.type("/");
    const blocks = page.getByRole("listbox", { name: "Blocks" });
    await expect(blocks).toBeVisible();
    await expect(page.getByRole("status")).toHaveText("7 blocks");
    await expect(blocks.getByRole("group", { name: "Lists" })).toBeVisible();
    await noAxeViolations(page);
    await page.keyboard.type("subh");
    await expect(blocks.getByRole("option")).toHaveCount(1);
    await expect(page.getByRole("status")).toHaveText("1 block");
    await page.keyboard.press("Enter");
    await expect(blocks).toHaveCount(0);
    await page.keyboard.type("Next steps");
    await expect(html(page)).toContainText("<h3>Next steps</h3>");
    await expect(markdown(page)).toContainText("### Next steps");
    // Barra no meio da palavra não abre: "and/or".
    await page.keyboard.press("Enter");
    await page.keyboard.type("and/or");
    await expect(blocks).toHaveCount(0);
  });
}

// interação: RichTextEditor
test("RichTextEditor: Ctrl/Cmd + B, I e K, link inválido recusado, lista pela barra e Esc devolve o foco", async ({ page }) => {
  await story(page, "components-organisms-richtexteditor--padrao");
  const editor = page.getByRole("textbox", { name: "Description" });
  await select(page, "review");
  await page.keyboard.press("ControlOrMeta+i");
  await expect(html(page)).toContainText("<em>review</em>");
  await expect(markdown(page)).toContainText("_review_");
  await expect(page.getByRole("button", { name: "Italic" })).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("ControlOrMeta+i");
  await expect(html(page)).not.toContainText("<em>");
  await select(page, "venue");
  await page.keyboard.press("ControlOrMeta+b");
  await expect(html(page)).toContainText("<strong>venue</strong>");
  // Ctrl/Cmd + K abre o campo de link com nome; javascript: é recusado com erro.
  await select(page, "Send");
  await page.keyboard.press("ControlOrMeta+k");
  const address = page.getByRole("textbox", { name: "Link address" });
  await expect(address).toBeFocused();
  await noAxeViolations(page);
  await address.fill("javascript:alert(1)");
  await page.keyboard.press("Enter");
  await expect(page.getByText("Use a web address or an email, such as https://example.com.")).toBeVisible();
  await expect(address).toBeFocused();
  await address.fill("example.com/invite");
  await page.keyboard.press("Enter");
  await expect(address).toHaveCount(0);
  await expect(editor).toBeFocused();
  await expect(html(page)).toContainText('<a href="https://example.com/invite">Send</a>');
  await expect(markdown(page)).toContainText("[Send](https://example.com/invite)");
  // Dentro de um link, o campo abre com o endereço e oferece remover.
  await select(page, "Send");
  await expect(page.getByRole("button", { name: "Link" })).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("ControlOrMeta+k");
  await expect(address).toHaveValue("https://example.com/invite");
  await page.getByRole("button", { name: "Remove link" }).click();
  await expect(html(page)).not.toContainText("example.com/invite");
  // Esc no campo de link fecha e devolve o foco ao texto.
  await select(page, "plan");
  await page.keyboard.press("ControlOrMeta+k");
  await page.keyboard.press("Escape");
  await expect(address).toHaveCount(0);
  await expect(editor).toBeFocused();
  // Lista numerada pela barra, no parágrafo do cursor.
  await select(page, "Tuesday");
  await page.getByRole("button", { name: "Numbered list" }).click();
  await expect(page.getByRole("button", { name: "Numbered list" })).toHaveAttribute("aria-pressed", "true");
  await expect(html(page)).toContainText("<ol><li>");
  await expect(markdown(page)).toContainText("1. The launch moves to");
});

// interação: RichTextEditor
test("RichTextEditor: colar HTML perigoso entra e sai limpo (script, onerror, javascript:)", async ({ page }) => {
  await story(page, "components-organisms-richtexteditor--padrao");
  await caretAtEnd(page);
  await page.evaluate(() => {
    const editor = document.querySelector("[role='textbox'][contenteditable]")!;
    const data = new DataTransfer();
    data.setData(
      "text/html",
      '<p>Pasted <b>bold</b> <img src="x" onerror="window.__pwned=1"><script>window.__pwned=2</script><a href="javascript:window.__pwned=3">bad link</a> <a href=" https://example.com/ok " onclick="window.__pwned=4" style="color:red">good link</a><iframe src="https://example.com"></iframe><svg onload="window.__pwned=5"></svg></p>',
    );
    data.setData("text/plain", "Pasted bold bad link good link");
    editor.dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }));
  });
  await expect(html(page)).toContainText("Pasted <strong>bold</strong>");
  const out = (await html(page).textContent())!;
  expect(out).toContain('<a href="https://example.com/ok">good link</a>');
  expect(out).toContain("bad link");
  for (const bad of ["<script", "<img", "<iframe", "<svg", "onerror", "onclick", "onload", "javascript:", "style="]) expect(out).not.toContain(bad);
  // No DOM vivo também: nada de script, imagem, handler ou link perigoso.
  const live = await page.evaluate(() => {
    const editor = document.querySelector("[role='textbox'][contenteditable]")!;
    return {
      tags: editor.querySelectorAll("script, img, iframe, svg, style").length,
      handlers: [...editor.querySelectorAll("*")].flatMap((el) => [...el.attributes].map((a) => a.name)).filter((n) => n.startsWith("on") || n === "style").length,
      hrefs: [...editor.querySelectorAll("a")].map((a) => a.getAttribute("href")),
    };
  });
  expect(live.tags).toBe(0);
  expect(live.handlers).toBe(0);
  expect(live.hrefs.every((href) => /^https?:|^mailto:/.test(href ?? ""))).toBe(true);
  await page.waitForTimeout(0);
  expect(await page.evaluate(() => (window as unknown as { __pwned?: number }).__pwned)).toBeUndefined();
  await expect(markdown(page)).toContainText("Pasted **bold** bad link [good link](https://example.com/ok)");
});

// interação: RichTextEditor
test("RichTextEditor: somente leitura focável sem barra e desligado com a barra desligada", async ({ page }) => {
  await story(page, "components-organisms-richtexteditor--somente-leitura");
  const read = page.getByRole("textbox", { name: "Description" });
  await expect(read).toHaveAttribute("aria-readonly", "true");
  await expect(read).toHaveAttribute("contenteditable", "false");
  await expect(page.getByRole("toolbar")).toHaveCount(0);
  await page.keyboard.press("Tab");
  await expect(read).toBeFocused();
  await noAxeViolations(page);

  await story(page, "components-organisms-richtexteditor--desligado");
  const off = page.getByRole("textbox", { name: "Description" });
  await expect(off).toHaveAttribute("aria-disabled", "true");
  for (const button of await page.getByRole("toolbar").getByRole("button").all()) await expect(button).toBeDisabled();
  await noAxeViolations(page);
});

for (const mode of ["light", "dark"]) {
  // interação: SlashMenu
  test(`SlashMenu: "/" abre a lista, filtra, setas e Enter trocam por markdown, Esc fecha e axe (${mode})`, async ({ page }) => {
    await story(page, "components-molecules-slashmenu--padrao", mode);
    const field = page.getByRole("textbox", { name: "Notes" });
    await noAxeViolations(page);
    await field.click();
    await page.keyboard.type("/");
    const list = page.getByRole("listbox", { name: "Blocks" });
    await expect(list).toBeVisible();
    await expect(page.getByRole("combobox")).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByRole("status")).toHaveText("6 blocks");
    await expect(field).toHaveAttribute("aria-activedescendant", (await list.getByRole("option").first().getAttribute("id"))!);
    await noAxeViolations(page);
    for (const option of await list.getByRole("option").all()) expect((await option.boundingBox())!.height).toBeGreaterThanOrEqual(24);
    // Filtro sem acento e por palavra-chave.
    await page.keyboard.type("cita");
    await expect(list.getByRole("option")).toHaveText([/Quote/]);
    await expect(page.getByRole("status")).toHaveText("1 block");
    await page.keyboard.press("Backspace");
    await page.keyboard.press("Backspace");
    await page.keyboard.press("Backspace");
    await page.keyboard.press("Backspace");
    await page.keyboard.type("list");
    await expect(list.getByRole("option")).toHaveCount(2);
    await page.keyboard.press("ArrowDown");
    await expect(list.getByRole("option").nth(1)).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("Enter");
    await expect(list).toHaveCount(0);
    await expect(field).toHaveValue("1. ");
    await expect(page.getByText("Last block: Numbered list")).toBeVisible();
    // Esc fecha sem trocar o texto; nada encontrado é anunciado.
    await page.keyboard.type("Plan\n/zzz");
    await expect(page.getByRole("status")).toHaveText("No blocks found");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("status")).toHaveText("");
    await expect(field).toHaveValue("1. Plan\n/zzz");
    // Barra no meio de uma palavra não abre.
    await page.keyboard.type(" and/or");
    await expect(list).toHaveCount(0);
  });
}

// interação: SlashMenu
test("SlashMenu: entrada sem bloco insere o texto dela, grupos têm nome e o campo desligado não abre", async ({ page }) => {
  await story(page, "components-molecules-slashmenu--personalizado");
  const field = page.getByRole("textbox", { name: "Meeting notes" });
  await field.click();
  await page.keyboard.type("Signed /sig");
  await page.keyboard.press("Tab");
  await expect(field).toHaveValue("Signed — Ana Souza, Product design");

  await story(page, "components-molecules-slashmenu--grupos");
  await page.getByRole("textbox", { name: "Notes" }).click();
  await page.keyboard.type("/");
  const list = page.getByRole("listbox", { name: "Blocks" });
  await expect(list.getByRole("group", { name: "Basic" })).toBeVisible();
  await expect(list.getByRole("group", { name: "Lists" }).getByRole("option")).toHaveCount(3);
  await noAxeViolations(page);
  await page.keyboard.type("task");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("textbox", { name: "Notes" })).toHaveValue("- [ ] ");

  await story(page, "components-molecules-slashmenu--desligado");
  await expect(page.getByRole("textbox", { name: "Notes" })).toBeDisabled();
  await noAxeViolations(page);
});

// interação: RichTextEditor
test("RichTextEditor e SlashMenu cabem em 375 px: barra quebra a linha, campo de link e lista sem rolagem lateral", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await story(page, "components-organisms-richtexteditor--mencoes-e-blocos");
  const editor = page.getByRole("textbox", { name: "Update" });
  await editor.click();
  await page.keyboard.type("/");
  await expect(page.getByRole("listbox", { name: "Blocks" })).toBeVisible();
  const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  expect(await fits()).toBe(true);
  const list = (await page.getByRole("listbox", { name: "Blocks" }).boundingBox())!;
  expect(list.x + list.width).toBeLessThanOrEqual(375);
  await page.keyboard.press("Escape");
  await page.keyboard.press("ControlOrMeta+k");
  await expect(page.getByRole("textbox", { name: "Link address" })).toBeVisible();
  expect(await fits()).toBe(true);
  await story(page, "components-molecules-slashmenu--padrao");
  await page.getByRole("textbox", { name: "Notes" }).click();
  await page.keyboard.type("/");
  await expect(page.getByRole("listbox", { name: "Blocks" })).toBeVisible();
  expect(await fits()).toBe(true);
});
