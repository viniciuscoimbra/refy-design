import { readFileSync } from "node:fs";
import { test, expect, type Frame, type FrameLocator, type Page } from "@playwright/test";
import { showPreview } from "./support/preview";
test.use({ screenshot: "off", trace: "off" });
const story = (mode: "light" | "dark") => `/iframe.html?id=fundamentos-playground--blocks&viewMode=story&globals=theme:refy;mode:${mode}`;
const axeSource = readFileSync("node_modules/axe-core/axe.min.js", "utf8");

type Id = "week-01" | "spreadsheet-01" | "deploy-01";

// Abre o template na vitrine. Os textos do template ficam em inglês no Storybook; as mensagens dos
// componentes, datas, horas e reais seguem o idioma do navegador (pt-BR nos testes). Semana, relógio
// e horários são fixos nos templates.
async function openTemplate(page: Page, id: Id, mode: "light" | "dark" = "light") {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(story(mode));
  const root = page.getByTestId("playground");
  await root.getByRole("navigation", { name: "Escolher template" }).locator(`[data-block-target="${id}"]`).click();
  const block = root.getByRole("region", { name: `Template: ${id}`, exact: true });
  const frame = block.locator("iframe").contentFrame();
  // A prévia monta o iframe sob demanda; com vários workers no Storybook de desenvolvimento pode passar de 15 s.
  await expect(frame.locator("[data-refy-scope]")).toBeVisible({ timeout: 30000 });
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
  // Espera as entradas animadas acabarem: no meio do fade o contraste é menor.
  await frame.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => undefined))));
  await frame.addScriptTag({ content: axeSource });
  return frame.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (context: Element, options: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    const result = await axe.run(document.body, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] } });
    return result.violations.map((v) => ({ id: v.id, targets: v.nodes.map((n) => n.target) }));
  });
}

/** Rolagem lateral da página e textos visíveis cortados (reticências ou overflow escondido), fora os de leitor de tela. */
async function phoneProblems(frame: FrameLocator) {
  // Dois quadros antes de ler: a largura nova do iframe só troca o AppShell para o celular no
  // ResizeObserver, na etapa de renderização seguinte. Lido antes dela, o layout ainda é o do computador,
  // um estado que nunca vai para a tela (bank-01 dava 62 px de rolagem lateral no CI). Com um quadro só,
  // o rAF roda antes do layout e do observador, e a leitura ainda pode cair antes da troca.
  return frame.locator("html").evaluate(async (html) => {
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    const cut = [...html.querySelectorAll<HTMLElement>("body *")]
      .filter((el) => {
        const ownText = [...el.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent!.trim());
        if (!ownText || !el.checkVisibility() || el.clientWidth <= 1) return false;
        const style = getComputedStyle(el);
        const clips = style.textOverflow === "ellipsis" || /hidden|clip/.test(style.overflowX);
        return clips && el.scrollWidth > el.clientWidth + 1;
      })
      .map((el) => el.textContent!.trim().slice(0, 40));
    return { overflow: html.scrollWidth - html.clientWidth, cut };
  });
}

// ---------------------------------------------------------------- week-01

// interação: WeekCalendar
test("week-01: três dias no idioma da página, anteriores e próximos, Hoje, filtros e eventos sobrepostos em cascata", async ({ page }) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  // A prévia do Storybook tem 1042 px: abaixo de 1280 px a grade mostra três dias a partir de hoje.
  // A semana inteira, a 1440 px, fica nas fotos da crítica e no teste do componente.
  const { frame } = await openTemplate(page, "week-01");
  await expect(frame.getByRole("heading", { level: 1, name: "Janeiro de 2027" })).toBeVisible();
  const range = frame.getByText("13 de jan. – 15 de jan.", { exact: true });
  await expect(range).toBeVisible();
  const week = frame.getByRole("navigation", { name: "Week" });
  const today = week.getByRole("button", { name: "Today" });
  await expect(today).toBeDisabled();

  // Interview e Planning se sobrepõem na quarta: em cascata, o segundo recua e o título do primeiro fica à vista.
  const calendar = frame.getByRole("group", { name: "Week calendar" });
  const interview = await calendar.getByRole("button", { name: /^Interview\b/ }).boundingBox();
  const planning = await calendar.getByRole("button", { name: /^Planning\b/ }).boundingBox();
  expect(interview!.y + interview!.height).toBeGreaterThan(planning!.y);
  expect(planning!.x - interview!.x).toBeGreaterThanOrEqual(20);
  expect(planning!.y).toBeGreaterThan(interview!.y + 20);
  expect(planning!.width).toBeGreaterThan(100);
  // Sem rolagem de lado: os três dias cabem.
  expect(await calendar.evaluate((el) => [...el.querySelectorAll("*")].some((n) => n.scrollWidth > n.clientWidth + 1 && getComputedStyle(n).overflowX === "auto"))).toBe(false);

  // Próximos dias e de volta; Hoje leva o foco às datas.
  await week.getByRole("button", { name: "Next days" }).click();
  await expect(frame.getByText("16 de jan. – 18 de jan.", { exact: true })).toBeVisible();
  await expect(today).toBeEnabled();
  await week.getByRole("button", { name: "Previous days" }).click();
  await week.getByRole("button", { name: "Previous days" }).click();
  await expect(frame.getByText("10 de jan. – 12 de jan.", { exact: true })).toBeVisible();
  await today.click();
  await expect(range).toBeVisible();
  await expect(today).toBeDisabled();
  await expect(range).toBeFocused();

  // Desmarcar um calendário esconde os eventos dele.
  const filters = frame.getByRole("complementary", { name: "Calendars" });
  const personal = filters.getByRole("checkbox", { name: "Personal" });
  await expect(calendar.getByRole("button", { name: /^Dentist\b/ })).toHaveCount(1);
  // Pelo teclado: Espaço no checkbox em foco.
  await personal.focus();
  await page.keyboard.press(" ");
  await expect(personal).not.toBeChecked();
  await expect(calendar.getByRole("button", { name: /^Dentist\b/ })).toHaveCount(0);
  await filters.getByText("Personal", { exact: true }).click();
  await expect(personal).toBeChecked();
  await expect(calendar.getByRole("button", { name: /^Dentist\b/ })).toHaveCount(1);
  expect(errors).toEqual([]);
});

// interação: WeekCalendar
test("week-01: teclado move um evento, o travado não sai do lugar e clicar num horário vazio cria um evento", async ({ page }) => {
  test.setTimeout(90000);
  const { frame } = await openTemplate(page, "week-01");
  const calendar = frame.getByRole("group", { name: "Week calendar" });
  const dentist = calendar.getByRole("button", { name: /^Dentist\b/ });
  await expect(dentist).toHaveAccessibleName(/16:00 – 17:00/);
  await dentist.focus();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(dentist).toHaveAccessibleName(/16:15 – 17:15/);
  // A mudança fica na semana: ir e voltar não desfaz.
  await frame.getByRole("button", { name: "Next days" }).click();
  await frame.getByRole("button", { name: "Today" }).click();
  await expect(calendar.getByRole("button", { name: /^Dentist\b/ })).toHaveAccessibleName(/16:15 – 17:15/);

  const release = calendar.getByRole("button", { name: /^Release\b/ });
  await expect(release).toHaveAccessibleName(/travado/);
  await release.focus();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(release).toHaveAccessibleName(/15:00 – 17:00/);
  await expect(frame.getByRole("status").filter({ hasText: /^Release, / })).toBeVisible();

  // Quarta (hoje) às 8h está livre: clicar cria "New event" e a região de status diz qual.
  await calendar.getByRole("grid", { name: "Horários" }).getByRole("gridcell").first().click();
  await expect(calendar.getByRole("button", { name: /^New event\b/ })).toHaveCount(1);
  await expect(frame.getByRole("status").filter({ hasText: /^New event, quarta-feira/ })).toBeVisible();
});

test("week-01 cabe em 375 px: sem rolagem lateral nem texto cortado; os filtros dobram num botão", async ({ page }) => {
  test.setTimeout(90000);
  const { block, frame } = await openTemplate(page, "week-01");
  await toPhone(page, block);
  await expect(frame.getByRole("complementary", { name: "Calendars" })).toBeHidden();
  await expect(frame.getByText("Calendars · 3 of 3")).toBeVisible();
  await expect.poll(() => phoneProblems(frame)).toEqual({ overflow: 0, cut: [] });
  await expect(frame.getByRole("button", { name: "Next day" })).toBeVisible();
});

for (const mode of ["light", "dark"] as const) {
  test(`week-01 sem violações do axe (${mode})`, async ({ page }) => {
    test.setTimeout(90000);
    const { block } = await openTemplate(page, "week-01", mode);
    expect(await axeViolations(await innerFrame(block))).toEqual([]);
  });
}

// ---------------------------------------------------------------- spreadsheet-01

const money = (value: string) => new RegExp(`^R\\$\\s${value.replace(/\./g, "\\.")}$`);

// interação: DataGrid
test("spreadsheet-01: editar quantidade e pago muda os totais; o filtro não apaga as linhas escondidas", async ({ page }) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const { frame } = await openTemplate(page, "spreadsheet-01");
  const grid = frame.getByRole("grid", { name: "Office purchases" });
  const totals = frame.getByRole("definition");
  await expect(grid.getByRole("row")).toHaveCount(7);
  await expect(grid.getByRole("columnheader")).toHaveText(["Item", "Supplier", "Unit price", "Qty", "Status", "Arrives", "Paid"]);
  // Preço em reais pelo idioma da página, data no formato do idioma.
  const chair = grid.getByRole("row").filter({ hasText: "Office chair" });
  await expect(chair.getByRole("gridcell").nth(2)).toHaveText(money("899,00"));
  await expect(chair.getByRole("gridcell").nth(5)).toHaveText("8 de jan. de 2027");
  await expect(totals).toHaveText([money("31.243,00"), money("17.500,00"), "41", "3 of 6"]);

  // Quantidade: digitar na célula abre o editor; Enter grava e o total muda.
  await chair.getByRole("gridcell").nth(3).click();
  await page.keyboard.type("10");
  await page.keyboard.press("Enter");
  await expect(chair.getByRole("gridcell").nth(3)).toHaveText("10");
  await expect(totals.first()).toHaveText(money("34.839,00"));

  // Espaço marca "Paid" e sai do "To pay".
  const headset = grid.getByRole("row").filter({ hasText: "Headset" });
  await headset.getByRole("gridcell").nth(5).click();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press(" ");
  await expect(headset.getByRole("gridcell").nth(6)).toHaveText("Sim");
  await expect(totals).toHaveText([money("34.839,00"), money("12.460,00"), "45", "4 of 6"]);

  // Filtrar mostra só duas linhas; editar uma delas e limpar o filtro mantém as seis.
  const filter = frame.getByRole("searchbox", { name: "Filter rows" });
  await filter.fill("lume");
  await expect(grid.getByRole("row")).toHaveCount(3);
  const board = grid.getByRole("row").filter({ hasText: "Whiteboard" });
  await board.getByRole("gridcell").nth(3).click();
  await page.keyboard.type("3");
  await page.keyboard.press("Enter");
  await expect(board.getByRole("gridcell").nth(3)).toHaveText("3");
  await filter.fill("");
  await expect(grid.getByRole("row")).toHaveCount(7);
  await expect(totals).toHaveText([money("35.149,00"), money("12.770,00"), "46", "4 of 6"]);
  await filter.fill("nada");
  await expect(frame.getByText("No rows match the filter.")).toBeVisible();

  // Adicionar linha limpa o filtro e põe a linha no fim.
  await frame.getByRole("button", { name: "Add row" }).click();
  await expect(grid.getByRole("row")).toHaveCount(8);
  await expect(grid.getByRole("row").last()).toContainText("New item");
  await expect(frame.getByText("7 rows", { exact: true })).toBeVisible();
  await expect(frame.getByRole("status").filter({ hasText: "Row added at the end." })).toBeVisible();
  expect(errors).toEqual([]);
});

// interação: DataGrid
test("spreadsheet-01: a lista de status troca o valor pelo teclado e a validação recusa quantidade quebrada", async ({ page }) => {
  test.setTimeout(90000);
  const { frame } = await openTemplate(page, "spreadsheet-01");
  const grid = frame.getByRole("grid", { name: "Office purchases" });
  const whiteboard = grid.getByRole("row").filter({ hasText: "Whiteboard" });
  const status = whiteboard.getByRole("gridcell").nth(4);
  await expect(status).toHaveText("Draft");
  // Enter abre a lista com todas as opções; Esc fecha sem mudar.
  await status.click();
  await page.keyboard.press("Enter");
  const options = frame.getByRole("listbox", { name: "Opções de Status" });
  await expect(options.getByRole("option")).toHaveText(["Draft", "Ordered", "Shipped", "Received", "Late"]);
  await page.keyboard.press("Escape");
  await expect(options).toHaveCount(0);
  await expect(status).toHaveText("Draft");
  // Digitar na célula abre a lista filtrada; Enter escolhe.
  await page.keyboard.type("ord");
  await expect(options.getByRole("option")).toHaveText(["Ordered"]);
  await page.keyboard.press("Enter");
  await expect(status).toHaveText("Ordered");

  const qty = whiteboard.getByRole("gridcell").nth(3);
  await qty.click();
  await page.keyboard.type("2.5");
  await page.keyboard.press("Enter");
  await expect(frame.locator("p").filter({ hasText: "Qty: Use a whole number." })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(qty).toHaveText("2");
});

test("spreadsheet-01 cabe em 375 px: sem rolagem lateral nem texto cortado; o grid rola dentro da moldura", async ({ page }) => {
  test.setTimeout(90000);
  const { block, frame } = await openTemplate(page, "spreadsheet-01");
  await toPhone(page, block);
  await expect.poll(() => phoneProblems(frame)).toEqual({ overflow: 0, cut: [] });
  await expect(frame.getByRole("button", { name: "Add row" })).toBeVisible();
});

for (const mode of ["light", "dark"] as const) {
  test(`spreadsheet-01 sem violações do axe (${mode})`, async ({ page }) => {
    test.setTimeout(90000);
    const { block, frame } = await openTemplate(page, "spreadsheet-01", mode);
    const inner = await innerFrame(block);
    expect(await axeViolations(inner), "planilha").toEqual([]);
    await frame.getByRole("grid", { name: "Office purchases" }).getByRole("row").filter({ hasText: "Desk lamp" }).getByRole("gridcell").first().click();
    await page.keyboard.press("Enter");
    await expect(frame.getByRole("textbox", { name: "Item, linha 4" })).toBeFocused();
    expect(await axeViolations(inner), "editando").toEqual([]);
  });
}

// ---------------------------------------------------------------- deploy-01

// interação: LogViewer, StatusDot
test("deploy-01: o log chega linha a linha, as etapas avançam e o estado vira Ready", async ({ page }) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const { frame } = await openTemplate(page, "deploy-01");
  const state = frame.getByRole("status").filter({ hasText: /^(Building|Ready)$/ });
  const steps = frame.getByRole("complementary", { name: "Deploy details" }).getByRole("listitem");
  await expect(steps).toHaveCount(4);
  await expect(frame.getByText("13 de jan. de 2027, 14:02")).toBeVisible();

  // Enquanto chega: Building, "Ao vivo" e uma etapa em andamento.
  await expect(state).toHaveText("Building");
  await expect(frame.getByText("Ao vivo", { exact: true })).toBeVisible();
  await expect(steps.filter({ hasText: "Running" })).toHaveCount(1);
  await expect(frame.getByRole("button", { name: "Redeploy" })).toBeDisabled();

  // Ao fim: Ready, as quatro etapas com duração e a última linha no log.
  await expect(state).toHaveText("Ready", { timeout: 20000 });
  await expect(steps).toHaveText([/Clone repository\s*2s/, /Install dependencies\s*18s/, /Build\s*41s/, /Deploy\s*6s/]);
  await expect(frame.getByText("Ao vivo", { exact: true })).toHaveCount(0);
  await expect(frame.getByText("Deployment ready")).toBeVisible();

  // "Redeploy" recomeça o log.
  await frame.getByRole("button", { name: "Redeploy" }).click();
  await expect(state).toHaveText("Building");
  await expect(state).toHaveText("Ready", { timeout: 20000 });
  expect(errors).toEqual([]);
});

// interação: LogViewer
test("deploy-01 com movimento reduzido: o log inteiro chega de uma vez e o deploy já está pronto", async ({ page }) => {
  test.setTimeout(90000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const { frame } = await openTemplate(page, "deploy-01");
  await expect(frame.getByRole("status").filter({ hasText: /^(Building|Ready)$/ })).toHaveText("Ready");
  await expect(frame.getByText("Ao vivo", { exact: true })).toHaveCount(0);
  await expect(frame.getByText("Deployment ready")).toBeVisible();
  await expect(frame.getByRole("complementary", { name: "Deploy details" }).getByRole("listitem").filter({ hasText: /Running|Waiting/ })).toHaveCount(0);
});

// interação: KeyValueEditor, Tabs
test("deploy-01: a aba de variáveis mostra os valores ocultos, revela um e adiciona outro", async ({ page }) => {
  test.setTimeout(90000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const { frame } = await openTemplate(page, "deploy-01");
  const tab = frame.getByRole("tab", { name: /Environment variables/ });
  await tab.click();
  await expect(tab).toHaveAttribute("aria-selected", "true");
  const panel = frame.getByRole("tabpanel");
  await expect(panel.getByRole("textbox", { name: /^Chave, linha/ })).toHaveCount(4);
  await expect(panel.getByRole("textbox", { name: "Chave, linha 1" })).toHaveValue("DATABASE_URL");
  // Segredos começam ocultos; o olho mostra o valor.
  await expect(panel.getByText("postgres://shop:example@db.internal:5432/shop")).toHaveCount(0);
  await panel.getByRole("button", { name: "Mostrar DATABASE_URL" }).click();
  await expect(panel.getByRole("textbox", { name: "Valor de DATABASE_URL" })).toHaveValue("postgres://shop:example@db.internal:5432/shop");

  await panel.getByRole("button", { name: "Adicionar variável" }).click();
  await expect(panel.getByRole("textbox", { name: /^Chave, linha/ })).toHaveCount(5);
  await page.keyboard.type("FEATURE_FLAGS");
  await expect(panel.getByRole("textbox", { name: "Chave, linha 5" })).toHaveValue("FEATURE_FLAGS");
  await expect(tab).toContainText("5");
  // Trocar de aba e voltar não perde a variável nova.
  await frame.getByRole("tab", { name: "Build log" }).click();
  await tab.click();
  await expect(frame.getByRole("tabpanel").getByRole("textbox", { name: "Chave, linha 5" })).toHaveValue("FEATURE_FLAGS");
});

test("deploy-01 cabe em 375 px: sem rolagem lateral nem texto cortado, no log e nas variáveis", async ({ page }) => {
  test.setTimeout(90000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const { block, frame } = await openTemplate(page, "deploy-01");
  await toPhone(page, block);
  await expect.poll(() => phoneProblems(frame)).toEqual({ overflow: 0, cut: [] });
  // Os detalhes sobem para cima do log.
  const details = await frame.getByRole("complementary", { name: "Deploy details" }).boundingBox();
  const main = await frame.getByRole("main").boundingBox();
  expect(details!.y + details!.height).toBeLessThanOrEqual(main!.y + 1);
  await frame.getByRole("tab", { name: /Environment variables/ }).click();
  await expect.poll(() => phoneProblems(frame)).toEqual({ overflow: 0, cut: [] });
});

for (const mode of ["light", "dark"] as const) {
  test(`deploy-01 sem violações do axe (${mode})`, async ({ page }) => {
    test.setTimeout(90000);
    await page.emulateMedia({ reducedMotion: "reduce" });
    const { block, frame } = await openTemplate(page, "deploy-01", mode);
    const inner = await innerFrame(block);
    expect(await axeViolations(inner), "log").toEqual([]);
    await frame.getByRole("tab", { name: /Environment variables/ }).click();
    await expect(frame.getByRole("button", { name: "Adicionar variável" })).toBeVisible();
    expect(await axeViolations(inner), "variáveis").toEqual([]);
  });
}
