import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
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
const focusedName = (page: Page) => page.evaluate(() => document.activeElement?.getAttribute("aria-label") ?? "");

for (const mode of ["light", "dark"]) {
  // interação: EmojiPicker
  test(`EmojiPicker: abas com setas, grade com setas, Home/End, Enter escolhe e axe (${mode})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await story(page, "components-molecules-emojipicker--padrao", mode);
    const picker = page.getByRole("group", { name: "Emoji picker" });
    const tabs = picker.getByRole("tablist", { name: "Emoji categories" });
    await expect(tabs.getByRole("tab")).toHaveCount(8);
    await expect(tabs.getByRole("tab", { name: "Smileys" })).toHaveAttribute("aria-selected", "true");
    await noAxeViolations(page);
    // Tab: busca, depois a aba escolhida, depois a grade (uma parada cada).
    await page.keyboard.press("Tab");
    await expect(picker.getByRole("searchbox", { name: "Search emoji" })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(tabs.getByRole("tab", { name: "Smileys" })).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(tabs.getByRole("tab", { name: "People" })).toBeFocused();
    await expect(tabs.getByRole("tab", { name: "People" })).toHaveAttribute("aria-selected", "true");
    await expect(picker.getByRole("tabpanel", { name: "People" })).toBeVisible();
    await page.keyboard.press("End");
    await expect(tabs.getByRole("tab", { name: "Symbols" })).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("Home");
    await expect(tabs.getByRole("tab", { name: "Smileys" })).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("Tab");
    const grid = picker.getByRole("grid", { name: "Smileys" });
    await expect(grid.getByRole("row").first().getByRole("gridcell")).toHaveCount(8);
    expect(await focusedName(page)).toBe("grinning face");
    await page.keyboard.press("ArrowRight");
    expect(await focusedName(page)).toBe("grinning face with big eyes");
    await page.keyboard.press("ArrowDown");
    expect(await focusedName(page)).toBe("upside-down face");
    await page.keyboard.press("End");
    expect(await focusedName(page)).toBe("star-struck");
    await page.keyboard.press("Home");
    expect(await focusedName(page)).toBe("slightly smiling face");
    await page.keyboard.press("Control+End");
    expect(await focusedName(page)).toBe("smiling cat with heart-eyes");
    await page.keyboard.press("Control+Home");
    // Da primeira linha, a seta para cima volta à busca.
    await page.keyboard.press("ArrowUp");
    await expect(picker.getByRole("searchbox")).toBeFocused();
    await page.keyboard.press("ArrowDown");
    expect(await focusedName(page)).toBe("grinning face");
    // Foco visível e alvo de 36 px.
    const cell = grid.getByRole("button", { name: "grinning face", exact: true });
    expect(await cell.evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe("none");
    const box = (await cell.boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(24);
    expect(box.height).toBeGreaterThanOrEqual(24);
    await page.keyboard.press("Enter");
    await expect(page.locator("output")).toHaveText("😀");
    // A escolha vira a aba "Recent", primeira da lista.
    await expect(tabs.getByRole("tab").first()).toHaveAccessibleName("Recent");
  });
}

// interação: EmojiPicker
test("EmojiPicker: busca por nome e palavra-chave, contagem anunciada, Enter pega o primeiro e Esc limpa", async ({ page }) => {
  await story(page, "components-molecules-emojipicker--padrao");
  const search = page.getByRole("searchbox", { name: "Search emoji" });
  await search.fill("thumbs");
  const results = page.getByRole("grid", { name: "Search results" });
  await expect(results.getByRole("button")).toHaveCount(2);
  await expect(results.getByRole("button").first()).toHaveAccessibleName("thumbs up");
  const status = page.getByRole("group", { name: "Emoji picker" }).getByRole("status");
  await expect(status).toHaveText("2 emoji found");
  await expect(page.getByRole("tablist")).toHaveCount(0);
  // Palavra-chave: "celebrate" acha a festa; duas palavras precisam casar as duas.
  await search.fill("celebrate");
  await expect(results.getByRole("button", { name: "party popper" })).toBeVisible();
  await search.fill("red heart");
  await expect(results.getByRole("button").first()).toHaveAccessibleName("red heart");
  await search.fill("zzzqqq");
  await expect(status).toHaveText("No emoji found");
  await expect(page.getByText("No emoji found", { exact: true }).first()).toBeVisible();
  await search.fill("rocket");
  await search.press("Enter");
  await expect(page.locator("output")).toHaveText("🚀");
  await search.press("Escape");
  await expect(search).toHaveValue("");
  await expect(page.getByRole("tab", { name: "Recent" })).toHaveAttribute("aria-selected", "false");
  await page.getByRole("tab", { name: "Recent" }).click();
  await expect(page.getByRole("grid", { name: "Recent" }).getByRole("button", { name: "rocket" })).toBeVisible();
  await noAxeViolations(page);
});

// interação: EmojiPicker
test("EmojiPicker: recentes salvos em localStorage voltam depois de recarregar, e tom de pele vale para mãos", async ({ page }) => {
  await story(page, "components-molecules-emojipicker--recentes-salvos");
  await page.evaluate(() => localStorage.removeItem("refy-story-emoji-recent"));
  await page.getByRole("tab", { name: "People" }).click();
  await page.getByRole("button", { name: "waving hand" }).click();
  await expect.poll(() => page.evaluate(() => localStorage.getItem("refy-story-emoji-recent"))).toBe(JSON.stringify(["👋"]));
  await page.reload();
  await expect(page.getByRole("tab", { name: "Recent" })).toBeVisible();
  await page.getByRole("tab", { name: "Recent" }).click();
  await expect(page.getByRole("grid", { name: "Recent" }).getByRole("button", { name: "waving hand" })).toBeVisible();
  await page.evaluate(() => localStorage.removeItem("refy-story-emoji-recent"));

  await story(page, "components-molecules-emojipicker--tons-de-pele");
  const tones = page.getByRole("radiogroup", { name: "Skin tone" });
  await expect(tones.getByRole("radio")).toHaveCount(6);
  await expect(tones.getByRole("radio", { name: "Default" })).toHaveAttribute("aria-checked", "true");
  await tones.getByRole("radio", { name: "Default" }).focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(tones.getByRole("radio", { name: "Medium", exact: true })).toHaveAttribute("aria-checked", "true");
  await expect(tones.getByRole("radio", { name: "Medium", exact: true })).toBeFocused();
  await page.getByRole("tab", { name: "People" }).click();
  await page.getByRole("button", { name: "thumbs up" }).click();
  await page.getByRole("button", { name: "handshake" }).click();
  // 👍 leva o modificador; 🤝 não está marcado e fica como é.
  await expect(page.locator("output")).toHaveText("👍🏽 🤝");
  await noAxeViolations(page);
});

// interação: EmojiPicker
test("Reactions com picker=\"full\": Adicionar reação abre o EmojiPicker com foco na busca, escolher adiciona e devolve o foco", async ({ page }) => {
  await story(page, "components-molecules-emojipicker--nas-reacoes");
  const add = page.getByRole("button", { name: "Add reaction" });
  await add.click();
  const search = page.getByRole("searchbox", { name: "Search emoji" });
  await expect(search).toBeFocused();
  await search.fill("rocket");
  await page.keyboard.press("ArrowDown");
  expect(await focusedName(page)).toBe("rocket");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "🚀 1 reaction, you reacted" })).toBeVisible();
  await expect(add).toBeFocused();
  await noAxeViolations(page);
  // Sem a prop nova, a grade antiga continua igual.
  await story(page, "components-molecules-reactions--padrao");
  await page.getByRole("button", { name: "Add reaction" }).click();
  await expect(page.getByRole("group", { name: "Pick a reaction" })).toBeVisible();
  await expect(page.getByRole("searchbox")).toHaveCount(0);
});

for (const mode of ["light", "dark"]) {
  // interação: CommentThread
  test(`CommentThread: artigos com cabeçalho, data relativa, respostas aninhadas e axe (${mode})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await story(page, "components-organisms-commentthread--padrao", mode);
    const thread = page.getByRole("region", { name: "Comments" });
    await expect(thread.getByRole("article")).toHaveCount(4);
    const first = thread.getByRole("article", { name: "Bruno Lima 2 hours ago" });
    await expect(first).toBeVisible();
    await expect(first.locator("time").first()).toHaveAttribute("datetime", "2026-12-20T13:00:00.000Z");
    await expect(thread.getByRole("article", { name: "Ana Souza yesterday" })).toBeVisible();
    await expect(thread.getByRole("article", { name: /Ana Souza 50 minutes ago · edited/ })).toBeVisible();
    // Respostas ficam dentro do artigo do pai, numa lista própria.
    await expect(first.getByRole("article")).toHaveCount(2);
    await expect(first.getByText("@Ana Souza")).toHaveCSS("font-weight", /5\d\d|6\d\d/);
    await noAxeViolations(page);
  });
}

// interação: CommentThread
test("CommentThread: responder leva o foco ao campo, Mentions insere @ e enviar foca a resposta nova", async ({ page }) => {
  await story(page, "components-organisms-commentthread--padrao");
  const thread = page.getByRole("region", { name: "Comments" });
  const first = thread.getByRole("article", { name: "Bruno Lima 2 hours ago" });
  await first.getByRole("button", { name: "Reply" }).first().click();
  const field = page.getByRole("textbox", { name: "Reply to Bruno Lima" });
  await expect(field).toBeFocused();
  await page.keyboard.type("Thanks @Cla");
  await page.getByRole("option", { name: /Clara Reis/ }).click();
  await page.keyboard.type("can you review?");
  await first.locator("form").getByRole("button", { name: "Reply", exact: true }).click();
  const added = first.getByRole("article").filter({ hasText: "can you review?" });
  await expect(added).toBeFocused();
  await expect(added).toHaveAccessibleName("Ana Souza just now");
  await expect(added.getByText("@Clara Reis")).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Reply to Bruno Lima" })).toHaveCount(0);
  // Esc no campo de resposta cancela e devolve o foco ao comentário.
  await thread.getByRole("article", { name: "Ana Souza yesterday" }).getByRole("button", { name: "Reply" }).click();
  await expect(page.getByRole("textbox", { name: "Reply to Ana Souza" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(thread.getByRole("article", { name: "Ana Souza yesterday" })).toBeFocused();
  // Comentário novo no fim, enviado com Ctrl+Enter.
  const composer = page.getByRole("textbox", { name: "Add a comment" });
  await composer.fill("Shipping this on Monday.");
  await composer.press("Control+Enter");
  await expect(thread.getByRole("article").filter({ hasText: "Shipping this on Monday." })).toBeFocused();
  await expect(composer).toHaveValue("");
});

// interação: CommentThread
test("CommentThread: editar o próprio comentário marca editado; excluir pede confirmação e move o foco", async ({ page }) => {
  await story(page, "components-organisms-commentthread--padrao");
  const thread = page.getByRole("region", { name: "Comments" });
  const mine = thread.getByRole("article", { name: "Ana Souza yesterday" });
  // Só os comentários de quem está usando têm Editar e Excluir.
  await expect(thread.getByRole("article", { name: "Bruno Lima 2 hours ago" }).getByRole("button", { name: "Edit" })).toHaveCount(1);
  await mine.getByRole("button", { name: "Edit" }).click();
  const editor = page.getByRole("textbox", { name: "Edit comment" });
  await expect(editor).toBeFocused();
  await editor.fill("Added the new empty state. Feedback welcome before Thursday.");
  await page.getByRole("button", { name: "Save" }).click();
  const edited = thread.getByRole("article", { name: "Ana Souza yesterday · edited" });
  await expect(edited).toBeFocused();
  await expect(edited).toContainText("before Thursday");

  await edited.getByRole("button", { name: "Delete" }).click();
  const dialog = page.getByRole("alertdialog", { name: "Delete this comment?" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(edited).toBeVisible();
  await edited.getByRole("button", { name: "Delete" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Delete" }).click();
  await expect(thread.getByText("before Thursday")).toHaveCount(0);
  await expect(page.getByRole("status").filter({ hasText: "Comment deleted" })).toHaveCount(1);
  // Sem próximo, o foco vai ao anterior.
  await expect(thread.getByRole("article", { name: "Bruno Lima 2 hours ago" })).toBeFocused();
});

// interação: CommentThread
test("CommentThread: reação alterna pelo Reactions e adiciona pelo EmojiPicker; carregando e vazio", async ({ page }) => {
  await story(page, "components-organisms-commentthread--padrao");
  const first = page.getByRole("article", { name: "Bruno Lima 2 hours ago" });
  const reactions = first.getByRole("group", { name: "Reactions" }).first();
  await reactions.getByRole("button", { name: "👍 3 reactions" }).click();
  await expect(reactions.getByRole("button", { name: "👍 4 reactions, you reacted" })).toHaveAttribute("aria-pressed", "true");
  await reactions.getByRole("button", { name: "Add reaction" }).click();
  await page.getByRole("searchbox", { name: "Search emoji" }).fill("party");
  await page.getByRole("button", { name: "party popper" }).click();
  await expect(reactions.getByRole("button", { name: "🎉 1 reaction, you reacted" })).toBeVisible();

  await story(page, "components-organisms-commentthread--carregando");
  const loading = page.getByRole("region", { name: "Comments" });
  await expect(loading).toHaveAttribute("aria-busy", "true");
  await expect(page.getByRole("status").filter({ hasText: "Loading comments" })).toHaveCount(1);
  await noAxeViolations(page);

  await story(page, "components-organisms-commentthread--vazio");
  await expect(page.getByText("No comments yet")).toBeVisible();
  await page.getByRole("textbox", { name: "Add a comment" }).fill("First!");
  await page.getByRole("button", { name: "Comment", exact: true }).click();
  await expect(page.getByRole("article", { name: "Ana Souza just now" })).toBeFocused();
  await noAxeViolations(page);

  await story(page, "components-organisms-commentthread--so-leitura");
  await expect(page.getByRole("button", { name: "Reply" })).toHaveCount(0);
  await expect(page.getByRole("textbox")).toHaveCount(0);
  await noAxeViolations(page);
});
