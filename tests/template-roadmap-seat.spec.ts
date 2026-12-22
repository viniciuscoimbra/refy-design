import { test, expect, type Frame, type Page } from "@playwright/test";
import { axeSource } from "./support/axe";
import { showPreview } from "./support/preview";
test.use({ screenshot: "off", trace: "off" });
const story = (mode: "light" | "dark") => `/iframe.html?id=fundamentos-playground--blocks&viewMode=story&globals=theme:refy;mode:${mode}`;

// Abre o template na vitrine. Os textos do template ficam em inglês; as mensagens dos componentes,
// as datas e os valores em reais seguem o idioma do navegador (pt-BR nos testes). Datas fixas nos dados.
async function openBlock(page: Page, id: string, mode: "light" | "dark" = "light") {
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

async function axeViolations(frame: Frame) {
  await frame.addScriptTag({ content: axeSource });
  return frame.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (context: Element, options: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    const result = await axe.run(document.body, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] } });
    return result.violations.map((v) => ({ id: v.id, targets: v.nodes.map((n) => n.target) }));
  });
}

async function innerFrame(block: ReturnType<Page["locator"]>) {
  const handle = await block.locator("iframe").elementHandle();
  return (await handle!.contentFrame())!;
}

// ---------------------------------------------------------------- roadmap-01

// interação: Gantt, Segmented, FilterBar
test("roadmap-01: filtros por área e situação mudam o Gantt e a contagem", async ({ page }) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const { frame } = await openBlock(page, "roadmap-01");
  const grid = frame.getByRole("treegrid", { name: "Product roadmap" });
  await expect(grid).toBeVisible();
  // "Hoje" fixo em 17/02/2027, dentro do trimestre.
  await expect(grid.getByText("Hoje", { exact: true })).toBeVisible();
  await expect(frame.getByText("9 items · 2 need attention")).toBeVisible();
  // Nome completo da linha vem do Gantt em pt-BR, com responsável e dependência.
  await expect(grid.getByRole("row", { name: /^Onboarding build, 8 de fevereiro a 12 de março, 20% concluído, atrasado, responsável Eva Torres, depois de New onboarding flow$/ })).toBeVisible();
  await expect(grid.getByRole("row", { name: /^Beta invites, marco, 15 de março, planejado/ })).toBeVisible();

  await frame.getByRole("radiogroup", { name: "Area" }).getByRole("radio", { name: "Engineering" }).click();
  await expect(frame.getByText("3 items · 1 needs attention")).toBeVisible();
  await expect(grid.getByRole("row", { name: /^Pricing page/ })).toHaveCount(0);
  await expect(grid.getByRole("row", { name: /^Engineering, 3 itens$/ })).toBeVisible();

  const statuses = frame.getByRole("group", { name: "Filter by status" });
  await statuses.getByRole("button", { name: "Done" }).click();
  await expect(statuses.getByRole("button", { name: "Done" })).toHaveAttribute("aria-pressed", "true");
  // Nenhum item de engenharia está concluído: estado vazio com saída.
  await expect(frame.getByText("No items match these filters")).toBeVisible();
  await expect(frame.getByRole("treegrid")).toHaveCount(0);
  await frame.getByRole("button", { name: "Clear filters" }).click();
  await expect(frame.getByText("9 items · 2 need attention")).toBeVisible();
  await expect(frame.getByRole("radiogroup", { name: "Area" }).getByRole("radio", { name: "All" })).toBeChecked();
  expect(errors).toEqual([]);
});

// interação: Gantt, Drawer
test("roadmap-01: Enter abre o detalhe na gaveta, dependência navega e Esc devolve o foco à linha", async ({ page }) => {
  test.setTimeout(90000);
  const { frame } = await openBlock(page, "roadmap-01");
  const grid = frame.getByRole("treegrid", { name: "Product roadmap" });
  const row = grid.getByRole("row", { name: /^Onboarding build,/ });
  await row.focus();
  await page.keyboard.press("Enter");
  const drawer = frame.getByRole("dialog", { name: "Onboarding build" });
  await expect(drawer).toBeVisible();
  await expect(drawer.getByText("Eva Torres")).toBeVisible();
  // Datas pelo idioma da página (pt-BR), sem formato fixo em inglês.
  await expect(drawer.getByText(/^8 de fev\.? – 12 de mar\.?$/)).toBeVisible();
  await expect(drawer.getByRole("progressbar", { name: "Progress" })).toHaveAttribute("aria-valuenow", "20");
  await expect(drawer.getByText("20%")).toBeVisible();
  await expect(drawer.getByRole("button", { name: "Beta invites" })).toBeVisible();
  await drawer.getByRole("button", { name: "New onboarding flow" }).click();
  await expect(frame.getByRole("dialog", { name: "New onboarding flow" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(frame.getByRole("dialog")).toHaveCount(0);
  await expect(row).toBeFocused();
});

test("roadmap-01 cabe no celular sem rolagem lateral, com a gaveta aberta", async ({ page }) => {
  test.setTimeout(90000);
  const { block, frame } = await openBlock(page, "roadmap-01");
  await toPhone(page, block);
  const overflow = () => frame.locator("html").evaluate((el) => el.scrollWidth - el.clientWidth);
  expect(await overflow(), "lista").toBeLessThanOrEqual(0);
  await frame.getByRole("treegrid", { name: "Product roadmap" }).getByRole("row", { name: /^Billing service,/ }).click();
  await expect(frame.getByRole("dialog", { name: "Billing service" })).toBeVisible();
  expect(await overflow(), "gaveta").toBeLessThanOrEqual(0);
});

test("roadmap-01 em 375px: nome das linhas inteiro e nenhum rótulo de mês cortado na borda", async ({ page }) => {
  test.setTimeout(90000);
  const { block, frame } = await openBlock(page, "roadmap-01");
  await toPhone(page, block);
  const grid = frame.getByRole("treegrid", { name: "Product roadmap" });
  await expect(grid).toBeVisible();
  for (const label of await grid.getByRole("rowheader").locator("span[class*='label']").all()) {
    const box = await label.evaluate((el) => ({ text: el.textContent, sw: el.scrollWidth, cw: el.clientWidth, sh: el.scrollHeight, ch: el.clientHeight }));
    expect(box.sw, box.text!).toBeLessThanOrEqual(box.cw);
    expect(box.sh, box.text!).toBeLessThanOrEqual(box.ch);
  }
  const labelsFit = () =>
    grid.evaluate((g) => {
      const view = g.parentElement!.getBoundingClientRect();
      const name = g.querySelector("[role='columnheader']")!.getBoundingClientRect();
      const bad: string[] = [];
      let shown = 0;
      for (const unit of g.querySelectorAll<HTMLElement>("[data-unit-start]")) {
        const text = unit.firstElementChild as HTMLElement;
        if (getComputedStyle(text).visibility === "hidden") continue;
        const t = text.getBoundingClientRect();
        if (t.right <= name.right || t.left >= view.right) continue;
        shown++;
        if (t.left < name.right - 0.5 || t.right > view.right + 0.5) bad.push(`${text.textContent} [${Math.round(t.left)}, ${Math.round(t.right)}]`);
      }
      return { bad, shown };
    });
  const scroller = grid.locator("..");
  for (const at of [0, 0.15, 0.5, 1]) {
    await scroller.evaluate((el, f) => { el.scrollLeft = (el.scrollWidth - el.clientWidth) * f; el.dispatchEvent(new Event("scroll")); }, at);
    await expect.poll(async () => (await labelsFit()).bad, `rolagem ${at}`).toEqual([]);
    expect((await labelsFit()).shown, `rolagem ${at}`).toBeGreaterThan(0);
  }
});

for (const mode of ["light", "dark"] as const) {
  test(`roadmap-01 sem violações do axe no modo ${mode === "light" ? "claro" : "escuro"}, com e sem gaveta`, async ({ page }) => {
    test.setTimeout(90000);
    const { block, frame } = await openBlock(page, "roadmap-01", mode);
    await expect.poll(() => frame.locator("[data-refy-scope]").first().getAttribute("data-theme")).toBe(mode);
    const inner = await innerFrame(block);
    expect(await axeViolations(inner), "Gantt").toEqual([]);
    await frame.getByRole("treegrid", { name: "Product roadmap" }).getByRole("row", { name: /^Design system update,/ }).click();
    await expect(frame.getByRole("dialog", { name: "Design system update" })).toBeVisible();
    expect(await axeViolations(inner), "gaveta").toEqual([]);
  });
}

// ---------------------------------------------------------------- seat-select-01

// interação: SeatMap
test("seat-select-01: um assento por passageiro, total em reais e Continuar só com todos", async ({ page }) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const { frame } = await openBlock(page, "seat-select-01");
  const map = frame.getByRole("grid", { name: "Seats for 2 travelers" });
  const total = frame.getByTestId("seat-total");
  const next = frame.getByRole("button", { name: "Continue" });
  await expect(total).toHaveText(/^R\$\s0,00$/);
  await expect(next).toBeDisabled();
  await expect(frame.getByText("Pick 2 more seats to continue.")).toBeVisible();
  // Ocupado não entra; o nome do assento traz categoria e preço formatado.
  const taken = map.getByRole("gridcell", { name: /^Assento 1A, janela, Front rows, R\$\s119,00, ocupado$/ });
  await expect(taken).toHaveAttribute("aria-disabled", "true");
  await taken.click({ force: true });
  await expect(total).toHaveText(/^R\$\s0,00$/);
  // O mapa sabe quem senta onde: começa por Ana e passa a vez para Bruno.
  const travelers = frame.getByRole("radiogroup", { name: "Passageiros" });
  await expect(travelers.getByRole("radio", { name: /^Ana Souza/ })).toHaveAttribute("aria-checked", "true");
  await map.getByRole("gridcell", { name: /^Assento 1B,/ }).click();
  await expect(frame.getByText("Seat 1B · Front rows")).toBeVisible();
  await expect(map.locator("..").locator("..").locator("..").getByRole("status")).toHaveText("Assento 1B para Ana Souza");
  await expect(travelers.getByRole("radio", { name: /^Bruno Lima/ })).toHaveAttribute("aria-checked", "true");
  await expect(next).toBeDisabled();
  await expect(frame.getByText("Pick 1 more seat to continue.")).toBeVisible();
  // Teclado: do 1B, seta para baixo leva ao 2B (Front rows) e Enter escolhe.
  await page.keyboard.press("ArrowDown");
  await expect(map.getByRole("gridcell", { name: /^Assento 2B,/ })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(map.getByRole("gridcell", { name: /^Assento 5B, Standard, R\$\s39,00, de Bruno Lima, passageiro 2$/ })).toBeVisible();
  await expect(total).toHaveText(/^R\$\s158,00$/);
  await expect(next).toBeEnabled();
  await expect(frame.getByText("Every traveler has a seat.")).toBeVisible();
  // Todos com assento: um terceiro troca o assento do passageiro ativo (Bruno) em vez de recusar.
  await map.getByRole("gridcell", { name: /^Assento 7A,/ }).click();
  await expect(frame.getByText("Assento 7A para Bruno Lima")).toBeVisible();
  await expect(map.getByRole("gridcell", { name: /^Assento 5B,.*disponível$/ })).toHaveAttribute("aria-selected", "false");
  await expect(frame.getByText("Seat 7A · Standard")).toBeVisible();
  await expect(total).toHaveText(/^R\$\s158,00$/);
  await next.click();
  await expect(frame.getByRole("heading", { level: 2, name: "Seats held" })).toBeFocused();
  await expect(frame.getByText(/^Your seats are held for 15 minutes\. R\$\s158,00 is added to the fare\.$/)).toBeVisible();
  // Voltar mantém os assentos escolhidos.
  await frame.getByRole("button", { name: "Back" }).click();
  await expect(frame.getByRole("heading", { level: 2, name: "Pick a seat for each traveler" })).toBeFocused();
  await expect(total).toHaveText(/^R\$\s158,00$/);
  await expect(frame.getByRole("button", { name: "Continue" })).toBeEnabled();
  // Largar um assento desabilita Continuar de novo. Ao voltar, a vez é do primeiro passageiro (Ana):
  // o assento dela, clicado de novo, fica livre.
  await expect(frame.getByRole("radiogroup", { name: "Passageiros" }).getByRole("radio", { name: /^Ana Souza/ })).toHaveAttribute("aria-checked", "true");
  await frame.getByRole("grid", { name: "Seats for 2 travelers" }).getByRole("gridcell", { name: /^Assento 1B,/ }).click();
  await expect(frame.getByText("Assento 1B liberado, Ana Souza está sem assento")).toBeVisible();
  await expect(frame.getByRole("button", { name: "Continue" })).toBeDisabled();
  expect(errors).toEqual([]);
});

// interação: WizardStepper
test("seat-select-01: Voltar percorre as etapas anteriores com o foco no título", async ({ page }) => {
  test.setTimeout(90000);
  const { frame } = await openBlock(page, "seat-select-01");
  await expect(frame.getByText(/^Flight RF 2318$/)).toBeVisible();
  // Partida fixa (14/03/2027, 07:40) no formato pt-BR.
  await expect(frame.getByText(/São Paulo \(GRU\) to Recife \(REC\) · dom\.?, 14 de mar\.?,? 07:40/)).toBeVisible();
  await frame.getByRole("button", { name: "Back" }).click();
  await expect(frame.getByRole("heading", { level: 2, name: "Travelers" })).toBeFocused();
  await expect(frame.getByText("Ana Souza").first()).toBeVisible();
  await frame.getByRole("button", { name: "Back" }).click();
  await expect(frame.getByRole("heading", { level: 2, name: "Flight" })).toBeFocused();
  await expect(frame.getByRole("button", { name: "Back" })).toBeDisabled();
  await frame.getByRole("button", { name: "Continue" }).click();
  await frame.getByRole("button", { name: "Continue" }).click();
  await expect(frame.getByRole("heading", { level: 2, name: "Pick a seat for each traveler" })).toBeFocused();
  await expect(frame.getByRole("button", { name: "Continue" })).toBeDisabled();
});

test("seat-select-01 cabe no celular sem rolagem lateral", async ({ page }) => {
  test.setTimeout(90000);
  const { block, frame } = await openBlock(page, "seat-select-01");
  await toPhone(page, block);
  const overflow = () => frame.locator("html").evaluate((el) => el.scrollWidth - el.clientWidth);
  expect(await overflow()).toBeLessThanOrEqual(0);
  await frame.getByRole("grid", { name: "Seats for 2 travelers" }).getByRole("gridcell", { name: /^Assento 3A,/ }).click();
  expect(await overflow(), "com assento escolhido").toBeLessThanOrEqual(0);
});

for (const mode of ["light", "dark"] as const) {
  test(`seat-select-01 sem violações do axe no modo ${mode === "light" ? "claro" : "escuro"}`, async ({ page }) => {
    test.setTimeout(90000);
    const { block, frame } = await openBlock(page, "seat-select-01", mode);
    await expect.poll(() => frame.locator("[data-refy-scope]").first().getAttribute("data-theme")).toBe(mode);
    const inner = await innerFrame(block);
    expect(await axeViolations(inner), "mapa").toEqual([]);
    const map = frame.getByRole("grid", { name: "Seats for 2 travelers" });
    await map.getByRole("gridcell", { name: /^Assento 2B,/ }).click();
    await map.getByRole("gridcell", { name: /^Assento 8A,/ }).click();
    expect(await axeViolations(inner), "dois escolhidos").toEqual([]);
  });
}
