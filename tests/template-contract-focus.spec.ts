import { test, expect, type Page } from "@playwright/test";
import { showPreview } from "./support/preview";
test.use({ screenshot: "off", trace: "off" });
const story = "/iframe.html?id=fundamentos-playground--blocks&viewMode=story&globals=theme:refy;mode:light";

// Abre o template na vitrine e devolve o documento do iframe. O texto do template fica em inglês,
// e o dos componentes (SignaturePad, datas) segue o idioma da vitrine, que é o português.
async function openTemplate(page: Page, id: string, width = 1280) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(story);
  const root = page.getByTestId("playground");
  await root.getByRole("navigation", { name: "Escolher template" }).locator(`[data-block-target="${id}"]`).click();
  const block = root.getByRole("region", { name: `Template: ${id}`, exact: true });
  const frame = block.locator("iframe").contentFrame();
  await expect(frame.locator("[data-refy-scope]")).toBeVisible({ timeout: 15000 });
  await showPreview(block);
  return frame;
}

// interação: Checkbox, SignaturePad, Button
test("contract-01: Assinar diz o que falta e, com leitura e assinatura, mostra o recibo", async ({ page }) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const frame = await openTemplate(page, "contract-01");
  // O texto inteiro rola dentro da caixa e é alcançável pelo teclado.
  const terms = frame.getByRole("region", { name: "Full terms" });
  await expect(terms).toHaveAttribute("tabindex", "0");
  expect(await terms.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);

  const sign = frame.getByRole("button", { name: "Sign lease" });
  await sign.click();
  await expect(frame.getByText("Confirm that you read the terms")).toBeVisible();
  await expect(frame.getByText("Signature missing")).toBeVisible();
  await expect(frame.getByRole("heading", { name: "Lease signed" })).toHaveCount(0);

  // O input nativo fica escondido sob o desenho da caixa: o clique vai no rótulo, como a pessoa faz.
  await frame.getByText("I read the full terms and agree to them").click();
  await expect(frame.getByRole("checkbox", { name: /I read the full terms/ })).toBeChecked();
  await frame.getByRole("button", { name: "Digitar o nome" }).click();
  await frame.getByRole("textbox", { name: "Nome completo como assinatura" }).fill("Rafael Moura");
  await sign.click();
  await expect(frame.getByText("Signature missing")).toHaveCount(0);
  await expect(frame.getByRole("heading", { name: "Lease signed" })).toBeVisible();
  await expect(frame.getByText(/Signed on 24 de dezembro de 2026/)).toBeVisible();
  await frame.getByRole("button", { name: "Back to the lease" }).click();
  await expect(frame.getByRole("heading", { name: "Sign lease" })).toBeVisible();
  expect(errors).toEqual([]);
});

// interação: Segmented, Timer, Button
test("focus-01: pular sem o timer correr não conta sessão e troca para a pausa; pular a pausa volta ao foco", async ({ page }) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const frame = await openTemplate(page, "focus-01");
  // Duas sessões já foram feitas hoje; pular sem o timer correr não soma uma terceira.
  await expect(frame.getByText("2 sessions today")).toBeVisible();
  await expect(frame.getByRole("radio", { name: "25 min" })).toBeChecked();

  await frame.getByRole("button", { name: "Skip to break" }).click();
  await expect(frame.getByText("2 sessions today")).toBeVisible();
  await expect(frame.getByRole("status").filter({ hasText: "Break of 5 min ready." })).toHaveCount(1);
  await expect(frame.getByRole("radio", { name: "Break" })).toBeChecked();
  await expect(frame.getByRole("radio", { name: "5 min" })).toBeChecked();
  await expect(frame.getByRole("radio", { name: "10 min" })).toBeVisible();

  await frame.getByRole("button", { name: "Skip break" }).click();
  await expect(frame.getByRole("radio", { name: "Focus" })).toBeChecked();
  await expect(frame.getByRole("radio", { name: "25 min" })).toBeChecked();
  await expect(frame.getByText("2 sessions today")).toBeVisible();
  expect(errors).toEqual([]);
});

test("focus-01: no celular a lista do dia fica embaixo do timer, sem rolagem lateral", async ({ page }) => {
  test.setTimeout(90000);
  const frame = await openTemplate(page, "focus-01");
  await page.getByRole("radiogroup", { name: "Largura da prévia", exact: true }).getByRole("radio", { name: "Celular", exact: true }).click();
  await page.waitForFunction((name) => {
    const region = [...document.querySelectorAll("section[aria-label]")].find((el) => el.getAttribute("aria-label") === name);
    const iframe = region?.querySelector("iframe");
    return !!iframe && Math.round(iframe.getBoundingClientRect().width) === 375;
  }, "Template: focus-01");
  const timer = await frame.getByRole("heading", { name: "Focus", exact: true }).boundingBox();
  const today = await frame.getByRole("heading", { name: "Today" }).boundingBox();
  expect(timer && today).toBeTruthy();
  expect(today!.y).toBeGreaterThan(timer!.y + 100);
  expect(await frame.locator("html").evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
});
