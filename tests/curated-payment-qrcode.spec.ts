import { test, expect } from "@playwright/test";
import type { Locator, Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
test.use({ screenshot: "off", trace: "off" });
const axe = readFileSync("node_modules/axe-core/axe.min.js", "utf8");
const story = (page: Page, id: string, mode = "light", args = "") =>
  page.goto(`/iframe.html?id=${id}&viewMode=story&globals=theme:refy;mode:${mode}${args ? `&args=${args}` : ""}`);
async function noAxeViolations(page: Page) {
  await page.addScriptTag({ content: axe });
  const violations = await page.evaluate(async () => {
    const result = await (window as unknown as { axe: { run: (el: Element, opts: object) => Promise<{ violations: { id: string; nodes: unknown[] }[] }> } }).axe.run(document.querySelector("#storybook-root")!, { resultTypes: ["violations"] });
    return result.violations.map((v) => `${v.id} (${v.nodes.length})`);
  });
  expect(violations).toEqual([]);
}

const FIXTURE = JSON.parse(readFileSync("tests/fixtures/qrcode-matrices.json", "utf8")).cases as Record<string, { version: number; level: string; mask: number; size: number; sha256: string; rows?: string[] }>;
const fixtureKey = (value: string, level: string) => `${level}:${value === PIX ? "PIX" : value.length > 80 ? `a×${value.length}` : value}`;

/**
 * Checks the drawn code without a reader, the same on every platform: rebuilds the module grid from
 * the SVG path, requires a 4-module quiet zone, and compares the grid with the reference matrix in
 * tests/fixtures/qrcode-matrices.json (version, level and SHA-256 of the rows). Where Chromium has
 * BarcodeDetector (macOS), it also reads the pixels back, icon included.
 */
async function checkDrawn(page: Page, img: Locator, value: string, readFrom: Locator = img) {
  const figure = img.locator("xpath=ancestor::figure");
  const level = (await figure.getAttribute("data-level"))!;
  const ref = FIXTURE[fixtureKey(value, level)];
  expect(ref, `referência para ${fixtureKey(value, level).slice(0, 40)}`).toBeTruthy();
  expect(Number(await figure.getAttribute("data-version"))).toBe(ref.version);
  const drawn = await img.evaluate((svg) => ({ box: svg.getAttribute("viewBox"), d: svg.querySelector("path")!.getAttribute("d")! }));
  const box = Number(drawn.box!.split(" ")[2]);
  const quiet = (box - ref.size) / 2;
  expect(quiet).toBe(4);
  const grid = Array.from({ length: ref.size }, () => new Array<string>(ref.size).fill("0"));
  for (const [, x, y, w] of drawn.d.matchAll(/M(\d+) (\d+)h(\d+)v1h-\d+z/g)) {
    const [cx, cy, cw] = [Number(x) - quiet, Number(y) - quiet, Number(w)];
    // Nenhum módulo escuro na zona de silêncio.
    expect(cx >= 0 && cy >= 0 && cx + cw <= ref.size && cy < ref.size).toBe(true);
    for (let i = 0; i < cw; i++) grid[cy][cx + i] = "1";
  }
  const rows = grid.map((r) => r.join(""));
  if (ref.rows) expect(rows).toEqual(ref.rows);
  expect(createHash("sha256").update(rows.join("\n")).digest("hex")).toBe(ref.sha256);
  const read = await decode(page, readFrom);
  if (read) expect(read).toEqual([value]);
}

/** Reads the pixels back with Chromium's BarcodeDetector; null where the platform has none (Linux). */
async function decode(page: Page, target: Locator): Promise<string[] | null> {
  if (!(await page.evaluate(() => "BarcodeDetector" in window))) return null;
  const png = await target.screenshot({ animations: "disabled" });
  return page.evaluate(async (b64) => {
    const Detector = (window as unknown as { BarcodeDetector: new (o: object) => { detect: (s: ImageBitmap) => Promise<{ rawValue: string }[]> } }).BarcodeDetector;
    const blob = await (await fetch(`data:image/png;base64,${b64}`)).blob();
    const found = await new Detector({ formats: ["qr_code"] }).detect(await createImageBitmap(blob));
    return found.map((f) => f.rawValue);
  }, png.toString("base64"));
}

const PIX = /const PIX = "([^"]+)"/.exec(readFileSync("src/components/QRCode/QRCode.stories.tsx", "utf8"))![1];

for (const mode of ["light", "dark"]) {
  // interação: QRCode
  test(`QRCode: o código desenhado bate com a matriz de referência e lê de volta, com ícone e UTF-8 (${mode})`, async ({ page }) => {
    const cases: Array<[string, string, string]> = [
      ["components-atoms-qrcode--padrao", "QR code that opens refy.design", "https://refy.design"],
      ["components-atoms-qrcode--pix", "Pix QR code to pay R$ 10.00 to Loja Exemplo", PIX],
      ["components-atoms-qrcode--ingresso", "Ticket QR code for seat A14", "TICKET · Seat A14 · São Paulo · 2026-12-20 · 7F3K9Q"],
      ["components-atoms-qrcode--login", "QR code to sign in on your phone", "https://refy.design/login?code=K7P2-Q9XM"],
    ];
    for (const [id, name, value] of cases) {
      await story(page, id, mode);
      const img = page.getByRole("img", { name });
      await expect(img).toBeVisible();
      // O quadro inclui o ícone central quando há: a leitura é da imagem como a pessoa vê.
      await checkDrawn(page, img, value, img.locator(".."));
    }
    // Módulos escuros sobre placa clara mesmo no tema escuro.
    const fills = await page.getByRole("img").first().evaluate((svg) => [...svg.children].map((el) => getComputedStyle(el).fill));
    expect(fills).toEqual(["rgb(255, 255, 255)", "rgb(0, 0, 0)"]);
    await noAxeViolations(page);
  });
}

test("QRCode: os quatro níveis de correção batem com a referência e leem; o ícone força o nível H", async ({ page }) => {
  await story(page, "components-atoms-qrcode--niveis");
  for (const level of ["L", "M", "Q", "H"]) {
    const img = page.getByRole("img", { name: `QR code at level ${level}` });
    await expect(img.locator("xpath=ancestor::figure")).toHaveAttribute("data-level", level);
    await checkDrawn(page, img, "https://refy.design/docs/components/qrcode");
  }
  await story(page, "components-atoms-qrcode--ingresso");
  await expect(page.locator("figure")).toHaveAttribute("data-level", "H");
});

test("QRCode: conteúdo longo sobe de versão (10+ e perto da 25), bate com a referência e continua lendo", async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 1000 });
  for (const [length, level, min] of [[200, "M", 10], [990, "M", 25], [1200, "L", 24]] as const) {
    const value = "a".repeat(length);
    await story(page, "components-atoms-qrcode--padrao", "light", `value:${value};level:${level};size:700;label:Long`);
    const figure = page.locator("figure");
    const version = Number(await figure.getAttribute("data-version"));
    expect(version).toBeGreaterThanOrEqual(min);
    expect(version).toBeLessThanOrEqual(25);
    await checkDrawn(page, page.getByRole("img", { name: "Long" }), value);
  }
  // Além da capacidade da versão 25, avisa em vez de quebrar.
  await story(page, "components-atoms-qrcode--padrao", "light", `value:${"a".repeat(1300)};level:H`);
  await expect(page.getByRole("alert")).toHaveText("This content is too long for a QR code.");
});

// interação: PaymentCardInput
test("PaymentCardInput: formata pela bandeira, avança sozinho e o Backspace volta", async ({ page }) => {
  await story(page, "components-molecules-paymentcardinput--checkout");
  const group = page.getByRole("group", { name: "Pay by card" });
  const number = group.getByRole("textbox", { name: "Card number" });
  const expiry = group.getByRole("textbox", { name: "Expiry date" });
  const cvc = group.getByRole("textbox", { name: "Security code" });
  const name = group.getByRole("textbox", { name: "Name on card" });
  await expect(number).toHaveAttribute("autocomplete", "cc-number");
  await expect(number).toHaveAttribute("inputmode", "numeric");
  await expect(expiry).toHaveAttribute("autocomplete", "cc-exp");
  await expect(cvc).toHaveAttribute("autocomplete", "cc-csc");
  await expect(name).toHaveAttribute("autocomplete", "cc-name");
  // Nada vai num POST de formulário: os campos não têm name.
  expect(await group.locator("input[name]").count()).toBe(0);

  await number.click();
  await page.keyboard.type("4242424242424242");
  await expect(number).toHaveValue("4242 4242 4242 4242");
  await expect(page.locator("fieldset")).toHaveAttribute("data-brand", "visa");
  await expect(expiry).toBeFocused();
  await page.keyboard.type("1230");
  await expect(expiry).toHaveValue("12/30");
  await expect(cvc).toBeFocused();
  await page.keyboard.type("123");
  await expect(name).toBeFocused();
  await expect(page.getByText("Complete: no")).toBeVisible();
  await page.keyboard.type("Ana Souza");
  await expect(page.getByText("Brand: visa · Complete: yes")).toBeVisible();

  // Backspace num campo vazio volta ao anterior, com o cursor no fim.
  await name.fill("");
  await page.keyboard.press("Backspace");
  await expect(cvc).toBeFocused();
  await cvc.fill("");
  await page.keyboard.press("Backspace");
  await expect(expiry).toBeFocused();
  await page.keyboard.press("Backspace");
  await expect(expiry).toHaveValue("12/3");
  // Código e nome esvaziados e deixados para trás agora mostram o erro; número e validade, não.
  await expect(group.getByText("The security code is incomplete.")).toBeVisible();
  await expect(group.getByText("Enter the name as printed on the card.")).toBeVisible();
  await expect(group.getByText(/card number|has expired/)).toHaveCount(0);
});

test("PaymentCardInput: Amex em 4-6-5 com código de 4 dígitos; Mastercard reconhecida", async ({ page }) => {
  await story(page, "components-molecules-paymentcardinput--padrao");
  const number = page.getByRole("textbox", { name: "Card number" });
  await number.click();
  await page.keyboard.type("378282246310005");
  await expect(number).toHaveValue("3782 822463 10005");
  await expect(page.locator("fieldset")).toHaveAttribute("data-brand", "amex");
  await expect(page.getByRole("textbox", { name: "Security code" })).toHaveAttribute("maxlength", "4");
  await expect(number).toHaveAccessibleDescription(/Card brand: American Express/);
  await number.fill("5555555555554444");
  await expect(number).toHaveValue("5555 5555 5555 4444");
  await expect(page.locator("fieldset")).toHaveAttribute("data-brand", "mastercard");
  // Editar no meio mantém o cursor depois do dígito digitado.
  await number.fill("4242424242");
  await number.evaluate((el: HTMLInputElement) => el.setSelectionRange(2, 2));
  await page.keyboard.type("9");
  await expect(number).toHaveValue("4294 2424 242");
  expect(await number.evaluate((el: HTMLInputElement) => el.selectionStart)).toBe(3);
});

test("PaymentCardInput: erros só depois de sair do campo (incompleto, Luhn, vencido)", async ({ page }) => {
  await story(page, "components-molecules-paymentcardinput--padrao");
  const number = page.getByRole("textbox", { name: "Card number" });
  const expiry = page.getByRole("textbox", { name: "Expiry date" });
  await number.click();
  await page.keyboard.type("4242424242424241");
  // Luhn falhou: o foco fica no número para corrigir, e ainda sem mensagem.
  await expect(number).toBeFocused();
  await expect(page.getByText("The card number is invalid.")).toHaveCount(0);
  await expect(number).not.toHaveAttribute("aria-invalid", "true");
  await page.keyboard.press("Tab");
  await expect(page.getByText("The card number is invalid.")).toBeVisible();
  await expect(number).toHaveAttribute("aria-invalid", "true");
  await expect(number).toHaveAccessibleDescription(/The card number is invalid\./);
  await expect(expiry).toBeFocused();
  await page.keyboard.type("0120");
  await page.keyboard.press("Tab");
  await expect(page.getByText("The card has expired.")).toBeVisible();
  await page.getByRole("textbox", { name: "Security code" }).press("Tab");
  await expect(page.getByText("The security code is incomplete.")).toBeVisible();
});

test("PaymentCardInput: uma linha quando largo, empilhado quando estreito", async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 800 });
  const y = (page: Page, name: string) => page.getByRole("textbox", { name }).evaluate((el) => Math.round(el.getBoundingClientRect().y));
  await story(page, "components-molecules-paymentcardinput--padrao");
  expect(await y(page, "Expiry date")).toBe(await y(page, "Card number"));
  expect(await y(page, "Security code")).toBe(await y(page, "Card number"));
  await story(page, "components-molecules-paymentcardinput--estreito");
  expect(await y(page, "Expiry date")).toBeGreaterThan(await y(page, "Card number"));
  expect(await y(page, "Security code")).toBe(await y(page, "Expiry date"));
  // Alvos de toque de pelo menos 24 px.
  for (const name of ["Card number", "Expiry date", "Security code", "Name on card"]) {
    const box = (await page.getByRole("textbox", { name }).boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(24);
  }
});

for (const mode of ["light", "dark"]) {
  test(`PaymentCardInput: axe sem violações com erro e desligado (${mode})`, async ({ page }) => {
    await story(page, "components-molecules-paymentcardinput--recusado", mode);
    await expect(page.getByRole("group", { name: "Card details" })).toBeVisible();
    await expect(page.getByRole("textbox", { name: "Card number" })).toHaveAccessibleDescription(/Card declined/);
    await page.getByRole("textbox", { name: "Card number" }).focus();
    await page.keyboard.press("Tab");
    await noAxeViolations(page);
    await story(page, "components-molecules-paymentcardinput--desligado", mode);
    await expect(page.getByRole("textbox", { name: "Card number" })).toBeDisabled();
    await noAxeViolations(page);
  });
}
