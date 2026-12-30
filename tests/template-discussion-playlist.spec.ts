import { test, expect, type Frame, type FrameLocator, type Page } from "@playwright/test";
import { axeSource } from "./support/axe";
import { showPreview } from "./support/preview";
test.use({ screenshot: "off", trace: "off" });
const story = (mode: "light" | "dark") => `/iframe.html?id=fundamentos-playground--blocks&viewMode=story&globals=theme:refy;mode:${mode}`;

type Id = "discussion-01" | "playlist-01";

// Abre o template na vitrine. Os textos do template ficam em inglês no Storybook; as mensagens dos
// componentes e as datas relativas seguem o idioma do navegador (pt-BR nos testes). O relógio da
// discussão é fixo no próprio template (18/12/2026 15:00 UTC).
async function openTemplate(page: Page, id: Id, mode: "light" | "dark" = "light") {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(story(mode));
  const root = page.getByTestId("playground");
  await root.getByRole("navigation", { name: "Escolher template" }).locator(`[data-block-target="${id}"]`).click();
  const block = root.getByRole("region", { name: `Template: ${id}`, exact: true });
  const frame = block.locator("iframe").contentFrame();
  await expect(frame.locator("[data-refy-scope]")).toBeVisible({ timeout: 15000 });
  // Prévia inteira na tela: ver tests/support/preview.ts.
  await showPreview(block);
  return { block, frame };
}

async function toPhone(page: Page, block: ReturnType<Page["locator"]>) {
  await page.getByRole("radiogroup", { name: "Largura da prévia", exact: true }).getByRole("radio", { name: "Celular", exact: true }).click();
  await expect.poll(() => block.locator("iframe").evaluate((el) => Math.round(el.getBoundingClientRect().width))).toBe(375);
}

async function innerFrame(block: ReturnType<Page["locator"]>) {
  const handle = await block.locator("iframe").elementHandle();
  return (await handle!.contentFrame())!;
}

async function axeViolations(frame: Frame) {
  await frame.addScriptTag({ content: axeSource });
  return frame.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (context: Element, options: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    const result = await axe.run(document.body, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] } });
    return result.violations.map((v) => ({ id: v.id, targets: v.nodes.map((n) => n.target) }));
  });
}

/** Rolagem lateral da página e textos cortados com reticências (fora os de leitor de tela, de 1 px). */
async function phoneProblems(frame: FrameLocator) {
  // Dois quadros antes de ler: a largura nova do iframe só troca o AppShell para o celular no
  // ResizeObserver, na etapa de renderização seguinte. Lido antes dela, o layout ainda é o do computador,
  // um estado que nunca vai para a tela (bank-01 dava 62 px de rolagem lateral no CI). Com um quadro só,
  // o rAF roda antes do layout e do observador, e a leitura ainda pode cair antes da troca.
  return frame.locator("html").evaluate(async (html) => {
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    const cut = [...html.querySelectorAll<HTMLElement>("body *")]
      .filter((el) => {
        const style = getComputedStyle(el);
        if (style.textOverflow !== "ellipsis" || el.clientWidth <= 1 || !el.textContent?.trim()) return false;
        return el.scrollWidth > el.clientWidth;
      })
      .map((el) => el.textContent!.trim().slice(0, 40));
    return { overflow: html.scrollWidth - html.clientWidth, cut };
  });
}

const trackOrder = (frame: FrameLocator) => frame.locator("[data-sortable-item]").evaluateAll((items) => items.map((item) => item.querySelector("strong")?.textContent ?? ""));

// ---------------------------------------------------------------- discussion-01

// interação: InlineEdit
test("discussion-01: título pelo InlineEdit, estado aberto e fechado, metadados e data relativa em pt-BR", async ({ page }) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const { frame } = await openTemplate(page, "discussion-01");
  await expect(frame.getByRole("heading", { level: 1, name: "Export to CSV times out on large workspaces" })).toBeAttached();
  await expect(frame.getByText("Bruno Lima opened this discussion há 3 dias")).toBeVisible();
  await expect(frame.getByText("5 comments")).toBeVisible();
  await expect(frame.getByRole("list", { name: "Labels" }).getByRole("listitem")).toHaveCount(3);

  const read = frame.getByRole("button", { name: "Editar title: Export to CSV times out on large workspaces", exact: true });
  await read.click();
  const field = frame.getByRole("textbox", { name: "Title" });
  await expect(field).toBeFocused();
  // Vazio é recusado e o campo continua aberto com o erro.
  await field.fill("");
  await field.press("Enter");
  await expect(frame.getByRole("alert").filter({ hasText: "Give the discussion a title." })).toBeAttached();
  await expect(field).toHaveAttribute("aria-invalid", "true");
  await expect(field).toBeFocused();
  await field.fill("CSV export times out above one million rows");
  await field.press("Enter");
  const updated = frame.getByRole("button", { name: "Editar title: CSV export times out above one million rows", exact: true });
  await expect(updated).toBeFocused();
  await expect(frame.getByRole("heading", { level: 1, name: "CSV export times out above one million rows" })).toBeAttached();
  // Esc cancela sem mudar.
  await updated.press("Enter");
  await frame.getByRole("textbox", { name: "Title" }).fill("Discarded");
  await page.keyboard.press("Escape");
  await expect(updated).toBeFocused();

  await expect(frame.getByText("Open", { exact: true })).toBeVisible();
  await frame.getByRole("button", { name: "Close discussion" }).click();
  await expect(frame.getByText("Closed", { exact: true })).toBeVisible();
  await frame.getByRole("button", { name: "Reopen discussion" }).click();
  await expect(frame.getByText("Open", { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

// interação: CommentThread, Mentions
test("discussion-01: comentar com @menção acrescenta o comentário, a pessoa e a contagem", async ({ page }) => {
  test.setTimeout(90000);
  const { frame } = await openTemplate(page, "discussion-01");
  const thread = frame.getByRole("region", { name: "Comentários" });
  await expect(thread.getByRole("article")).toHaveCount(5);
  await expect(frame.getByText("4 people")).toBeVisible();
  // Deixa de acompanhar: comentar volta a acompanhar.
  await frame.getByRole("button", { name: "Unsubscribe" }).click();
  await expect(frame.getByText("You only hear about this when someone mentions you.")).toBeVisible();

  const composer = frame.getByRole("textbox", { name: "Adicionar comentário" });
  await composer.click();
  await page.keyboard.type("Looping in @Eli");
  await frame.getByRole("option", { name: /Elisa Prado/ }).click();
  await page.keyboard.type("for the support macro.");
  await expect(composer).toHaveValue("Looping in @Elisa Prado for the support macro.");
  await frame.getByRole("button", { name: "Comentar", exact: true }).click();

  const added = thread.getByRole("article").filter({ hasText: "for the support macro." });
  await expect(added).toBeFocused();
  await expect(added).toHaveAccessibleName("Clara Reis agora mesmo");
  await expect(added.getByText("@Elisa Prado")).toBeVisible();
  await expect(composer).toHaveValue("");
  await expect(frame.getByText("6 comments")).toBeVisible();
  await expect(frame.getByText("You get an email for new comments here.")).toBeVisible();
  // Clara já participava; a contagem de pessoas não muda.
  await expect(frame.getByText("4 people")).toBeVisible();
});

// interação: CommentThread
test("discussion-01: responder, editar e excluir o próprio comentário", async ({ page }) => {
  test.setTimeout(90000);
  const { frame } = await openTemplate(page, "discussion-01");
  const thread = frame.getByRole("region", { name: "Comentários" });
  const ana = thread.getByRole("article").filter({ hasText: "I can reproduce it" });
  await ana.getByRole("button", { name: "Responder" }).first().click();
  const reply = frame.getByRole("textbox", { name: "Responder a Ana Souza" });
  await expect(reply).toBeFocused();
  await reply.fill("Thanks, that matches what support sees.");
  await reply.press("Control+Enter");
  const answer = ana.getByRole("article").filter({ hasText: "that matches what support sees" });
  await expect(answer).toBeFocused();
  await expect(answer).toHaveAccessibleName("Clara Reis agora mesmo");
  await expect(frame.getByText("6 comments")).toBeVisible();

  // Só os comentários da Clara têm Editar e Excluir.
  await expect(thread.getByRole("article").filter({ hasText: "draft the streaming endpoint" }).last().getByRole("button", { name: "Editar" })).toHaveCount(0);
  const mine = thread.getByRole("article").filter({ hasText: "Can we keep a progress bar" });
  await mine.getByRole("button", { name: "Editar" }).click();
  const editor = frame.getByRole("textbox", { name: "Editar comentário" });
  await expect(editor).toBeFocused();
  await editor.fill("Can we keep a progress bar while the file downloads?");
  await frame.getByRole("button", { name: "Salvar" }).click();
  const edited = thread.getByRole("article").filter({ hasText: "while the file downloads?" });
  await expect(edited).toBeFocused();
  await expect(edited).toHaveAccessibleName(/editado$/);

  await answer.getByRole("button", { name: "Excluir" }).click();
  await frame.getByRole("alertdialog").getByRole("button", { name: "Excluir" }).click();
  await expect(thread.getByText("that matches what support sees")).toHaveCount(0);
  await expect(frame.getByText("5 comments")).toBeVisible();
});

// interação: Reactions, EmojiPicker
test("discussion-01: reagir pelo EmojiPicker no comentário e no corpo da discussão", async ({ page }) => {
  test.setTimeout(90000);
  const { frame } = await openTemplate(page, "discussion-01");
  const comment = frame.getByRole("article").filter({ hasText: "Can we keep a progress bar" });
  const reactions = comment.getByRole("group", { name: "Reações" });
  await reactions.getByRole("button", { name: "👍 3 reações" }).click();
  await expect(reactions.getByRole("button", { name: "👍 4 reações, você reagiu" })).toHaveAttribute("aria-pressed", "true");
  await reactions.getByRole("button", { name: "Adicionar reação" }).click();
  const search = frame.getByRole("searchbox", { name: "Buscar emoji" });
  await expect(search).toBeFocused();
  await search.fill("rocket");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(reactions.getByRole("button", { name: "🚀 1 reação, você reagiu" })).toBeVisible();
  await expect(reactions.getByRole("button", { name: "Adicionar reação" })).toBeFocused();

  // O corpo da discussão também reage, com o mesmo seletor completo.
  const post = frame.getByRole("article").filter({ hasText: "Exporting a workspace" }).first();
  const postReactions = post.getByRole("group", { name: "Reações" }).first();
  await postReactions.getByRole("button", { name: "Adicionar reação" }).click();
  await frame.getByRole("searchbox", { name: "Buscar emoji" }).fill("eyes");
  await frame.getByRole("button", { name: "eyes", exact: true }).click();
  await expect(postReactions.getByRole("button", { name: "👀 1 reação, você reagiu" })).toBeVisible();
});

test("discussion-01 cabe em 375 px: sem rolagem lateral, sem texto cortado e a coluna lateral desce", async ({ page }) => {
  test.setTimeout(90000);
  const { block, frame } = await openTemplate(page, "discussion-01");
  await toPhone(page, block);
  expect(await phoneProblems(frame)).toEqual({ overflow: 0, cut: [] });
  const main = await frame.getByRole("main").boundingBox();
  const aside = await frame.getByRole("complementary", { name: "Discussion details" }).boundingBox();
  expect(aside!.y).toBeGreaterThan(main!.y + main!.height - 1);
  // Campo de resposta aberto também cabe.
  await frame.getByRole("article").filter({ hasText: "I can reproduce it" }).getByRole("button", { name: "Responder" }).first().click();
  expect(await phoneProblems(frame)).toEqual({ overflow: 0, cut: [] });
});

for (const mode of ["light", "dark"] as const) {
  test(`discussion-01 sem violações do axe (${mode})`, async ({ page }) => {
    test.setTimeout(90000);
    const { block, frame } = await openTemplate(page, "discussion-01", mode);
    const inner = await innerFrame(block);
    expect(await axeViolations(inner), "página").toEqual([]);
    await frame.getByRole("button", { name: /^Editar title:/ }).click();
    await frame.getByRole("article").filter({ hasText: "Can we keep a progress bar" }).getByRole("button", { name: "Adicionar reação" }).click();
    await expect(frame.getByRole("searchbox", { name: "Buscar emoji" })).toBeVisible();
    expect(await axeViolations(inner), "título em edição e seletor de emoji aberto").toEqual([]);
  });
}

// ---------------------------------------------------------------- playlist-01

// interação: SortableList
test("playlist-01: reordenar pelo teclado muda a ordem de reprodução e a faixa atual continua destacada", async ({ page }) => {
  test.setTimeout(90000);
  const { frame } = await openTemplate(page, "playlist-01");
  await expect(frame.getByRole("list", { name: "Tracks" })).toBeVisible();
  expect(await trackOrder(frame)).toEqual(["Low tide", "Open window", "City lights", "Little by little", "Windy afternoon", "End of the workday"]);
  // Toca a 2ª faixa e pausa (o relógio não anda durante o teste).
  await frame.getByRole("button", { name: "Play Open window, by The Backyards" }).click();
  await frame.getByRole("region", { name: "Now playing" }).getByRole("button", { name: "Pause" }).click();

  const handle = frame.getByRole("button", { name: "Reordenar Open window" });
  await handle.focus();
  await page.keyboard.press("Space");
  await expect(handle).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await expect(handle).toBeFocused();
  await page.keyboard.press("Space");
  await expect(handle).toHaveAttribute("aria-pressed", "false");
  await expect(frame.getByText("Open window solto na posição 4 de 6.")).toBeAttached();
  expect(await trackOrder(frame)).toEqual(["Low tide", "City lights", "Little by little", "Open window", "Windy afternoon", "End of the workday"]);
  // Destaque e "Tocando agora" seguem a mesma faixa, agora na posição 4.
  const current = frame.locator("[data-current]");
  await expect(current).toHaveCount(1);
  await expect(current).toContainText("Open window");
  await expect(current.locator("[class*='trackNumber']")).toHaveText("4");
  await expect(frame.getByRole("region", { name: "Now playing" })).toContainText("Open window");
  // Próxima segue a ordem nova (shuffle desligado).
  await frame.getByRole("button", { name: "Next track" }).click();
  await expect(frame.getByRole("region", { name: "Now playing" })).toContainText("Windy afternoon");
  // Esc devolve à posição de antes.
  const tide = frame.getByRole("button", { name: "Reordenar Low tide" });
  await tide.focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("End");
  await page.keyboard.press("Escape");
  expect((await trackOrder(frame))[0]).toBe("Low tide");
});

// interação: SortableList
test("playlist-01: arrastar uma faixa pela alça muda a ordem e mantém curtir e tocar", async ({ page }) => {
  test.setTimeout(90000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const { frame } = await openTemplate(page, "playlist-01");
  const handle = frame.getByRole("button", { name: "Reordenar Low tide" });
  // A faixa no meio da prévia: perto da borda, a rolagem automática do arrasto seguia rolando depois
  // que o marcador chegou ao destino, e o soltar caía em outro lugar (CI Linux).
  await handle.evaluate((el) => el.scrollIntoView({ block: "center" }));
  const from = (await handle.boundingBox())!;
  const target = (await frame.locator("[data-sortable-item='t3']").boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(from.x + from.width / 2, target.y + target.height * 0.75, { steps: 12 });
  await expect(frame.locator("[data-drop]")).toHaveCount(1);
  // Solta só quando o marcador chegou ao destino: com a máquina ocupada, os últimos movimentos
  // do ponteiro chegavam depois, e soltar com o marcador ainda no lugar de origem não mudava nada.
  await expect(frame.locator("[data-drop='before']")).toContainText("Little by little");
  await page.mouse.up();
  await expect.poll(() => trackOrder(frame)).toEqual(["Open window", "City lights", "Low tide", "Little by little", "Windy afternoon", "End of the workday"]);
  await expect(frame.locator("[data-drop]")).toHaveCount(0);
  // A faixa atual (Low tide) continua destacada, agora na 3ª linha.
  await expect(frame.locator("[data-sortable-item]").nth(2).locator("[data-current]")).toHaveCount(1);
  await frame.getByRole("button", { name: "Like Low tide" }).click();
  await expect(frame.getByRole("button", { name: "Unlike Low tide" })).toHaveAttribute("aria-pressed", "true");
  await expect(frame.getByRole("region", { name: "Now playing" }).getByText("Liked")).toBeVisible();
  await frame.getByRole("button", { name: "Play City lights, by Noa" }).click();
  await expect(frame.getByRole("region", { name: "Now playing" })).toContainText("City lights");
  await expect(frame.locator("[data-sortable-item]").nth(1).locator("[data-current]")).toHaveCount(1);
});

test("playlist-01 cabe em 375 px: sem rolagem lateral e sem título cortado", async ({ page }) => {
  test.setTimeout(90000);
  const { block, frame } = await openTemplate(page, "playlist-01");
  await toPhone(page, block);
  expect(await phoneProblems(frame)).toEqual({ overflow: 0, cut: [] });
  const box = await frame.getByRole("button", { name: "Reordenar End of the workday" }).boundingBox();
  expect(box!.width).toBeGreaterThanOrEqual(24);
  expect(box!.height).toBeGreaterThanOrEqual(24);
});

for (const mode of ["light", "dark"] as const) {
  test(`playlist-01 sem violações do axe (${mode})`, async ({ page }) => {
    test.setTimeout(90000);
    const { block, frame } = await openTemplate(page, "playlist-01", mode);
    const inner = await innerFrame(block);
    expect(await axeViolations(inner), "lista").toEqual([]);
    await frame.getByRole("button", { name: "Reordenar City lights" }).focus();
    await page.keyboard.press("Space");
    await page.keyboard.press("ArrowUp");
    expect(await axeViolations(inner), "faixa pega").toEqual([]);
    await page.keyboard.press("Space");
  });
}
