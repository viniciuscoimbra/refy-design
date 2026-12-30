import { test, expect, type Frame, type FrameLocator, type Page } from "@playwright/test";
import { axeSource } from "./support/axe";
import { showPreview } from "./support/preview";
test.use({ screenshot: "off", trace: "off" });
const story = (mode: "light" | "dark") => `/iframe.html?id=fundamentos-playground--blocks&viewMode=story&globals=theme:refy;mode:${mode}`;

type Id = "document-01" | "account-setup-01" | "bank-01" | "delivery-01";

// Abre o template na vitrine. Os textos do template ficam em inglês no Storybook; as mensagens dos
// componentes, os valores em reais e as horas seguem o idioma do navegador (pt-BR nos testes). Datas
// e horas são fixas no template, no fuso de São Paulo.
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
  // Espera as entradas animadas (lista de blocos, painel do passo) acabarem: no meio do fade o contraste é menor.
  await frame.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => undefined))));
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

/** Cursor no fim do editor. Só mexe na seleção, sem navegar. */
async function caretAtEnd(frame: FrameLocator) {
  await frame.locator("[role='textbox'][contenteditable]").evaluate((editor) => {
    (editor as HTMLElement).focus();
    const range = editor.ownerDocument.createRange();
    range.selectNodeContents(editor.lastElementChild ?? editor);
    range.collapse(false);
    const selection = editor.ownerDocument.getSelection()!;
    selection.removeAllRanges();
    selection.addRange(range);
  });
}

/** Seleciona um trecho do texto do editor, como faria o mouse. Só mexe na seleção, sem navegar. */
async function selectText(frame: FrameLocator, needle: string) {
  await frame.locator("[role='textbox'][contenteditable]").evaluate((editor, text) => {
    const walker = editor.ownerDocument.createTreeWalker(editor, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const at = node.nodeValue!.indexOf(text);
      if (at < 0) continue;
      (editor as HTMLElement).focus();
      const range = editor.ownerDocument.createRange();
      range.setStart(node, at);
      range.setEnd(node, at + text.length);
      const selection = editor.ownerDocument.getSelection()!;
      selection.removeAllRanges();
      selection.addRange(range);
      return;
    }
    throw Error(`Texto não encontrado: ${text}`);
  }, needle);
}

// ---------------------------------------------------------------- document-01

// interação: RichTextEditor, SlashMenu, Mentions
test("document-01: digitar, negrito, \"/\" insere um título e @ menciona; o estado volta a Salvo", async ({ page }) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const { frame } = await openTemplate(page, "document-01");
  await expect(frame.getByRole("heading", { level: 1, name: "Reports page launch" })).toBeVisible();
  await expect(frame.getByText(/^Edited 18 de dez\. de 2026, 16:20$/)).toBeVisible();
  const status = frame.getByRole("status").filter({ hasText: /^(Saved|Saving…)$/ });
  await expect(status).toHaveText("Saved");
  const editor = frame.getByRole("textbox", { name: "Page content" });
  await expect(editor.getByRole("heading", { level: 2, name: "Owners" })).toBeVisible();
  await expect(editor.locator("span[data-mention-id='ana']")).toHaveText("@Ana Souza");

  // Digitar no fim e pôr a frase em negrito pelo atalho.
  await caretAtEnd(frame);
  await page.keyboard.press("Enter");
  await page.keyboard.type("Ship on Tuesday");
  await expect(status).toHaveText("Saving…");
  await selectText(frame, "Ship on Tuesday");
  await page.keyboard.press("ControlOrMeta+b");
  await expect(editor.locator("b, strong", { hasText: "Ship on Tuesday" })).toBeVisible();
  await expect(frame.getByRole("toolbar", { name: "Formatação" }).getByRole("button", { name: "Negrito" })).toHaveAttribute("aria-pressed", "true");
  await caretAtEnd(frame);
  await page.keyboard.press("ControlOrMeta+b");

  // "/" no começo da linha abre os blocos; filtrar e Enter vira um título.
  await page.keyboard.press("Enter");
  await page.keyboard.type("/");
  const blocks = frame.getByRole("listbox", { name: "Blocos" });
  await expect(blocks).toBeVisible();
  await expect(blocks.getByRole("option")).toHaveCount(7);
  await page.keyboard.type("head");
  await expect(blocks.getByRole("option")).toHaveCount(2);
  await page.keyboard.press("Enter");
  await expect(blocks).toHaveCount(0);
  await page.keyboard.type("Risks");
  await expect(editor.getByRole("heading", { level: 2, name: "Risks" })).toBeVisible();

  // @ abre as pessoas; Enter insere a menção.
  await page.keyboard.press("Enter");
  await page.keyboard.type("Ask @cla");
  const people = frame.getByRole("listbox", { name: "Sugestões" });
  await expect(people.getByRole("option")).toHaveText([/Clara Reis/]);
  await page.keyboard.press("Enter");
  await expect(people).toHaveCount(0);
  await expect(editor.locator("span[data-mention-id='clara']")).toHaveText("@Clara Reis");

  // O salvamento de mentira termina e o estado volta a "Saved".
  await expect(status).toHaveText("Saved", { timeout: 5000 });
  expect(errors).toEqual([]);
});

test("document-01 cabe em 375 px: sem rolagem lateral nem texto cortado, também com os blocos abertos", async ({ page }) => {
  test.setTimeout(90000);
  const { block, frame } = await openTemplate(page, "document-01");
  await toPhone(page, block);
  expect(await phoneProblems(frame)).toEqual({ overflow: 0, cut: [] });
  await caretAtEnd(frame);
  await page.keyboard.press("Enter");
  await page.keyboard.type("/");
  await expect(frame.getByRole("listbox", { name: "Blocos" })).toBeVisible();
  expect(await phoneProblems(frame)).toEqual({ overflow: 0, cut: [] });
});

for (const mode of ["light", "dark"] as const) {
  test(`document-01 sem violações do axe (${mode})`, async ({ page }) => {
    test.setTimeout(90000);
    const { block, frame } = await openTemplate(page, "document-01", mode);
    const inner = await innerFrame(block);
    expect(await axeViolations(inner), "página").toEqual([]);
    await caretAtEnd(frame);
    await page.keyboard.press("Enter");
    await page.keyboard.type("/");
    await expect(frame.getByRole("listbox", { name: "Blocos" })).toBeVisible();
    expect(await axeViolations(inner), "blocos abertos").toEqual([]);
  });
}

// ---------------------------------------------------------------- account-setup-01

// interação: SetupChecklist
test("account-setup-01: abrir um passo, concluir pela ação, o progresso muda e o leitor ouve", async ({ page }) => {
  test.setTimeout(90000);
  const { frame } = await openTemplate(page, "account-setup-01");
  const list = frame.getByRole("region", { name: "Set up your account" });
  await expect(list.getByText("1 de 5 concluídos", { exact: true })).toBeVisible();
  await expect(list.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "20");
  // O perfil já vem concluído e é lido assim; o primeiro passo pendente vem aberto.
  await expect(list.getByRole("button", { name: /^Complete your profile\s*, concluído$/ })).toBeVisible();
  const team = list.getByRole("button", { name: "Create your team", exact: true });
  await expect(team).toHaveAttribute("aria-expanded", "true");

  // Abrir outro passo fecha o anterior (um aberto por vez).
  const domain = list.getByRole("button", { name: "Connect your domain", exact: true });
  await domain.click();
  await expect(domain).toHaveAttribute("aria-expanded", "true");
  await expect(team).toHaveAttribute("aria-expanded", "false");
  await expect(list.getByRole("button", { name: "Connect domain" })).toBeVisible();
  await list.getByRole("button", { name: "Connect domain" }).click();
  await expect(list.getByText("2 de 5 concluídos", { exact: true })).toBeVisible();
  await expect(list.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "40");
  await expect(list.getByRole("button", { name: /^Connect your domain\s*, concluído$/ })).toBeVisible();
  await expect(list.getByRole("status")).toHaveText("Passo concluído: Connect your domain. 2 de 5 concluídos.");
  // O próximo passo pendente abre sozinho.
  await expect(team).toHaveAttribute("aria-expanded", "true");
  await list.getByRole("button", { name: "Create team" }).click();
  await expect(list.getByText("3 de 5 concluídos", { exact: true })).toBeVisible();
  await expect(list.getByRole("button", { name: "Add a payment method", exact: true })).toHaveAttribute("aria-expanded", "true");

  // Recolher deixa título e progresso; dispensar mostra o botão de volta.
  await list.getByRole("button", { name: "Passos" }).click();
  await expect(list.getByRole("button", { name: "Passos" })).toHaveAttribute("aria-expanded", "false");
  await expect(list.getByText("3 de 5 concluídos", { exact: true })).toBeVisible();
  await list.getByRole("button", { name: "Dispensar guia" }).click();
  await expect(frame.getByText("The setup guide is hidden.")).toBeVisible();
  await frame.getByRole("button", { name: "Show setup guide" }).click();
  await expect(frame.getByRole("region", { name: "Set up your account" }).getByText("3 de 5 concluídos", { exact: true })).toBeVisible();
});

test("account-setup-01: concluir os cinco passos anuncia o fim e muda o texto do topo", async ({ page }) => {
  test.setTimeout(90000);
  const { frame } = await openTemplate(page, "account-setup-01");
  const list = frame.getByRole("region", { name: "Set up your account" });
  for (const action of ["Create team", "Add payment method", "Connect domain", "Send invites"]) {
    await list.getByRole("button", { name: action, exact: true }).click();
  }
  await expect(list.getByText("5 de 5 concluídos", { exact: true })).toBeVisible();
  await expect(list.getByRole("status")).toHaveText("Passo concluído: Invite teammates. Todos os passos concluídos.");
  await expect(frame.getByText("Your account is ready. Customers can reach your team now.")).toBeVisible();
});

test("account-setup-01 cabe em 375 px: sem rolagem lateral nem texto cortado; a ajuda desce", async ({ page }) => {
  test.setTimeout(90000);
  const { block, frame } = await openTemplate(page, "account-setup-01");
  await toPhone(page, block);
  expect(await phoneProblems(frame)).toEqual({ overflow: 0, cut: [] });
  const main = await frame.getByRole("main").boundingBox();
  const aside = await frame.getByRole("complementary", { name: "Help" }).boundingBox();
  expect(aside!.y).toBeGreaterThan(main!.y + main!.height - 1);
});

for (const mode of ["light", "dark"] as const) {
  test(`account-setup-01 sem violações do axe (${mode})`, async ({ page }) => {
    test.setTimeout(90000);
    const { block, frame } = await openTemplate(page, "account-setup-01", mode);
    const inner = await innerFrame(block);
    expect(await axeViolations(inner), "página").toEqual([]);
    await frame.getByRole("button", { name: "Create team" }).click();
    await expect(frame.getByText("2 de 5 concluídos", { exact: true })).toBeVisible();
    expect(await axeViolations(inner), "passo concluído").toEqual([]);
  });
}

// ---------------------------------------------------------------- bank-01

const amounts = [/^R\$\s8\.421,37$/, /^R\$\s1\.240,90$/, /^R\$\s3\.759,10$/, /^R\$\s2\.184,62$/, /^R\$\s742,30$/, /^R\$\s512,90$/, /^R\$\s401,02$/, /^R\$\s318,40$/, /^R\$\s210,00$/, /^\+R\$\s6\.850,00$/, /^-R\$\s184,32$/, /^-R\$\s212,90$/, /^-R\$\s120,00$/, /^-R\$\s23,50$/];

// interação: MaskedValue
test("bank-01: valores em reais pelo idioma, um olho oculta todos e o leitor ouve \"Valor oculto\"", async ({ page }) => {
  test.setTimeout(90000);
  const { frame } = await openTemplate(page, "bank-01");
  const values = frame.locator("[data-visible] > span > span:not([aria-hidden])");
  await expect(values).toHaveText(amounts);
  // Saída tem sinal de menos e entrada, de mais: dá para ler sem depender de cor.
  const salary = frame.getByRole("article").filter({ hasText: "Salary" });
  await expect(salary).toContainText("+R$");
  await expect(salary).toContainText("18 de dez., 9:12 · Transfer received");

  const eye = frame.getByRole("button", { name: "Mostrar balances" });
  await expect(eye).toHaveAttribute("aria-pressed", "true");
  // Dentro do grupo não há outro olho.
  await expect(frame.getByRole("button", { name: /^Mostrar / })).toHaveCount(1);
  await eye.click();
  await expect(eye).toHaveAttribute("aria-pressed", "false");
  await expect(frame.getByText("Valor oculto", { exact: true })).toHaveCount(amounts.length);
  // Oculto, o valor nem fica no documento; a máscara guarda só o símbolo.
  const text = await frame.locator("main, body").first().innerText();
  expect(text).not.toMatch(/8\.421|1\.240|6\.850|184,32/);
  await expect(frame.locator("[data-mask]").first()).toHaveText("R$ ••••");
  await eye.click();
  await expect(values).toHaveText(amounts);
});

// interação: Button
test("bank-01: atalhos são botões e avisam o que fariam", async ({ page }) => {
  test.setTimeout(90000);
  const { frame } = await openTemplate(page, "bank-01");
  const shortcuts = frame.getByRole("navigation", { name: "Shortcuts" });
  await expect(shortcuts.getByRole("button")).toHaveText(["Pix", "Transfer", "Pay", "Request"]);
  await shortcuts.getByRole("button", { name: "Pay" }).click();
  await expect(frame.getByRole("status").filter({ hasText: "Pay opens here in your app." })).toBeVisible();
});

test("bank-01 cabe em 375 px: sem rolagem lateral nem texto cortado, com valores à mostra e ocultos", async ({ page }) => {
  test.setTimeout(90000);
  const { block, frame } = await openTemplate(page, "bank-01");
  await toPhone(page, block);
  expect(await phoneProblems(frame)).toEqual({ overflow: 0, cut: [] });
  await frame.getByRole("button", { name: "Mostrar balances" }).click();
  expect(await phoneProblems(frame)).toEqual({ overflow: 0, cut: [] });
});

for (const mode of ["light", "dark"] as const) {
  test(`bank-01 sem violações do axe (${mode})`, async ({ page }) => {
    test.setTimeout(90000);
    const { block, frame } = await openTemplate(page, "bank-01", mode);
    const inner = await innerFrame(block);
    expect(await axeViolations(inner), "valores à mostra").toEqual([]);
    await frame.getByRole("button", { name: "Mostrar balances" }).click();
    await expect(frame.getByText("Valor oculto", { exact: true }).first()).toBeAttached();
    expect(await axeViolations(inner), "valores ocultos").toEqual([]);
  });
}

// ---------------------------------------------------------------- delivery-01

// interação: DeliveryTracker
test("delivery-01: etapa atual, previsão, alternativa textual do mapa, contato e resumo em reais", async ({ page }) => {
  test.setTimeout(90000);
  const { frame } = await openTemplate(page, "delivery-01");
  const tracker = frame.getByRole("region", { name: "Acompanhamento da entrega" });
  await expect(tracker).toBeVisible();
  const stages = tracker.getByRole("list", { name: "Etapas da entrega" });
  const current = stages.locator("[aria-current='step']");
  await expect(current).toHaveCount(1);
  await expect(current).toContainText("Saiu para entrega");
  await expect(current).toContainText("etapa atual");
  await expect(current).toContainText("19:24");
  await expect(tracker.getByText("Chega entre 19:40 e 19:50")).toBeVisible();
  // O mapa tem alternativa em texto visível e nos marcadores, que são botões com nome.
  await expect(tracker.getByText(/^Rafael está a [\d,]+ (km|m) de 120 Acacia Street\.$/)).toBeVisible();
  await expect(tracker.getByRole("button", { name: /^Rafael, a [\d,]+ (km|m) do destino$/ })).toBeVisible();
  await expect(tracker.getByRole("button", { name: "120 Acacia Street, destino" })).toBeVisible();

  await frame.getByRole("button", { name: "Message" }).click();
  await expect(frame.getByRole("status").filter({ hasText: "A chat with Rafael opens here in your app." })).toBeVisible();

  const summary = frame.getByRole("complementary", { name: "Order summary" });
  await expect(summary.getByText("6 items")).toBeVisible();
  await expect(summary.getByRole("listitem")).toHaveCount(3);
  await expect(summary.getByText(/^R\$\s108,30$/)).toBeVisible();
  await expect(summary.getByText(/^R\$\s116,29$/)).toBeVisible();
});

test("delivery-01 cabe em 375 px: sem rolagem lateral nem texto cortado; o resumo desce", async ({ page }) => {
  test.setTimeout(90000);
  const { block, frame } = await openTemplate(page, "delivery-01");
  await toPhone(page, block);
  expect(await phoneProblems(frame)).toEqual({ overflow: 0, cut: [] });
  const main = await frame.getByRole("main").boundingBox();
  const aside = await frame.getByRole("complementary", { name: "Order summary" }).boundingBox();
  expect(aside!.y).toBeGreaterThan(main!.y + main!.height - 1);
  for (const name of ["Call", "Message"]) {
    const box = await frame.getByRole("button", { name }).boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(24);
  }
});

for (const mode of ["light", "dark"] as const) {
  test(`delivery-01 sem violações do axe (${mode})`, async ({ page }) => {
    test.setTimeout(90000);
    const { block } = await openTemplate(page, "delivery-01", mode);
    const inner = await innerFrame(block);
    expect(await axeViolations(inner)).toEqual([]);
  });
}
