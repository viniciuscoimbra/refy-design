import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { axeSource } from "./support/axe";
test.use({ screenshot: "off", trace: "off" });
const axe = axeSource;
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
/** Ordem atual lida das alças: "Reorder Write the brief" vira "Write the brief". */
const orderOf = (page: Page) =>
  page.locator("#storybook-root [data-sortable-handle]").evaluateAll((els) => els.map((el) => el.getAttribute("aria-label")!.replace(/^Reorder /, "")));
const live = (page: Page) => page.locator("#storybook-root ~ * [aria-live='assertive'], #storybook-root [aria-live='assertive']").first();

for (const mode of ["light", "dark"]) {
  // interação: InlineEdit
  test(`InlineEdit: botão com nome, Enter abre, Esc devolve o valor e o foco, Enter confirma e axe (${mode})`, async ({ page }) => {
    await story(page, "components-molecules-inlineedit--padrao", mode);
    const read = page.getByRole("button", { name: "Edit title: Launch plan for the spring release" });
    await expect(read).toBeVisible();
    await noAxeViolations(page);
    await page.keyboard.press("Tab");
    await expect(read).toBeFocused();
    expect(await read.evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe("none");
    // Enter abre o campo com o texto selecionado.
    await page.keyboard.press("Enter");
    const field = page.getByRole("textbox", { name: "Title" });
    await expect(field).toBeFocused();
    await expect(field).toHaveValue("Launch plan for the spring release");
    await noAxeViolations(page);
    await page.keyboard.type("Discarded");
    await page.keyboard.press("Escape");
    await expect(field).toHaveCount(0);
    await expect(read).toBeFocused();
    // F2 também abre; Enter confirma e devolve o foco ao botão com o novo nome.
    await page.keyboard.press("F2");
    await expect(field).toBeFocused();
    await page.keyboard.press("ControlOrMeta+a");
    await page.keyboard.type("Spring release plan");
    await page.keyboard.press("Enter");
    const updated = page.getByRole("button", { name: "Edit title: Spring release plan" });
    await expect(updated).toBeFocused();
    // Botões de confirmar e cancelar com alvo ≥ 24 px.
    await page.keyboard.press("Enter");
    for (const name of ["Save", "Cancel"]) {
      const box = (await page.getByRole("button", { name }).boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(24);
      expect(box.height).toBeGreaterThanOrEqual(24);
    }
  });
}

// interação: InlineEdit
test("InlineEdit: sair do campo confirma, clicar em Cancelar não confirma e o multilinha confirma com Ctrl/Cmd + Enter", async ({ page }) => {
  await story(page, "components-molecules-inlineedit--padrao");
  await page.getByRole("button", { name: /^Edit title:/ }).click();
  const field = page.getByRole("textbox", { name: "Title" });
  await field.fill("Changed by blur");
  await page.locator("body").click({ position: { x: 5, y: 400 } });
  await expect(page.getByRole("button", { name: "Edit title: Changed by blur" })).toBeVisible();
  // Cancelar com o mouse: o blur que vem antes do clique não salva.
  await page.getByRole("button", { name: /^Edit title:/ }).click();
  await field.fill("Should not stay");
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(page.getByRole("button", { name: "Edit title: Changed by blur" })).toBeFocused();
  // Esc vale em qualquer ponto da edição, inclusive com o foco no botão Cancelar.
  await page.keyboard.press("Enter");
  await field.fill("Also discarded");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Cancel" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Edit title: Changed by blur" })).toBeFocused();

  await story(page, "components-molecules-inlineedit--descricao");
  await page.getByRole("button", { name: /^Edit description:/ }).click();
  const area = page.getByRole("textbox", { name: "Description" });
  await expect(area).toBeFocused();
  await page.keyboard.press("End");
  await page.keyboard.press("ControlOrMeta+End");
  await page.keyboard.press("Enter");
  await page.keyboard.type("Third line");
  await expect(area).toBeFocused();
  await expect(area).toHaveValue(/\nThird line$/);
  await page.keyboard.press("ControlOrMeta+Enter");
  await expect(page.getByRole("button", { name: /Third line$/ })).toBeFocused();
  await noAxeViolations(page);
});

// interação: InlineEdit
test("InlineEdit: validação bloqueia e anuncia o erro; placeholder quando vazio; desligado não edita", async ({ page }) => {
  await story(page, "components-molecules-inlineedit--validacao");
  await page.getByRole("button", { name: /^Edit title:/ }).click();
  const field = page.getByRole("textbox", { name: "Title" });
  await field.fill("   ");
  await page.keyboard.press("Enter");
  await expect(field).toBeFocused();
  await expect(field).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByRole("alert")).toHaveText("The title cannot be empty.");
  await noAxeViolations(page);
  await field.fill("Fixed title");
  await expect(page.getByRole("alert")).toHaveText("");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Edit title: Fixed title" })).toBeFocused();

  await story(page, "components-molecules-inlineedit--vazio");
  const empty = page.getByRole("button", { name: "Add due date note" });
  await expect(empty).toHaveText("Add due date note");
  await empty.click();
  await page.getByRole("textbox", { name: "Due date note" }).fill("Before the review");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Edit due date note: Before the review" })).toBeFocused();
  await noAxeViolations(page);

  await story(page, "components-molecules-inlineedit--desligado");
  await expect(page.getByRole("button", { name: /^Edit title:/ })).toBeDisabled();
});

// interação: InlineEdit
test("InlineEdit: onConfirm com Promise mostra Salvando…, a falha mantém o campo com o erro e o sucesso fecha", async ({ page }) => {
  await story(page, "components-molecules-inlineedit--salvando");
  const field = page.getByRole("textbox", { name: "Title" });
  // Sucesso: "Salvando…" com o campo só leitura, depois fecha, devolve o foco e anuncia "Salvo".
  await page.getByRole("button", { name: "Edit title: Weekly sync notes" }).click();
  await field.fill("Weekly sync");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toHaveText("Saving…");
  await expect(field).toHaveAttribute("aria-busy", "true");
  await expect(field).toHaveAttribute("readonly", "");
  await expect(page.getByRole("button", { name: "Edit title: Weekly sync" })).toBeFocused();
  await expect(page.getByRole("status")).toHaveText("Saved");
  await expect(page.getByText("Saved value: Weekly sync", { exact: true })).toBeVisible();
  // Falha: o campo continua aberto, com o texto digitado e o erro anunciado.
  // O Checkbox do refy esconde o input nativo atrás da caixa desenhada: o clique vai no rótulo, como o de uma pessoa.
  await page.getByText("Make the next save fail", { exact: true }).click();
  await expect(page.getByRole("checkbox", { name: "Make the next save fail" })).toBeChecked();
  await page.getByRole("button", { name: "Edit title: Weekly sync" }).click();
  await field.fill("Weekly sync, part two");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("alert")).toHaveText("The server did not answer. Try again.");
  await expect(field).toBeFocused();
  await expect(field).toHaveValue("Weekly sync, part two");
  await expect(field).not.toHaveAttribute("aria-busy", "true");
  await expect(page.getByText("Saved value: Weekly sync", { exact: true })).toBeVisible();
  await noAxeViolations(page);
});

for (const mode of ["light", "dark"]) {
  // interação: SortableList
  test(`SortableList: alça é botão, Espaço pega, setas movem com anúncio, Espaço solta e axe (${mode})`, async ({ page }) => {
    await story(page, "components-molecules-sortablelist--padrao", mode);
    await expect(page.getByRole("list", { name: "Tasks" })).toBeVisible();
    await noAxeViolations(page);
    const handle = page.getByRole("button", { name: "Reorder Write the brief" });
    await expect(handle).toHaveAttribute("aria-describedby", /.+/);
    await page.keyboard.press("Tab");
    await expect(handle).toBeFocused();
    expect(await handle.evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe("none");
    const box = (await handle.boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(24);
    expect(box.height).toBeGreaterThanOrEqual(24);
    await page.keyboard.press("Space");
    await expect(handle).toHaveAttribute("aria-pressed", "true");
    await expect(live(page)).toHaveText("Write the brief picked up, position 1 of 8.");
    await page.keyboard.press("ArrowDown");
    await expect(live(page)).toHaveText("Write the brief moved to position 2 of 8.");
    await page.keyboard.press("ArrowDown");
    await expect(live(page)).toHaveText("Write the brief moved to position 3 of 8.");
    await expect(handle).toBeFocused();
    await noAxeViolations(page);
    await page.keyboard.press("Space");
    await expect(live(page)).toHaveText("Write the brief dropped at position 3 of 8.");
    await expect(handle).toHaveAttribute("aria-pressed", "false");
    expect((await orderOf(page)).slice(0, 4)).toEqual(["Interview five users", "Sketch the first screens", "Write the brief", "Review with the team"]);
    // Enter também pega; End leva ao fim; Esc devolve à posição de antes.
    await page.keyboard.press("Enter");
    await page.keyboard.press("End");
    await expect(live(page)).toHaveText("Write the brief moved to position 8 of 8.");
    expect((await orderOf(page)).at(-1)).toBe("Write the brief");
    await page.keyboard.press("Escape");
    await expect(live(page)).toHaveText("Reorder cancelled. Write the brief is back at position 3 of 8.");
    expect((await orderOf(page))[2]).toBe("Write the brief");
    await expect(handle).toBeFocused();
  });
}

// interação: SortableList
test("SortableList: arrastar com o ponteiro mostra o marcador, muda a ordem e chama onReorder; Esc no meio cancela", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await story(page, "components-molecules-sortablelist--playlist");
  await expect.poll(() => orderOf(page)).toEqual(["Morning light", "Slow river", "City at night", "Long way home", "Paper boats"]);
  const from = (await page.getByRole("button", { name: "Reorder Morning light" }).boundingBox())!;
  const target = (await page.locator("[data-sortable-item='t3']").boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(from.x + from.width / 2, target.y + target.height * 0.75, { steps: 10 });
  await expect(page.locator("[data-drop]")).toHaveCount(1);
  await expect(page.locator("[data-sortable-item='t4']")).toHaveAttribute("data-drop", "before");
  await page.mouse.up();
  await expect.poll(() => orderOf(page)).toEqual(["Slow river", "City at night", "Morning light", "Long way home", "Paper boats"]);
  await expect(page.getByText("Moved from 1 to 3.")).toBeVisible();
  await expect(live(page)).toHaveText("Morning light moved to position 3 of 5.");
  await expect(page.locator("[data-drop]")).toHaveCount(0);
  expect(await page.evaluate(() => String(window.getSelection()))).toBe("");

  // Esc durante o arraste: nada muda.
  const again = (await page.getByRole("button", { name: "Reorder Paper boats" }).boundingBox())!;
  const top = (await page.locator("[data-sortable-item='t2']").boundingBox())!;
  await page.mouse.move(again.x + again.width / 2, again.y + again.height / 2);
  await page.mouse.down();
  await page.mouse.move(again.x + again.width / 2, top.y + 2, { steps: 10 });
  await expect(page.locator("[data-drop]")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await page.mouse.up();
  await expect(live(page)).toHaveText("Reorder cancelled. Paper boats is back at position 5 of 5.");
  expect(await orderOf(page)).toEqual(["Slow river", "City at night", "Morning light", "Long way home", "Paper boats"]);
});

// interação: SortableList
test("SortableList: rola sozinho perto da borda, item fixo não sai do lugar, horizontal usa ← → e desligado não pega", async ({ page }) => {
  await story(page, "components-molecules-sortablelist--lista-longa");
  const scroller = page.locator("#storybook-root ul").locator("..");
  const handle = page.getByRole("button", { name: "Reorder Backlog item 1", exact: true });
  const box = (await handle.boundingBox())!;
  const frame = (await scroller.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2, frame.y + frame.height - 8, { steps: 10 });
  await expect.poll(() => scroller.evaluate((el) => el.scrollTop)).toBeGreaterThan(40);
  await page.mouse.up();
  await expect.poll(async () => (await orderOf(page)).indexOf("Backlog item 1")).toBeGreaterThan(4);

  await story(page, "components-molecules-sortablelist--itens-fixos");
  const pinned = page.getByRole("button", { name: "Reorder Home" });
  await expect(pinned).toHaveAttribute("aria-disabled", "true");
  await pinned.focus();
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowDown");
  expect((await orderOf(page))[0]).toBe("Home");
  await noAxeViolations(page);

  await story(page, "components-molecules-sortablelist--horizontal");
  await page.getByRole("button", { name: "Reorder To do" }).focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  expect(await orderOf(page)).toEqual(["In progress", "To do", "In review", "Done"]);
  await noAxeViolations(page);

  await story(page, "components-molecules-sortablelist--desligado");
  await page.getByRole("button", { name: "Reorder Write the brief" }).focus();
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowDown");
  expect((await orderOf(page))[0]).toBe("Write the brief");
});
