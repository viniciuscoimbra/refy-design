import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { computeInstallments, quoteInstallment } from "../src/components/InstallmentPicker/installments";
import { axeSource } from "./support/axe";
test.use({ screenshot: "off", trace: "off" });
const axe = axeSource;
const story = (page: Page, id: string, mode = "light") =>
  page.goto(`/iframe.html?id=${id}&viewMode=story&globals=theme:refy;mode:${mode}`);
async function noAxeViolations(page: Page) {
  await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => undefined))));
  await page.addScriptTag({ content: axe });
  const violations = await page.evaluate(async () => {
    const result = await (window as unknown as { axe: { run: (el: Element, opts: object) => Promise<{ violations: { id: string; nodes: unknown[] }[] }> } }).axe.run(document.querySelector("#storybook-root")!, { resultTypes: ["violations"] });
    return result.violations.map((v) => `${v.id} (${v.nodes.length})`);
  });
  expect(violations).toEqual([]);
}
/** Contraste WCAG entre duas cores `rgb()` calculadas pelo navegador. */
const contrast = (a: string, b: string) => {
  const lum = (c: string) => {
    const [r, g, bl] = c.match(/[\d.]+/g)!.slice(0, 3).map((n) => {
      const v = Number(n) / 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
/** O pt-BR separa "R$" do número com espaço inseparável: normaliza antes de comparar. */
const plain = (text: string | null) => (text ?? "").replace(/\s/g, " ");

test.describe("computeInstallments (função pura)", () => {
  test("sem juros: parcela arredondada para baixo, resto na 1ª, total exato", () => {
    expect(quoteInstallment(100, 3)).toEqual({ count: 3, amount: 33.33, firstAmount: 33.34, total: 100, rate: 0 });
    expect(quoteInstallment(499, 12)).toEqual({ count: 12, amount: 41.58, firstAmount: 41.62, total: 499, rate: 0 });
    expect(quoteInstallment(499, 4)).toEqual({ count: 4, amount: 124.75, total: 499, rate: 0 });
    expect(quoteInstallment(499, 1, 0.05)).toEqual({ count: 1, amount: 499, total: 499, rate: 0 });
    // Em todos os casos o total bate com as parcelas, em centavos inteiros.
    for (const q of computeInstallments({ amount: 1234.56, interestFreeUpTo: 12 }))
      expect(Math.round(q.amount * 100) * (q.count - 1) + Math.round((q.firstAmount ?? q.amount) * 100)).toBe(Math.round(q.total * 100));
  });
  test("com juros: tabela Price arredondada ao centavo, total = parcela × n", () => {
    expect(quoteInstallment(1000, 10, 0.0199)).toEqual({ count: 10, amount: 111.27, total: 1112.7, rate: 0.0199 });
    const plan = computeInstallments({ amount: 499, monthlyRate: 0.0199, interestFreeUpTo: 6 });
    expect(plan).toHaveLength(12);
    expect(plan.slice(0, 6).every((q) => q.rate === 0 && q.total === 499)).toBe(true);
    expect(plan[6]).toEqual({ count: 7, amount: 77.07, total: 539.49, rate: 0.0199 });
    expect(plan[11]).toEqual({ count: 12, amount: 47.16, total: 565.92, rate: 0.0199 });
    for (const q of plan.slice(6)) expect(Math.round(q.amount * 100) * q.count).toBe(Math.round(q.total * 100));
  });
  test("parcela mínima, máximo e valor vazio", () => {
    expect(computeInstallments({ amount: 240, interestFreeUpTo: 10, maxInstallments: 10, minInstallmentAmount: 50 }).map((q) => q.count)).toEqual([1, 2, 3, 4]);
    expect(computeInstallments({ amount: 30, maxInstallments: 6, minInstallmentAmount: 50 }).map((q) => q.count)).toEqual([1]);
    expect(computeInstallments({ amount: 0 })).toEqual([]);
    expect(computeInstallments({ amount: 100, maxInstallments: 3 })).toHaveLength(3);
  });
});

for (const mode of ["light", "dark"]) {
  // interação: InstallmentPicker
  test(`InstallmentPicker: radiogroup com nome, uma parada de Tab, setas escolhem, "sem juros" em texto com contraste e axe (${mode})`, async ({ page }) => {
    await story(page, "components-molecules-installmentpicker--padrao", mode);
    const group = page.getByRole("radiogroup", { name: "Pay in installments" });
    await expect(group).toBeVisible();
    const radios = group.getByRole("radio");
    await expect(radios).toHaveCount(12);
    // Nome falado completo: parcela, juros, total (e a 1ª parcela quando ela leva o resto).
    await expect(group.getByRole("radio", { name: "1x of R$499.00, interest-free, Total R$499.00" })).toBeChecked();
    await expect(group.getByRole("radio", { name: "6x of R$83.16, interest-free, Total R$499.00, first installment R$83.20" })).toBeVisible();
    await expect(group.getByRole("radio", { name: "12x of R$47.16, with interest, 1.99% a month, Total R$565.92" })).toBeVisible();
    // Uma parada de Tab: o foco entra na opção marcada e o próximo Tab sai do grupo.
    await page.keyboard.press("Tab");
    await expect(radios.nth(0)).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(radios.nth(1)).toBeFocused();
    await expect(radios.nth(1)).toBeChecked();
    await page.keyboard.press("ArrowUp");
    await expect(radios.nth(0)).toBeChecked();
    await page.keyboard.press("Tab");
    expect(await radios.evaluateAll((els) => els.includes(document.activeElement as HTMLInputElement))).toBe(false);
    // Foco visível no cartão da opção.
    await radios.nth(0).focus();
    await page.keyboard.press("ArrowDown");
    const outline = await radios.nth(1).evaluate((el) => getComputedStyle(el.closest("label")!).outlineStyle);
    expect(outline).not.toBe("none");
    // "Sem juros" é texto (não só cor) e passa 4,5:1.
    const badge = group.getByText("interest-free", { exact: true }).first();
    await expect(badge).toBeVisible();
    const [fg, bg] = await badge.evaluate((el) => { const cs = getComputedStyle(el); return [cs.color, cs.backgroundColor]; });
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5);
    // Alvo de toque: cada cartão tem pelo menos 44 px de altura.
    for (const label of await group.locator("label").all()) expect((await label.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await noAxeViolations(page);
  });
}

// interação: InstallmentPicker
test("InstallmentPicker: clique escolhe, opção desligada não, opções prontas em dólar com total informado", async ({ page }) => {
  await story(page, "components-molecules-installmentpicker--opcoes-prontas");
  const group = page.getByRole("radiogroup", { name: "Monthly payments" });
  await expect(group.getByRole("radio")).toHaveCount(5);
  await expect(group.getByRole("radio", { name: "3x of $400.00, interest-free, Total $1,200.00" })).toBeChecked();
  await group.locator("label", { hasText: "12x of $108.50" }).click();
  await expect(group.getByRole("radio", { name: "12x of $108.50, with interest, 1.49% a month, Total $1,302.00" })).toBeChecked();
  await expect(group.getByRole("radio", { name: /^24x of \$58\.20/ })).toBeDisabled();
  await noAxeViolations(page);

  await story(page, "components-molecules-installmentpicker--controlado");
  const controlled = page.getByRole("radiogroup", { name: "Installments" });
  await expect(page.getByRole("status")).toHaveText("Chosen: 10 installments");
  await controlled.getByRole("radio", { name: /^3x of/ }).check();
  await expect(page.getByRole("status")).toHaveText("Chosen: 3 installments");
});

// interação: InstallmentPicker
test("InstallmentPicker: no locale pt-BR fala \"6x de R$ 83,16, sem juros\", parcela mínima corta opções e modo compacto é um select", async ({ page }) => {
  await story(page, "components-molecules-installmentpicker--localizado");
  const group = page.getByRole("radiogroup", { name: "Parcelamento" });
  await expect(group.getByRole("radio")).toHaveCount(12);
  const names = (await group.getByRole("radio").evaluateAll((els) => els.map((el) => el.getAttribute("aria-label")))).map(plain);
  expect(names[5]).toBe("6x de R$ 83,16, sem juros, Total R$ 499,00, 1ª parcela R$ 83,20");
  expect(names[11]).toBe("12x de R$ 47,16, com juros, 1,99% ao mês, Total R$ 565,92");
  expect(plain(await group.locator("label").nth(11).innerText())).toContain("12x de R$ 47,16");
  await noAxeViolations(page);

  await story(page, "components-molecules-installmentpicker--parcela-minima");
  const minimum = page.getByRole("radiogroup", { name: "Pay in installments" });
  await expect(minimum.getByRole("radio")).toHaveCount(4);
  expect(await minimum.getByRole("radio").evaluateAll((els) => els.some((el) => (el as HTMLInputElement).checked))).toBe(false);

  await story(page, "components-molecules-installmentpicker--compacto");
  const select = page.getByRole("combobox", { name: "Pay in installments" });
  await expect(select).toHaveValue("6");
  await expect(select.locator("option")).toHaveCount(12);
  await select.focus();
  await select.selectOption("12");
  await expect(select).toHaveValue("12");
  expect(await select.locator("option:checked").textContent()).toBe("12x of R$47.16 · with interest (1.99% a month) · Total R$565.92");
  await noAxeViolations(page);
});

for (const mode of ["light", "dark"]) {
  // interação: MiniPlayer
  test(`MiniPlayer: região com nome, Tab por anterior, tocar, próxima e abrir, faixa nova anunciada, alvos de 44 px e axe (${mode})`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 760 });
    await story(page, "components-organisms-miniplayer--padrao", mode);
    const player = page.getByRole("region", { name: "Player" });
    await expect(player).toBeVisible();
    await expect(player.getByText("Four tones", { exact: true })).toBeVisible();
    await expect(player.getByText("Sound check", { exact: true })).toBeVisible();
    const live = player.locator("[aria-live='polite']");
    // A região viva nasce vazia: nada é anunciado na montagem.
    await expect(live).toHaveText("");
    const progress = player.getByRole("progressbar", { name: "Playback position" });
    await expect(progress).toHaveAttribute("aria-valuetext", "0:00 of 0:10");
    const order = ["Previous track", "Play Four tones", "Next track", "Open player: Four tones"];
    await player.getByRole("button", { name: order[0] }).focus();
    for (const name of order.slice(1)) {
      await page.keyboard.press("Tab");
      await expect(player.getByRole("button", { name })).toBeFocused();
    }
    expect(await player.getByRole("button", { name: order[3] }).evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe("none");
    for (const button of await player.getByRole("button").all()) {
      const box = (await button.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
    }
    // Próxima pelo teclado: troca a faixa e anuncia.
    await player.getByRole("button", { name: "Next track" }).focus();
    await page.keyboard.press("Enter");
    await expect(player.getByText("Morning on the coast", { exact: true })).toBeVisible();
    await expect(live).toHaveText("Now playing: Morning on the coast, Field recordings");
    await expect(progress).toHaveAttribute("aria-valuetext", "0:00 of 3:34");
    await page.keyboard.press("Space");
    await expect(player.getByText("High plateau", { exact: true })).toBeVisible();
    await expect(live).toHaveText("Now playing: High plateau, Field recordings");
    await player.getByRole("button", { name: "Previous track" }).click();
    await expect(live).toHaveText("Now playing: Morning on the coast, Field recordings");
    // Abrir o player inteiro chama onExpand (a história troca o título da tela).
    await player.getByRole("button", { name: "Open player: Morning on the coast" }).press("Enter");
    await expect(page.getByRole("heading", { name: "Now playing" })).toBeVisible();
    expect(await player.evaluate((el) => getComputedStyle(el).position)).toBe("sticky");
    await noAxeViolations(page);
  });
}

// interação: MiniPlayer
test("MiniPlayer: tocar e pausar trocam o nome do botão; posição informada pelo app; sem fila só há tocar", async ({ page }) => {
  await story(page, "components-organisms-miniplayer--simples");
  const player = page.getByRole("region", { name: "Player" });
  await expect(player.getByRole("button")).toHaveCount(1);
  const play = player.getByRole("button", { name: "Play Voice note" });
  await play.focus();
  await page.keyboard.press("Enter");
  await expect(player.getByRole("button", { name: "Pause Voice note" })).toBeFocused();
  await page.keyboard.press("Space");
  await expect(player.getByRole("button", { name: "Play Voice note" })).toBeFocused();
  await noAxeViolations(page);

  await story(page, "components-organisms-miniplayer--posicao-externa");
  const external = page.getByRole("region", { name: "Player" });
  await expect(external.getByRole("button", { name: "Pause Morning on the coast" })).toBeVisible();
  const progress = external.getByRole("progressbar", { name: "Playback position" });
  await expect(progress).toHaveAttribute("aria-valuetext", "1:36 of 3:34");
  await expect(progress).toHaveAttribute("aria-valuenow", "96");
  await noAxeViolations(page);
});

// interação: MiniPlayer
test("MiniPlayer acima do BottomNav: não cobre a barra, encosta nela e soma a altura do BottomNav", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 760 });
  await story(page, "components-organisms-miniplayer--com-bottom-nav");
  const player = page.getByRole("region", { name: "Player" });
  const nav = page.getByRole("navigation", { name: "Main" });
  await expect(player).toBeVisible();
  await expect(nav).toBeVisible();
  const p = (await player.boundingBox())!;
  const n = (await nav.boundingBox())!;
  // A base do player fica sobre o topo da barra, sem sobrepor (tolerância de meio pixel).
  expect(p.y + p.height).toBeLessThanOrEqual(n.y + 0.5);
  expect(n.y - (p.y + p.height)).toBeLessThan(2);
  // Rolar o conteúdo não muda isso: os dois seguem presos ao pé da área de rolagem.
  await page.locator("#storybook-root div").first().evaluate((el) => { el.scrollTop = el.scrollHeight; });
  const p2 = (await player.boundingBox())!;
  const n2 = (await nav.boundingBox())!;
  expect(p2.y + p2.height).toBeLessThanOrEqual(n2.y + 0.5);
  // Tab passa do player para a barra, na ordem visual.
  await player.getByRole("button", { name: "Open player: Four tones" }).focus();
  await page.keyboard.press("Tab");
  await expect(nav.getByRole("button", { name: "Home" })).toBeFocused();
  await noAxeViolations(page);
});
