import { test, expect, type Frame, type Page } from "@playwright/test";
import { axeSource } from "./support/axe";
import { showPreview } from "./support/preview";
test.use({ screenshot: "off", trace: "off" });
const story = `/iframe.html?id=fundamentos-playground--blocks&viewMode=story&globals=theme:refy;mode:light`;

// Abre o checkout-01 na vitrine. Os textos do template ficam em inglês; as mensagens dos componentes
// e os valores em reais seguem o idioma do navegador (pt-BR nos testes). Só cartão de teste público.
async function openCheckout(page: Page) {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(story);
  const root = page.getByTestId("playground");
  await root.getByRole("navigation", { name: "Escolher template" }).locator(`[data-block-target="checkout-01"]`).click();
  const block = root.getByRole("region", { name: "Template: checkout-01", exact: true });
  const frame = block.locator("iframe").contentFrame();
  await expect(frame.locator("[data-refy-scope]")).toBeVisible({ timeout: 15000 });
  // Prévia inteira na tela: ver tests/support/preview.ts.
  await showPreview(block);
  return { block, frame };
}

// interação: NumberInput
test("checkout-01: quantidade muda subtotal e total em reais no formato pt-BR", async ({ page }) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const { frame } = await openCheckout(page);
  const total = frame.getByTestId("checkout-total");
  // 189,90 + 2 × 59,00 + 74,50 + frete 19,90
  await expect(total).toHaveText(/^R\$\s402,30$/);
  await frame.getByRole("button", { name: /Pay R\$\s402,30/ }).waitFor();
  const mug = frame.getByRole("spinbutton", { name: "Quantity of Stoneware mug" });
  await mug.focus();
  await page.keyboard.press("ArrowUp");
  await expect(mug).toHaveValue("3");
  await expect(total).toHaveText(/^R\$\s461,30$/);
  await expect(frame.getByText(/^R\$\s177,00$/)).toBeVisible();
  await expect(frame.getByRole("button", { name: /Pay R\$\s461,30/ })).toBeVisible();
  // O mínimo é 1: Home leva ao limite e não zera a linha.
  await page.keyboard.press("Home");
  await expect(mug).toHaveValue("1");
  await expect(total).toHaveText(/^R\$\s343,30$/);
  expect(errors).toEqual([]);
});

// interação: PaymentCardInput
test("checkout-01: cartão de teste habilita Pagar e a confirmação recebe o foco", async ({ page }) => {
  test.setTimeout(90000);
  const { frame } = await openCheckout(page);
  const pay = frame.getByRole("button", { name: /Pay R\$/ });
  await expect(pay).toBeDisabled();
  await frame.getByRole("textbox", { name: "Número do cartão" }).pressSequentially("4242424242424242");
  await expect(pay).toBeDisabled();
  await frame.getByRole("textbox", { name: "Validade" }).pressSequentially("1230");
  await frame.getByRole("textbox", { name: "Código de segurança" }).pressSequentially("123");
  await expect(pay).toBeEnabled();
  // Ir ao Pix e voltar mantém o cartão preenchido e o botão habilitado.
  const method = frame.getByRole("radiogroup", { name: "Payment method" });
  await method.getByRole("radio", { name: "Pix" }).click();
  await method.getByRole("radio", { name: "Card" }).click();
  await expect(frame.getByRole("textbox", { name: "Número do cartão" })).toHaveValue("4242 4242 4242 4242");
  await expect(pay).toBeEnabled();
  await pay.click();
  const done = frame.getByRole("heading", { level: 2, name: "Payment confirmed" });
  await expect(done).toBeFocused();
  await expect(frame.getByText(/^R\$\s402,30 paid by card\.$/)).toBeVisible();
  // Voltar remonta o cartão vazio: Pagar volta a ficar desabilitado e o foco vai ao título.
  await frame.getByRole("button", { name: "Back to checkout" }).click();
  await expect(frame.getByRole("heading", { level: 2, name: "Payment" })).toBeFocused();
  await expect(frame.getByRole("textbox", { name: "Número do cartão" })).toHaveValue("");
  await expect(frame.getByRole("button", { name: /Pay R\$/ })).toBeDisabled();
});

// interação: QRCode, Segmented
test("checkout-01: Pix mostra QR com nome acessível, copiar avisa e Já paguei confirma", async ({ page, context }) => {
  test.setTimeout(90000);
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const { frame } = await openCheckout(page);
  await frame.getByRole("radiogroup", { name: "Payment method" }).getByRole("radio", { name: "Pix" }).click();
  const qr = frame.getByRole("img", { name: /^Pix QR code to pay R\$\s402,30 to Casa Lume$/ });
  await expect(qr).toBeVisible();
  const code = (await frame.locator("code").innerText()).trim();
  // BR Code com chave fictícia, valor igual ao total e CRC16 no fim.
  expect(code).toMatch(/^000201.*pix@example\.com.*5406402\.30.*6304[0-9A-F]{4}$/);
  await expect(frame.getByText("The code expires in 30 minutes.")).toBeVisible();
  await frame.getByRole("button", { name: "Copy code" }).click();
  await expect(frame.getByText("Pix code copied")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(code);
  const paid = frame.getByRole("button", { name: "I've paid" });
  await expect(paid).toBeEnabled();
  await paid.click();
  await expect(frame.getByRole("heading", { level: 2, name: "Payment confirmed" })).toBeFocused();
  await expect(frame.getByText(/^R\$\s402,30 paid with Pix\.$/)).toBeVisible();
});

test("checkout-01 cabe no celular sem rolagem lateral, com cartão e com Pix", async ({ page }) => {
  test.setTimeout(90000);
  const { block, frame } = await openCheckout(page);
  await page.getByRole("radiogroup", { name: "Largura da prévia", exact: true }).getByRole("radio", { name: "Celular", exact: true }).click();
  await expect.poll(() => block.locator("iframe").evaluate((el) => Math.round(el.getBoundingClientRect().width))).toBe(375);
  const overflow = () => frame.locator("html").evaluate((el) => el.scrollWidth - el.clientWidth);
  expect(await overflow(), "cartão").toBeLessThanOrEqual(0);
  await frame.getByRole("radiogroup", { name: "Payment method" }).getByRole("radio", { name: "Pix" }).click();
  await expect(frame.getByRole("img", { name: /^Pix QR code/ })).toBeVisible();
  expect(await overflow(), "Pix").toBeLessThanOrEqual(0);
});

async function axeViolations(frame: Frame) {
  await frame.addScriptTag({ content: axeSource });
  return frame.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (context: Element, options: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    const result = await axe.run(document.body, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] } });
    return result.violations.map((v) => ({ id: v.id, targets: v.nodes.map((n) => n.target) }));
  });
}

test("checkout-01 sem violações do axe no cartão e no Pix", async ({ page }) => {
  test.setTimeout(90000);
  const { block, frame } = await openCheckout(page);
  const handle = await block.locator("iframe").elementHandle();
  const inner = await handle!.contentFrame();
  expect(await axeViolations(inner!), "cartão").toEqual([]);
  await frame.getByRole("radiogroup", { name: "Payment method" }).getByRole("radio", { name: "Pix" }).click();
  await expect(frame.getByRole("img", { name: /^Pix QR code/ })).toBeVisible();
  expect(await axeViolations(inner!), "Pix").toEqual([]);
});
