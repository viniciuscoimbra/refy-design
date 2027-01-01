import { readFileSync } from "node:fs";
import { test, expect, type Frame, type FrameLocator, type Page } from "@playwright/test";
import { showPreview } from "./support/preview";
test.use({ screenshot: "off", trace: "off" });
const story = (mode: "light" | "dark") => `/iframe.html?id=fundamentos-playground--blocks&viewMode=story&globals=theme:refy;mode:${mode}`;
const axeSource = readFileSync("node_modules/axe-core/axe.min.js", "utf8");

type Id = "issue-01" | "team-chat-01";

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


// ---------------------------------------------------------------- issue-01

const ISSUE_NOW = new Date("2027-01-13T15:00:00Z");

// interação: PropertyPicker
test("issue-01: propriedades pelo menu e pelos atalhos, com o valor lido junto do nome", async ({ page }) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  // O relógio fica no "agora" do template (13/01/2027, o mesmo NOW do IssueBlock). Com o relógio real,
  // o prazo de 15/01/2027 perdia o ano quando o runner virava para 2027, porque o PropertyPicker só
  // escreve o ano de uma data de outro ano, e o teste reprovou na virada de 2026 para 2027.
  await page.clock.setFixedTime(ISSUE_NOW);
  const { frame } = await openTemplate(page, "issue-01");
  await expect(frame.getByRole("heading", { level: 1, name: "Cart total lags after applying a coupon" })).toBeVisible();
  const group = frame.getByRole("group", { name: "Issue properties" });
  await expect(group.getByRole("button")).toHaveText([/In progress/, /Alta/, /Bruno Lima/, /15 de jan\.$/, /Bug, Mobile/]);

  // Clique abre o menu do estado; escolher fecha e o botão diz o valor novo.
  const status = group.getByRole("button", { name: "Status: In progress" });
  await status.click();
  const statusMenu = frame.getByRole("dialog", { name: "Alterar Status" });
  await expect(statusMenu.getByRole("option", { name: "In progress" })).toHaveAttribute("aria-selected", "true");
  await statusMenu.getByRole("option", { name: "In review" }).click();
  await expect(statusMenu).toHaveCount(0);
  await expect(group.getByRole("button", { name: "Status: In review" })).toBeFocused();

  // Atalho: com o foco no grupo, P abre a prioridade; a busca filtra e Enter escolhe.
  await page.keyboard.press("p");
  const priority = frame.getByRole("dialog", { name: "Alterar Priority" });
  await expect(priority.getByRole("combobox", { name: "Buscar Priority" })).toBeFocused();
  await expect(priority.getByRole("option")).toHaveText([/Urgente/, /Alta/, /Média/, /Baixa/, /Sem prioridade/]);
  await page.keyboard.type("urg");
  await expect(priority.getByRole("option")).toHaveText([/Urgente/]);
  await page.keyboard.press("Enter");
  await expect(priority).toHaveCount(0);
  await expect(group.getByRole("button", { name: "Priority: Urgente" })).toBeVisible();

  // Etiquetas aceitam mais de uma.
  await group.getByRole("button", { name: "Labels: Bug, Mobile" }).click();
  const labels = frame.getByRole("dialog", { name: "Alterar Labels" });
  await labels.getByRole("option", { name: "Design" }).click();
  await page.keyboard.press("Escape");
  await expect(group.getByRole("button", { name: /^Labels: / })).toHaveAccessibleName(/Bug.*Mobile.*Design|3 etiquetas/);
  expect(errors).toEqual([]);
});

// interação: CommentThread, RichTextEditor
test("issue-01: descrição formatada com menção, comentar e responder na atividade", async ({ page }) => {
  test.setTimeout(90000);
  const { frame } = await openTemplate(page, "issue-01");
  const description = frame.getByRole("textbox", { name: "Description" });
  await expect(description.getByRole("heading", { level: 2, name: "Steps" })).toBeVisible();
  await expect(description.locator("span[data-mention-id='diego']")).toHaveText("@Diego Martins");
  await expect(description.getByRole("listitem")).toHaveCount(3);

  const thread = frame.getByRole("region", { name: "Comments" });
  await expect(thread.getByRole("article")).toHaveCount(3);
  await expect(thread.getByRole("article", { name: "Bruno Lima anteontem" })).toBeVisible();

  const field = frame.getByRole("textbox", { name: "Adicionar comentário" });
  await field.fill("Fix is in review, shipping Friday.");
  await frame.getByRole("button", { name: "Comentar" }).click();
  await expect(thread.getByRole("article")).toHaveCount(4);
  await expect(thread.getByRole("article").last()).toContainText("Fix is in review, shipping Friday.");
  await expect(thread.getByRole("article").last()).toContainText("agora mesmo");
});

test("issue-01 cabe em 375 px: sem rolagem lateral nem texto cortado; as propriedades sobem para o topo", async ({ page }) => {
  test.setTimeout(90000);
  const { block, frame } = await openTemplate(page, "issue-01");
  await toPhone(page, block);
  await expect.poll(() => phoneProblems(frame)).toEqual({ overflow: 0, cut: [] });
  const side = await frame.getByRole("complementary", { name: "Issue properties" }).boundingBox();
  const main = await frame.getByRole("main").boundingBox();
  expect(side!.y + side!.height).toBeLessThanOrEqual(main!.y + 1);
});

for (const mode of ["light", "dark"] as const) {
  test(`issue-01 sem violações do axe (${mode})`, async ({ page }) => {
    test.setTimeout(90000);
    const { block, frame } = await openTemplate(page, "issue-01", mode);
    const inner = await innerFrame(block);
    expect(await axeViolations(inner), "página").toEqual([]);
    await frame.getByRole("button", { name: "Assignee: Bruno Lima" }).click();
    await expect(frame.getByRole("dialog", { name: "Alterar Assignee" })).toBeVisible();
    expect(await axeViolations(inner), "menu aberto").toEqual([]);
  });
}

// ---------------------------------------------------------------- team-chat-01

// interação: Message, MessageScroller, Badge
test("team-chat-01: não lidas na lista, divisória de novas mensagens e troca de canal", async ({ page }) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const { frame } = await openTemplate(page, "team-chat-01");
  const channels = frame.getByRole("navigation", { name: "Channels" });
  await expect(channels.getByRole("button")).toHaveText([/general/, /design/, /releases\s*5/, /random/]);
  await expect(channels.getByRole("button", { name: "design" })).toHaveAttribute("aria-current", "page");
  await expect(frame.getByRole("heading", { level: 1, name: "design" })).toBeVisible();
  await expect(frame.getByRole("group", { name: "5 pessoas vendo" })).toBeVisible();

  // A divisória fica antes da primeira mensagem não lida; horários no fuso fixo.
  const log = frame.getByRole("log", { name: "Messages in #design" });
  await expect(log.getByRole("separator")).toHaveText("New messages");
  const order = await log.locator("[data-refy-message], [role='separator']").evaluateAll((nodes) => nodes.map((n) => (n.getAttribute("role") === "separator" ? "---" : n.textContent!.slice(0, 40))));
  expect(order.indexOf("---")).toBe(3);
  expect(order[4]).toContain("The coupon field");
  await expect(log.getByRole("article", { name: "Mensagem de Bruno Lima" })).toContainText("10:31");

  // Abrir releases zera as não lidas e põe a divisória antes das cinco.
  await channels.getByRole("button", { name: "releases 5 unread" }).click();
  await expect(channels.getByRole("button", { name: "releases" })).toHaveAttribute("aria-current", "page");
  await expect(channels.getByRole("button", { name: "design" })).not.toHaveAttribute("aria-current", "page");
  const releases = frame.getByRole("log", { name: "Messages in #releases" });
  await expect(releases.getByRole("article")).toHaveCount(5);
  await expect(releases.getByRole("separator")).toHaveText("New messages");
  // Sem não lidas, sem divisória.
  await channels.getByRole("button", { name: "general" }).click();
  await expect(frame.getByRole("log", { name: "Messages in #general" }).getByRole("separator")).toHaveCount(0);
  expect(errors).toEqual([]);
});

// interação: RichTextEditor, Message
test("team-chat-01: escrever com @menção e enviar põe a mensagem no fim e limpa o campo", async ({ page }) => {
  test.setTimeout(90000);
  const { frame } = await openTemplate(page, "team-chat-01");
  const send = frame.getByRole("button", { name: "Send" });
  await expect(send).toBeDisabled();
  const editor = frame.getByRole("textbox", { name: "Message #design" });
  await editor.click();
  await page.keyboard.type("Checking dark mode now, ");
  await page.keyboard.type("@ele");
  const people = frame.getByRole("listbox", { name: "Sugestões" });
  await expect(people.getByRole("option")).toHaveText([/Elena Rocha/]);
  await page.keyboard.press("Enter");
  await expect(editor.locator("span[data-mention-id='elena']")).toHaveText("@Elena Rocha");
  await expect(send).toBeEnabled();
  await send.click();

  const log = frame.getByRole("log", { name: "Messages in #design" });
  const last = log.getByRole("article").last();
  await expect(last).toHaveAccessibleName("Mensagem de Clara Reis");
  await expect(last).toContainText("Checking dark mode now, @Elena Rocha");
  await expect(editor).toHaveText("");
  await expect(send).toBeDisabled();
});

// interação: Message
test("team-chat-01 em 375 px: canal e lista são duas telas, com o foco acompanhando; sem rolagem lateral nem texto cortado", async ({ page }) => {
  test.setTimeout(90000);
  const { block, frame } = await openTemplate(page, "team-chat-01");
  await toPhone(page, block);
  const channels = frame.getByRole("navigation", { name: "Channels" });
  await expect(channels).toBeHidden();
  await expect.poll(() => phoneProblems(frame)).toEqual({ overflow: 0, cut: [] });

  await frame.getByRole("button", { name: "Back to channels" }).click();
  await expect(channels).toBeVisible();
  await expect(frame.getByRole("main")).toBeHidden();
  await expect(channels.getByRole("button", { name: "design" })).toBeFocused();
  await expect.poll(() => phoneProblems(frame)).toEqual({ overflow: 0, cut: [] });

  await channels.getByRole("button", { name: "releases 5 unread" }).click();
  await expect(channels).toBeHidden();
  await expect(frame.getByRole("heading", { level: 1, name: "releases" })).toBeFocused();
  await expect.poll(() => phoneProblems(frame)).toEqual({ overflow: 0, cut: [] });
});

for (const mode of ["light", "dark"] as const) {
  test(`team-chat-01 sem violações do axe (${mode})`, async ({ page }) => {
    test.setTimeout(90000);
    const { block } = await openTemplate(page, "team-chat-01", mode);
    expect(await axeViolations(await innerFrame(block))).toEqual([]);
  });
}
