import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { readFileSync } from "node:fs";
test.use({ screenshot: "off", trace: "off" });
const axe = readFileSync("node_modules/axe-core/axe.min.js", "utf8");
const story = (page: Page, id: string, mode = "light", theme = "refy") =>
  page.goto(`/iframe.html?id=${id}&viewMode=story&globals=theme:${theme};mode:${mode}`);
async function noAxeViolations(page: Page) {
  await page.addScriptTag({ content: axe });
  const violations = await page.evaluate(async () => {
    const result = await (window as unknown as { axe: { run: (el: Element, opts: object) => Promise<{ violations: { id: string; nodes: unknown[] }[] }> } }).axe.run(document.querySelector("#storybook-root")!, { resultTypes: ["violations"] });
    return result.violations.map((v) => `${v.id} (${v.nodes.length})`);
  });
  expect(violations).toEqual([]);
}

// Contraste e papéis nos temas: as três famílias em estados com cor (força, erro, etiquetas).
for (const theme of ["refy", "cobalto"]) {
  for (const mode of ["light", "dark"]) {
    test(`Truncate, PasswordInput e TagsInput sem violações do axe (${theme}, ${mode})`, async ({ page }) => {
      for (const id of [
        "components-atoms-truncate--padrao",
        "components-atoms-truncate--esmaecido",
        "components-molecules-passwordinput--so-forca",
        "components-molecules-passwordinput--estados",
        "components-molecules-tagsinput--validacao",
        "components-molecules-tagsinput--estados",
      ]) {
        await story(page, id, mode, theme);
        await expect(page.locator("#storybook-root > *").first()).toBeVisible();
        await noAxeViolations(page);
      }
      // Força média, regra cumprida e aviso de Caps Lock: as cores --weak-ink e --ok-ink também passam.
      await story(page, "components-molecules-passwordinput--nova-senha", mode, theme);
      const field = page.getByLabel("New password", { exact: true });
      await field.fill("lemonade-river");
      await expect(page.getByText("Password strength: medium")).toBeVisible();
      await field.evaluate((el) => el.dispatchEvent(new KeyboardEvent("keydown", { key: "A", modifierCapsLock: true, bubbles: true } as KeyboardEventInit)));
      await expect(page.getByText("Caps Lock is on")).toBeVisible();
      await noAxeViolations(page);
      await field.fill("abc");
      await expect(page.getByText("Password strength: weak")).toBeVisible();
      await noAxeViolations(page);
    });
  }
}

// interação: Truncate
test("Truncate: botão só quando passa das linhas, aria-expanded e aria-controls", async ({ page }) => {
  await story(page, "components-atoms-truncate--padrao");
  const more = page.getByRole("button", { name: "Show more" });
  await expect(more).toHaveAttribute("aria-expanded", "false");
  const controls = (await more.getAttribute("aria-controls"))!;
  const text = page.locator(`[id="${controls}"]`);
  const closed = (await text.boundingBox())!.height;
  await more.focus();
  await page.keyboard.press("Enter");
  const less = page.getByRole("button", { name: "Show less" });
  await expect(less).toHaveAttribute("aria-expanded", "true");
  await expect(less).toBeFocused();
  expect((await text.boundingBox())!.height).toBeGreaterThan(closed + 10);
  await page.keyboard.press("Space");
  await expect(page.getByRole("button", { name: "Show more" })).toBeVisible();
  const box = (await page.getByRole("button", { name: "Show more" }).boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(24);
  await noAxeViolations(page);

  await story(page, "components-atoms-truncate--curto");
  await expect(page.getByText("Two bedrooms, five minutes from the metro.")).toBeVisible();
  await expect(page.getByRole("button")).toHaveCount(0);
});

test("Truncate: controlado com rótulos próprios e o botão some quando a largura deixa de cortar", async ({ page }) => {
  await story(page, "components-atoms-truncate--controlado");
  await page.getByRole("button", { name: "Read the full review" }).click();
  await expect(page.getByText("Open: yes")).toBeVisible();
  await page.getByRole("button", { name: "Collapse review" }).click();
  await expect(page.getByText("Open: no")).toBeVisible();

  await story(page, "components-atoms-truncate--padrao");
  await expect(page.getByRole("button", { name: "Show more" })).toBeVisible();
  await page.setViewportSize({ width: 4000, height: 800 });
  // Sem o limite de largura da story, o texto cabe em uma linha e o botão sai.
  await page.getByRole("button", { name: "Show more" }).evaluate((button) => {
    (button.parentElement!.parentElement as HTMLElement).style.maxWidth = "none";
  });
  await expect(page.getByRole("button", { name: "Show more" })).toHaveCount(0);
});

test("Truncate: link escondido pelo corte que recebe foco abre o texto", async ({ page }) => {
  await story(page, "components-atoms-truncate--com-links");
  const more = page.getByRole("button", { name: "Show more" });
  await expect(more).toHaveAttribute("aria-expanded", "false");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "the changelog" })).toBeFocused();
  await expect(page.getByRole("button", { name: "Show less" })).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("link", { name: "the changelog" })).toBeInViewport();
});

// interação: PasswordInput
test("PasswordInput: olho com aria-pressed mostra a senha sem tirar o foco do campo", async ({ page }) => {
  await story(page, "components-molecules-passwordinput--padrao");
  const field = page.getByLabel("Password", { exact: true });
  await expect(field).toHaveAttribute("type", "password");
  await expect(field).toHaveAttribute("autocomplete", "current-password");
  await field.fill("hunter2");
  const eye = page.getByRole("button", { name: "Show password" });
  await expect(eye).toHaveAttribute("aria-pressed", "false");
  await eye.click();
  await expect(field).toHaveAttribute("type", "text");
  await expect(eye).toHaveAttribute("aria-pressed", "true");
  await expect(field).toBeFocused();
  // Pelo teclado: Tab chega ao olho e Espaço volta a ocultar.
  await page.keyboard.press("Tab");
  await expect(eye).toBeFocused();
  await page.keyboard.press("Space");
  await expect(field).toHaveAttribute("type", "password");
  expect((await eye.boundingBox())!.height).toBeGreaterThanOrEqual(24);
  await noAxeViolations(page);
});

test("PasswordInput: aviso de Caps Lock aparece e some", async ({ page }) => {
  await story(page, "components-molecules-passwordinput--padrao");
  const field = page.getByLabel("Password", { exact: true });
  await field.focus();
  await field.evaluate((el) => el.dispatchEvent(new KeyboardEvent("keydown", { key: "A", modifierCapsLock: true, bubbles: true } as KeyboardEventInit)));
  await expect(page.getByText("Caps Lock is on")).toBeVisible();
  await field.evaluate((el) => el.dispatchEvent(new KeyboardEvent("keydown", { key: "a", bubbles: true })));
  await expect(page.getByText("Caps Lock is on")).toHaveCount(0);
});

test("PasswordInput: força e requisitos mudam ao digitar e o anúncio espera a pausa", async ({ page }) => {
  await story(page, "components-molecules-passwordinput--nova-senha");
  const field = page.getByLabel("New password", { exact: true });
  await expect(field).toHaveAttribute("autocomplete", "new-password");
  const rules = page.getByRole("list", { name: "Password requirements" });
  await expect(rules.getByRole("listitem")).toHaveCount(4);
  await expect(rules).toContainText("At least 8 characters, not met");
  const live = page.locator('[aria-live="polite"]').last();
  await field.pressSequentially("abc", { delay: 30 });
  await expect(page.getByText("Password strength: weak")).toBeVisible();
  // Durante a digitação a região fica quieta; depois da pausa diz a força e as regras.
  await field.pressSequentially("defgh", { delay: 30 });
  await expect(live).toHaveText("");
  await expect(live).toHaveText("Password strength: weak. 1 of 4 requirements met", { timeout: 3000 });
  await field.fill("Sunny-Harbor-42!");
  await expect(page.getByText("Password strength: strong")).toBeVisible();
  await expect(rules).toContainText("One symbol, met");
  await expect(live).toHaveText("Password strength: strong. 4 of 4 requirements met", { timeout: 3000 });
  await expect(field).toHaveAttribute("aria-describedby", /strength/);
  await noAxeViolations(page);
});

test("passwordStrength é pura e local: comuns e curtas são fracas, longas e variadas são fortes", async ({ page }) => {
  await story(page, "components-molecules-passwordinput--so-forca");
  await expect(page.getByText("Password strength: strong")).toBeVisible();
  await page.getByLabel("Choose a password", { exact: true }).fill("password123");
  await expect(page.getByText("Password strength: weak")).toBeVisible();
  await page.getByLabel("Choose a password", { exact: true }).fill("lemonade-river");
  await expect(page.getByText("Password strength: medium")).toBeVisible();
});

// interação: TagsInput
test("TagsInput: Enter, vírgula e Tab criam; Backspace seleciona e remove; anúncio na região live", async ({ page }) => {
  await story(page, "components-molecules-tagsinput--controlado");
  const input = page.getByRole("textbox", { name: "Skills" });
  const tags = page.getByRole("list", { name: "Added tags" });
  const live = page.locator('[aria-live="polite"]');
  await input.fill("node");
  await input.press("Enter");
  await expect(page.getByText("Tags: react, css, node")).toBeVisible();
  await expect(live).toHaveText("node added");
  await input.pressSequentially("vue,");
  await expect(page.getByText("Tags: react, css, node, vue")).toBeVisible();
  await expect(input).toHaveValue("");
  await input.fill("go");
  await input.press("Tab");
  await expect(page.getByText("Tags: react, css, node, vue, go")).toBeVisible();
  await expect(input).toBeFocused();
  await expect(tags.getByRole("listitem")).toHaveCount(5);
  // Tab com o campo vazio sai do campo normalmente.
  await input.press("Tab");
  await expect(input).not.toBeFocused();
  await input.focus();
  // Backspace no campo vazio leva à última etiqueta; de novo, remove e volta ao campo.
  await input.press("Backspace");
  await expect(page.getByRole("button", { name: "Remove go" })).toBeFocused();
  await page.keyboard.press("Backspace");
  await expect(page.getByText("Tags: react, css, node, vue")).toBeVisible();
  await expect(live).toHaveText("go removed");
  await expect(input).toBeFocused();
  // Setas andam entre as etiquetas e voltam ao campo.
  await input.press("ArrowLeft");
  await expect(page.getByRole("button", { name: "Remove vue" })).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByRole("button", { name: "Remove node" })).toBeFocused();
  await page.keyboard.press("Delete");
  await expect(page.getByRole("button", { name: "Remove vue" })).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(input).toBeFocused();
  // Duplicada (sem diferença de maiúsculas) é recusada com aviso visível.
  await input.fill("React");
  await input.press("Enter");
  await expect(page.locator("p", { hasText: "React is already in the list" })).toBeVisible();
  await expect(input).toHaveAttribute("aria-invalid", "true");
  await expect(input).toHaveValue("React");
  const remove = (await page.getByRole("button", { name: "Remove react" }).boundingBox())!;
  expect(remove.width).toBeGreaterThanOrEqual(24);
  expect(remove.height).toBeGreaterThanOrEqual(24);
  await noAxeViolations(page);
});

test("TagsInput: colar lista cria várias, valida, respeita o máximo e o clique em remover funciona", async ({ page }) => {
  await story(page, "components-molecules-tagsinput--validacao");
  const input = page.getByRole("textbox", { name: "Invite by email" });
  await input.focus();
  await input.evaluate((el) => {
    const data = new DataTransfer();
    data.setData("text", "bia@example.com, not-an-email, caio@example.com");
    el.dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }));
  });
  const list = page.getByRole("list", { name: "Added tags" });
  await expect(list.getByRole("listitem")).toHaveCount(3);
  await expect(page.locator("p", { hasText: "not-an-email is not a valid email" })).toBeVisible();
  await expect(input).toHaveValue("not-an-email");
  await input.fill("dani@example.com");
  await input.press("Enter");
  await expect(page.locator("p", { hasText: "Limit of 3 tags reached" })).toBeVisible();
  await expect(list.getByRole("listitem")).toHaveCount(3);
  await page.getByRole("button", { name: "Remove bia@example.com" }).click();
  await expect(list.getByRole("listitem")).toHaveCount(2);
  await input.focus();
  await input.press("Enter");
  await expect(list.getByRole("listitem")).toHaveCount(3);
  await expect(list).toContainText("dani@example.com");
});

test("TagsInput: sugestões no padrão combobox, filtradas, com setas, Enter e Esc", async ({ page }) => {
  await story(page, "components-molecules-tagsinput--sugestoes");
  const input = page.getByRole("combobox", { name: "Labels" });
  await expect(input).toHaveAttribute("aria-expanded", "false");
  await input.fill("do");
  const listbox = page.getByRole("listbox", { name: "Suggestions" });
  await expect(listbox).toBeVisible();
  await expect(input).toHaveAttribute("aria-expanded", "true");
  await expect(listbox.getByRole("option")).toHaveText(["documentation"]);
  await input.press("ArrowDown");
  await expect(input).toHaveAttribute("aria-activedescendant", /suggestions-0$/);
  await expect(listbox.getByRole("option", { name: "documentation" })).toHaveAttribute("aria-selected", "true");
  await input.press("Enter");
  await expect(page.getByRole("button", { name: "Remove documentation" })).toBeVisible();
  await expect(input).toHaveValue("");
  // A que já foi adicionada sai da lista.
  await input.press("ArrowDown");
  await expect(listbox.getByRole("option", { name: "documentation" })).toHaveCount(0);
  await expect(listbox.getByRole("option", { name: "bug" })).toHaveCount(0);
  await input.press("Escape");
  await expect(listbox).toHaveCount(0);
  // Clique na opção adiciona e devolve o foco ao campo.
  await input.fill("perf");
  await listbox.getByRole("option", { name: "performance" }).click();
  await expect(page.getByRole("button", { name: "Remove performance" })).toBeVisible();
  await expect(input).toBeFocused();
  await input.fill("perf");
  await expect(listbox).toHaveCount(0);
  await noAxeViolations(page);
});
