import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { axeSource } from "./support/axe";
// Fuso e idioma fixos: o relógio falso e a ordem mês/dia/ano do inglês dos EUA não mudam com a máquina.
test.use({ screenshot: "off", trace: "off", timezoneId: "America/Sao_Paulo", locale: "en-US" });
const story = (page: Page, id: string, mode = "light") =>
  page.goto(`/iframe.html?id=${id}&viewMode=story&globals=theme:refy;mode:${mode}`);
async function noAxeViolations(page: Page) {
  await page.addScriptTag({ content: axeSource });
  const violations = await page.evaluate(async () => {
    const result = await (window as unknown as { axe: { run: (el: Element, opts: object) => Promise<{ violations: { id: string; nodes: unknown[] }[] }> } }).axe.run(document.querySelector("#storybook-root")!, { resultTypes: ["violations"] });
    return result.violations.map((v) => `${v.id} (${v.nodes.length})`);
  });
  expect(violations).toEqual([]);
}
const NOW = new Date("2026-12-19T12:00:00-03:00");
const setHidden = (page: Page, hidden: boolean) =>
  page.evaluate((h) => {
    Object.defineProperty(document, "visibilityState", { configurable: true, get: () => (h ? "hidden" : "visible") });
    document.dispatchEvent(new Event("visibilitychange"));
  }, hidden);

for (const mode of ["light", "dark"]) {
  // interação: Timer
  test(`Timer: inicia, avisa por minuto, pausa com o que falta e axe (${mode})`, async ({ page }) => {
    await page.clock.install({ time: NOW });
    await story(page, "components-molecules-timer--padrao", mode);
    const timer = page.getByRole("timer");
    const status = page.getByRole("status");
    await expect(timer).toHaveAccessibleName("Focus, 25 minutes left");
    await expect(timer).toHaveText("25:00");
    await page.getByRole("button", { name: "Start" }).click();
    await expect(status).toHaveText("Focus started");
    await page.clock.runFor(61_000);
    await expect(timer).toHaveText("23:59");
    await expect(timer).toHaveAccessibleName("Focus, 24 minutes left");
    await expect(status).toHaveText("24 minutes left");
    await page.getByRole("button", { name: "Pause" }).click();
    await expect(status).toHaveText("Focus paused, 23 minutes and 59 seconds left");
    await page.clock.runFor(30_000);
    await expect(timer).toHaveText("23:59");
    await expect(page.getByRole("button", { name: "Resume" })).toBeVisible();
    await noAxeViolations(page);
  });

  // interação: DateInput
  test(`DateInput: três campos na ordem do idioma, pula sozinho, confere a data e axe (${mode})`, async ({ page }) => {
    await page.clock.install({ time: NOW });
    await story(page, "components-atoms-dateinput--padrao", mode);
    const group = page.getByRole("group", { name: "Date of birth" });
    const fields = group.getByRole("textbox");
    await expect(fields).toHaveCount(3);
    expect(await fields.evaluateAll((els) => els.map((el) => el.getAttribute("aria-label")))).toEqual(["Month", "Day", "Year"]);
    const output = page.getByTestId("valor");
    await group.getByRole("textbox", { name: "Month" }).click();
    // "2" não pode ter segundo dígito num mês: pula para o dia.
    await page.keyboard.type("2");
    await expect(group.getByRole("textbox", { name: "Day" })).toBeFocused();
    await page.keyboard.type("30");
    await expect(group.getByRole("textbox", { name: "Year" })).toBeFocused();
    await page.keyboard.type("200");
    // Ano pela metade ainda não é erro.
    await expect(page.getByText("This date does not exist")).toHaveCount(0);
    await page.keyboard.type("0");
    await expect(page.getByText("This date does not exist")).toBeVisible();
    await expect(output).toHaveText("—");
    await group.getByRole("textbox", { name: "Day" }).fill("29");
    await expect(output).toHaveText("2000-02-29");
    await expect(group.getByRole("textbox", { name: "Day" })).toHaveValue("29");
    // Apagar com o ano vazio volta para o campo anterior.
    await group.getByRole("textbox", { name: "Year" }).fill("");
    await expect(output).toHaveText("—");
    await expect(group.getByRole("textbox", { name: "Day" })).toHaveValue("29");
    await group.getByRole("textbox", { name: "Year" }).press("Backspace");
    await expect(group.getByRole("textbox", { name: "Day" })).toBeFocused();
    await expect(group.getByRole("textbox", { name: "Day" })).toHaveValue("2");
    // Colar a data inteira preenche os três campos; depois do máximo diz até quando vale.
    await group.getByRole("textbox", { name: "Month" }).focus();
    await page.evaluate(() => {
      const data = new DataTransfer();
      data.setData("text", "12/31/2010");
      document.activeElement!.dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }));
    });
    expect(await fields.evaluateAll((els) => els.map((el) => (el as HTMLInputElement).value))).toEqual(["12", "31", "2010"]);
    await expect(page.getByText("Enter a date on or before 12/19/2008")).toBeVisible();
    await expect(output).toHaveText("—");
    await noAxeViolations(page);
  });

  // interação: SignaturePad
  test(`SignaturePad: desenha com o ponteiro, desfaz, digita o nome e axe (${mode})`, async ({ page }) => {
    await story(page, "components-molecules-signaturepad--padrao", mode);
    const pad = page.getByRole("img", { name: /^Signature\./ });
    const submit = page.getByRole("button", { name: "Sign lease" });
    await expect(pad).toHaveAccessibleName("Signature. Empty");
    await expect(submit).toBeDisabled();
    const box = (await pad.boundingBox())!;
    await page.mouse.move(box.x + box.width * 0.15, box.y + box.height * 0.7);
    await page.mouse.down();
    for (const [x, y] of [[0.3, 0.4], [0.45, 0.7], [0.6, 0.4], [0.75, 0.65]]) await page.mouse.move(box.x + box.width * x, box.y + box.height * y, { steps: 4 });
    await page.mouse.up();
    await expect(pad).toHaveAccessibleName("Signature. Signed");
    await expect(page.getByRole("status").filter({ hasText: "Signature drawn" })).toHaveCount(1);
    await expect(submit).toBeEnabled();
    await page.getByRole("button", { name: "Undo" }).click();
    await expect(pad).toHaveAccessibleName("Signature. Empty");
    await expect(submit).toBeDisabled();
    await expect(page.getByText("Sign to continue")).toBeVisible();
    // Pelo teclado: escolher digitar o nome, que vira a assinatura.
    await page.getByRole("button", { name: "Type the name" }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("button", { name: "Type the name" })).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("textbox", { name: "Full name as signature" }).fill("Ana Souza");
    await expect(pad).toHaveAccessibleName("Signature. Signed as Ana Souza");
    await expect(submit).toBeEnabled();
    await submit.click();
    await expect(page.getByTestId("estado")).toHaveText("Lease signed");
    await noAxeViolations(page);
  });
}

test("Timer: com a aba escondida conta pelo relógio, e o cronômetro marca voltas", async ({ page }) => {
  await page.clock.install({ time: NOW });
  await story(page, "components-molecules-timer--cronometro");
  const timer = page.getByRole("timer");
  const status = page.getByRole("status");
  await page.getByRole("button", { name: "Start" }).click();
  await page.clock.runFor(3_000);
  await page.getByRole("button", { name: "Lap" }).click();
  await expect(status).toHaveText("Lap 1: 00:03");
  await setHidden(page, true);
  // Aba escondida: nada de tique, mas o tempo do relógio conta ao voltar.
  await page.clock.fastForward(5 * 60_000);
  await setHidden(page, false);
  await expect(timer).toHaveText("05:03");
  await expect(timer).toHaveAccessibleName("Workout, 5 minutes elapsed");
  await page.getByRole("button", { name: "Lap" }).click();
  await expect(page.getByRole("list", { name: "Laps" }).getByRole("listitem")).toHaveText([/Lap 2\s*05:00\s*05:03/, /Lap 1\s*00:03\s*00:03/]);
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(timer).toHaveText("00:00");
  await expect(status).toHaveText("Workout reset");
  await expect(page.getByRole("list", { name: "Laps" })).toHaveCount(0);
});

test("Timer: a contagem que acaba avisa uma vez e some o botão de iniciar", async ({ page }) => {
  await page.clock.install({ time: NOW });
  await story(page, "components-molecules-timer--ao-terminar");
  const timer = page.getByRole("timer");
  await expect(timer).toHaveText("00:05");
  // A contagem começa na montagem, um pouco depois do relógio instalado: o último tique cai depois dos 5 s.
  await page.clock.runFor(6_000);
  await expect(timer).toHaveAccessibleName("Tea: time is up");
  await expect(page.getByRole("status")).toHaveText("Tea: time is up");
  await expect(timer).toHaveText("00:00");
  await expect(page.getByRole("button", { name: /Start|Pause|Resume/ })).toHaveCount(0);
});

// interação: Input
test("Input copiável: Copiado visível e avisado por 2 s; a cobrança Pix cabe em 320 px", async ({ page }) => {
  await page.clock.install({ time: NOW });
  await page.setViewportSize({ width: 320, height: 720 });
  await story(page, "verification-pix-states--copia-e-cola");
  const field = page.getByRole("textbox", { name: "Pix copy and paste" });
  await expect(field).toHaveAttribute("readonly", "");
  await expect(field).toHaveValue(/^000201.*6304[0-9A-F]{4}$/);
  const copy = page.getByRole("button", { name: "Copy Pix copy and paste" });
  await copy.click();
  await expect(page.getByText("Copied", { exact: true }).first()).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: "Copied" })).toHaveCount(1);
  await page.clock.runFor(1_500);
  await copy.click();
  await page.clock.runFor(1_500);
  // Copiar de novo recomeçou os 2 s.
  await expect(page.getByRole("status").filter({ hasText: "Copied" })).toHaveCount(1);
  await page.clock.runFor(600);
  await expect(page.getByRole("status").filter({ hasText: "Copied" })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await noAxeViolations(page);
});

// interação: Timer
test("Timer grande: cada algarismo numa célula, o segundo que corre não move os outros, e as voltas ocupam a largura", async ({ page }) => {
  await page.clock.install({ time: NOW });
  await page.setViewportSize({ width: 1280, height: 900 });
  await story(page, "components-molecules-timer--tamanhos");
  const large = page.getByRole("timer").nth(2);
  const cells = large.locator("span > span");
  await expect(cells).toHaveCount(5);
  // "05:00": quatro algarismos, cada um na mesma célula estreita, e os dois-pontos fora dela.
  const widths = await cells.evaluateAll((els) => els.map((el) => [el.textContent, Math.round(el.getBoundingClientRect().width * 10) / 10]));
  const digitWidths = widths.filter(([t]) => /\d/.test(String(t))).map(([, w]) => w);
  expect(digitWidths).toHaveLength(4);
  expect(new Set(digitWidths).size).toBe(1);
  const lefts = async () => cells.evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().left)));
  await page.getByRole("button", { name: "Start" }).nth(2).click();
  const before = await lefts();
  await page.clock.runFor(1_000);
  await expect(large).toHaveText("04:59");
  expect(await lefts()).toEqual(before);

  // A lista de voltas não para mais em 24rem: ocupa a largura que o contêiner der.
  await story(page, "components-molecules-timer--cronometro");
  await page.getByRole("button", { name: "Start" }).click();
  await page.clock.runFor(5_000);
  await page.getByRole("button", { name: "Lap" }).click();
  const list = page.getByRole("list");
  await expect(list.getByRole("listitem")).toHaveCount(1);
  expect(await list.evaluate((el) => getComputedStyle(el).maxWidth)).toBe("none");
});
