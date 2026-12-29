import { test, expect, type Frame, type Page } from "@playwright/test";
import { axeSource } from "./support/axe";
import { showPreview } from "./support/preview";
test.use({ screenshot: "off", trace: "off" });
const story = (mode: "light" | "dark") => `/iframe.html?id=fundamentos-playground--blocks&viewMode=story&globals=theme:refy;mode:${mode}`;

// A oferta acaba 2 dias e 7 horas depois de o template abrir. O teste congela o relógio da página
// (iframe incluído) antes de abrir, então a contagem sai sempre igual.
const PREVIEW_NOW = new Date("2027-01-29T09:30:00-03:00");
const AFTER_SALE = new Date(PREVIEW_NOW.getTime() + (2 * 24 + 7) * 60 * 60 * 1000 + 1000);

// Abre o template na vitrine. Os textos do template ficam em inglês no Storybook; mensagens dos
// componentes, datas e reais seguem o idioma do navegador (pt-BR nos testes).
async function openTemplate(page: Page, id: "product-page-01" | "status-page-01", mode: "light" | "dark" = "light") {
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

// interação: Countdown
test("product-page-01: oferta com contagem fixa, preço em reais e fim da oferta volta ao preço cheio", async ({ page }) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.clock.setFixedTime(PREVIEW_NOW);
  const { frame } = await openTemplate(page, "product-page-01");
  await expect(frame.getByTestId("product-price")).toHaveText(/^R\$\s519,00$/);
  // Preço antigo riscado, com "Was" só para o leitor de tela.
  await expect(frame.locator("s")).toHaveText(/^Was\s*R\$\s649,00$/);
  await expect(frame.getByText("20% off")).toBeVisible();
  // 2 dias e 7 horas a partir da abertura, falados em pt-BR.
  const timer = frame.getByRole("timer");
  await expect(timer).toHaveAttribute("aria-label", /^Summer sale ends in 2 dias.*7 horas$/);
  await expect(frame.getByText(/^Or 6 interest-free payments of R\$\s86,50\.$/)).toBeVisible();
  await expect(frame.getByRole("button", { name: /^Add to bag · R\$\s519,00$/ })).toBeVisible();
  expect(errors).toEqual([]);

  // Sem recarregar (recarregar abre uma oferta nova): o relógio passa do fim e o próximo tique encerra.
  await page.clock.setFixedTime(AFTER_SALE);
  const again = frame;
  await expect(again.getByRole("timer")).toHaveAttribute("aria-label", "Summer sale ended");
  await expect(again.getByTestId("product-price")).toHaveText(/^R\$\s649,00$/);
  await expect(again.getByText("20% off")).toHaveCount(0);
  await expect(again.getByRole("button", { name: /^Add to bag · R\$\s649,00$/ })).toBeVisible();
});

// interação: VariantPicker, Button, Toast
test("product-page-01: tamanho esgotado recebe foco sem ser escolhido e a sacola leva a variação escolhida", async ({ page }) => {
  test.setTimeout(90000);
  await page.clock.setFixedTime(PREVIEW_NOW);
  const { frame } = await openTemplate(page, "product-page-01");
  const finish = frame.getByRole("radiogroup", { name: "Finish" });
  await expect(finish.getByRole("radio", { checked: true })).toHaveAccessibleName(/^Natural oak/);
  await finish.getByRole("radio", { name: /^Walnut/ }).click();
  await expect(finish.getByRole("radio", { name: /^Walnut/ })).toHaveAttribute("aria-checked", "true");
  await expect(frame.getByText("Walnut", { exact: true })).toBeVisible();

  const size = frame.getByRole("radiogroup", { name: "Size" });
  const medium = size.getByRole("radio", { name: "Medium · 42 cm" });
  await medium.focus();
  await page.keyboard.press("ArrowRight");
  // A esgotada recebe o foco e é lida como esgotada, mas a escolha continua no Médio.
  const large = size.getByRole("radio", { name: /^Large · 55 cm/ });
  await expect(large).toBeFocused();
  await expect(large).toHaveAttribute("aria-disabled", "true");
  await expect(large).toHaveAttribute("aria-checked", "false");
  await expect(medium).toHaveAttribute("aria-checked", "true");
  // aria-disabled (não disabled): o Playwright não clica sozinho, então força o clique do mouse.
  await large.click({ force: true });
  await expect(medium).toHaveAttribute("aria-checked", "true");
  await size.getByRole("radio", { name: "Small · 30 cm" }).click();

  await expect(frame.getByTestId("product-bag")).toHaveText("Bag is empty");
  await frame.getByRole("button", { name: /^Add to bag/ }).click();
  await expect(frame.getByText("Added to your bag")).toBeVisible();
  await expect(frame.getByText("Walnut · Small · 30 cm")).toBeVisible();
  await expect(frame.getByTestId("product-bag")).toHaveText("1 item in the bag");
  await frame.getByRole("button", { name: /^Add to bag/ }).click();
  await expect(frame.getByTestId("product-bag")).toHaveText("2 items in the bag");
});

// interação: CompareSlider, ImageGallery, Tabs, Accordion, Rating
test("product-page-01: divisória do dimmer pelo teclado, galeria abre a foto e avaliações com data em pt-BR", async ({ page }) => {
  test.setTimeout(90000);
  await page.clock.setFixedTime(PREVIEW_NOW);
  const { frame } = await openTemplate(page, "product-page-01");
  const slider = frame.getByRole("slider", { name: "Compare dimmer settings" });
  await expect(slider).toHaveAttribute("aria-valuenow", "50");
  await slider.focus();
  await page.keyboard.press("ArrowRight");
  expect(Number(await slider.getAttribute("aria-valuenow"))).toBeGreaterThan(50);
  await page.keyboard.press("Home");
  await expect(slider).toHaveAttribute("aria-valuenow", "0");

  const gallery = frame.getByRole("group", { name: "Lume table lamp photos" });
  // Duas fotos desde o refino de Terracotta e Cobalt (1.44.0): a terceira repetia outra tela.
  await expect(gallery.getByRole("button")).toHaveCount(2);
  await gallery.getByRole("button").first().click();
  const viewer = frame.getByRole("dialog");
  await expect(viewer.getByRole("img", { name: "Lume table lamp lit, with a wooden base and a linen shade" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(viewer).toHaveCount(0);

  await frame.getByRole("button", { name: "Care" }).click();
  await expect(frame.getByText(/^Dust with a dry cloth\./)).toBeVisible();

  await frame.getByRole("tab", { name: /^Reviews/ }).click();
  const panel = frame.getByRole("tabpanel");
  await expect(panel.getByRole("listitem")).toHaveCount(3);
  await expect(panel.locator("time").first()).toHaveText("12 de jan. de 2027");
  await expect(panel.locator("time").first()).toHaveAttribute("datetime", "2027-01-12");
});

test("product-page-01 cabe no celular sem rolagem lateral", async ({ page }) => {
  test.setTimeout(90000);
  await page.clock.setFixedTime(PREVIEW_NOW);
  const { block, frame } = await openTemplate(page, "product-page-01");
  await toPhone(page, block);
  const overflow = () => frame.locator("html").evaluate((el) => el.scrollWidth - el.clientWidth);
  expect(await overflow(), "detalhes").toBeLessThanOrEqual(0);
  await frame.getByRole("tab", { name: /^Reviews/ }).click();
  expect(await overflow(), "avaliações").toBeLessThanOrEqual(0);
});

for (const mode of ["light", "dark"] as const) {
  test(`product-page-01 sem violações do axe (${mode})`, async ({ page }) => {
    test.setTimeout(90000);
    await page.clock.setFixedTime(PREVIEW_NOW);
    const { block, frame } = await openTemplate(page, "product-page-01", mode);
    const inner = await innerFrame(block);
    expect(await axeViolations(inner), "detalhes").toEqual([]);
    await frame.getByRole("tab", { name: /^Reviews/ }).click();
    await frame.getByRole("button", { name: "Shipping and returns" }).click();
    expect(await axeViolations(inner), "avaliações").toEqual([]);
  });
}

// interação: UptimeBar
test("status-page-01: resumo do incidente e 90 dias por sistema, com dias sem dados e porcentagem em pt-BR", async ({ page }) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const { frame } = await openTemplate(page, "status-page-01");
  await expect(frame.getByRole("heading", { level: 1, name: "Service status" })).toBeVisible();
  await expect(frame.getByText("Updated 18 de dez. de 2026, 14:20")).toBeVisible();
  await expect(frame.getByTestId("status-summary")).toContainText("Partial incident: webhooks are delayed");
  await expect(frame.getByTestId("status-summary")).toContainText("4 of 5 systems are operating normally.");
  for (const id of ["api", "dashboard", "webhooks", "payments", "email"]) {
    await expect(frame.locator(`[data-component="${id}"] [role="gridcell"]`)).toHaveCount(90);
  }
  await expect(frame.locator(`[data-component="api"]`)).toContainText("99,99%");
  await expect(frame.locator(`[data-component="webhooks"] [role="gridcell"]`).last()).toHaveAttribute("data-status", "degraded");
  // E-mail começou a ser monitorado há 70 dias: os 20 primeiros dias ficam sem dados.
  await expect(frame.locator(`[data-component="email"] [role="gridcell"][data-status="nodata"]`)).toHaveCount(20);
  // Setas andam pelos dias; o nome do dia traz data e nota no idioma da página.
  const today = frame.locator(`[data-component="webhooks"] [role="gridcell"]`).last();
  await today.focus();
  await expect(today).toHaveAttribute("aria-label", /^18 de dez\. de 2026: .*Deliveries delayed by up to 15 minutes$/);
  await page.keyboard.press("Home");
  await expect(frame.locator(`[data-component="webhooks"] [role="gridcell"]`).first()).toBeFocused();
  expect(errors).toEqual([]);
});

// interação: EventTimeline
test("status-page-01: linha do tempo do incidente com dia e horas no fuso de São Paulo", async ({ page }) => {
  test.setTimeout(90000);
  const { frame } = await openTemplate(page, "status-page-01");
  const incident = frame.getByRole("region", { name: "Webhook deliveries delayed" });
  await expect(incident.getByRole("heading", { level: 3, name: "sexta-feira, 18 de dezembro" })).toBeVisible();
  await expect(incident.getByRole("listitem")).toHaveCount(3);
  await expect(incident.locator("time")).toHaveText(["14:20", "13:40", "13:05"]);
  await expect(incident.getByText("Fix deployed")).toBeVisible();
  await expect(incident.getByText("Investigating")).toBeVisible();
});

// interação: Input, Button
test("status-page-01: inscrição recusa e-mail inválido e confirma o válido sem enviar nada", async ({ page }) => {
  test.setTimeout(90000);
  const { frame } = await openTemplate(page, "status-page-01");
  const email = frame.getByRole("textbox", { name: "Email" });
  await email.fill("ana@exemplo");
  await frame.getByRole("button", { name: "Subscribe" }).click();
  await expect(email).toHaveAttribute("aria-invalid", "true");
  await expect(frame.getByText("Enter a valid email, like name@example.com.")).toBeVisible();
  await email.fill("ana@example.com");
  await expect(email).not.toHaveAttribute("aria-invalid", "true");
  await email.press("Enter");
  const status = frame.getByRole("status").filter({ hasText: "You're subscribed" });
  await expect(status).toContainText("We'll write to ana@example.com when something changes.");
  await expect(email).toHaveValue("");
});

test("status-page-01 cabe no celular sem rolagem lateral e a barra mostra 30 dias", async ({ page }) => {
  test.setTimeout(90000);
  const { block, frame } = await openTemplate(page, "status-page-01");
  await toPhone(page, block);
  await expect(frame.locator(`[data-component="api"] [role="gridcell"]`)).toHaveCount(30);
  const overflow = await frame.locator("html").evaluate((el) => el.scrollWidth - el.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

for (const mode of ["light", "dark"] as const) {
  test(`status-page-01 sem violações do axe (${mode})`, async ({ page }) => {
    test.setTimeout(90000);
    const { block, frame } = await openTemplate(page, "status-page-01", mode);
    const inner = await innerFrame(block);
    expect(await axeViolations(inner), "página").toEqual([]);
    await frame.getByRole("button", { name: "Subscribe" }).click();
    expect(await axeViolations(inner), "erro no e-mail").toEqual([]);
  });
}
