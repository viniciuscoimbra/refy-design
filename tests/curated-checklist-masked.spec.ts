import { test, expect } from "@playwright/test";
import type { Locator, Page } from "@playwright/test";
import { axeSource } from "./support/axe";
import { settled } from "./support/settled";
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
/** Cor do texto contra o primeiro fundo opaco subindo a árvore. */
const textContrast = (locator: Locator) =>
  locator.evaluate((el) => {
    const color = getComputedStyle(el).color;
    let node: Element | null = el;
    let bg = "rgb(255, 255, 255)";
    while (node) {
      const c = getComputedStyle(node).backgroundColor;
      if (c && !c.endsWith(", 0)") && c !== "transparent") { bg = c; break; }
      node = node.parentElement;
    }
    return [color, bg];
  });
const minTarget = async (locator: Locator, size = 24) => {
  const box = (await locator.boundingBox())!;
  expect(box.width).toBeGreaterThanOrEqual(size);
  expect(box.height).toBeGreaterThanOrEqual(size);
};

for (const mode of ["light", "dark"]) {
  // interação: SetupChecklist
  test(`SetupChecklist: progresso com nome, passos com aria-expanded/aria-controls, concluído lido, anúncio polido ao concluir e axe (${mode})`, async ({ page }) => {
    await story(page, "components-organisms-setupchecklist--padrao", mode);
    const root = page.getByRole("region", { name: "Set up your account" });
    await expect(root).toBeVisible();
    await expect(root.getByText("2 of 5 completed")).toBeVisible();
    const bar = root.getByRole("progressbar", { name: "2 of 5 completed" });
    await expect(bar).toHaveAttribute("aria-valuenow", "40");
    // Concluído: check desenhado e "completed" para o leitor de tela.
    const verified = root.getByRole("button", { name: /^Verify your email\s*, completed$/ });
    await expect(verified).toHaveAttribute("aria-expanded", "false");
    // O primeiro passo não concluído começa aberto, e aria-controls aponta para o painel que existe.
    const bank = root.getByRole("button", { name: "Add a bank account", exact: true });
    await expect(bank).toHaveAttribute("aria-expanded", "true");
    const panelId = await bank.getAttribute("aria-controls");
    const panel = page.locator(`[id="${panelId}"]`);
    await expect(panel).toHaveRole("region");
    await expect(panel).toBeVisible();
    await expect(panel.getByText("Payouts go to this account two days after each payment.")).toBeVisible();
    await expect(panel.getByRole("link", { name: "Learn about payouts" })).toBeVisible();
    // Região polida vazia de início: nada é anunciado na primeira pintura.
    const status = root.getByRole("status");
    await expect(status).toHaveAttribute("aria-live", "polite");
    await expect(status).toHaveText("");
    await noAxeViolations(page);
    // Teclado: Tab chega aos passos; Enter abre outro passo e fecha o anterior (single).
    await verified.focus();
    await page.keyboard.press("Enter");
    await expect(verified).toHaveAttribute("aria-expanded", "true");
    await expect(bank).toHaveAttribute("aria-expanded", "false");
    expect(await verified.evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe("none");
    await page.keyboard.press("Space");
    await expect(verified).toHaveAttribute("aria-expanded", "false");
    // Concluir pela ação do passo anuncia e avança o progresso.
    await bank.click();
    await panel.getByRole("button", { name: "Add bank account" }).click();
    await expect(status).toHaveText("Step completed: Add a bank account. 3 of 5 completed.");
    await expect(root.getByRole("progressbar", { name: "3 of 5 completed" })).toHaveAttribute("aria-valuenow", "60");
    await expect(root.getByRole("button", { name: /^Add a bank account\s*, completed$/ })).toBeVisible();
    await expect(root.getByRole("button", { name: "Accept your first payment", exact: true })).toHaveAttribute("aria-expanded", "true");
    // Contraste do contador e do título riscado do passo concluído (texto pequeno ≥ 4,5).
    const count = await textContrast(root.getByText("3 of 5 completed", { exact: true }));
    expect(contrast(count[0], count[1])).toBeGreaterThanOrEqual(4.5);
    const doneTitle = await textContrast(root.locator("li[data-done] button span").nth(1));
    expect(contrast(doneTitle[0], doneTitle[1])).toBeGreaterThanOrEqual(4.5);
    // Alvos de 24 px no mínimo nos botões de recolher e dispensar.
    await minTarget(root.getByRole("button", { name: "Steps" }));
    await minTarget(root.getByRole("button", { name: "Dismiss guide" }));
    await noAxeViolations(page);
  });
}

// interação: SetupChecklist
test("SetupChecklist: recolher com aria-expanded devolve o foco, vários abertos com multiple, dispensar e tudo concluído", async ({ page }) => {
  await story(page, "components-organisms-setupchecklist--padrao");
  const root = page.getByRole("region", { name: "Set up your account" });
  const fold = root.getByRole("button", { name: "Steps" });
  await expect(fold).toHaveAttribute("aria-expanded", "true");
  const steps = page.locator(`[id="${await fold.getAttribute("aria-controls")}"]`);
  await expect(steps).toBeVisible();
  await fold.focus();
  await page.keyboard.press("Enter");
  await expect(fold).toHaveAttribute("aria-expanded", "false");
  await expect(steps).toBeHidden();
  // Recolhida, fica o título e o progresso.
  await expect(root.getByRole("progressbar")).toBeVisible();
  await expect(fold).toBeFocused();
  await page.keyboard.press("Space");
  await expect(steps).toBeVisible();
  // Dispensar chama onDismiss e a história esconde a lista.
  await root.getByRole("button", { name: "Dismiss guide" }).click();
  await expect(page.getByRole("region", { name: "Set up your account" })).toHaveCount(0);
  await page.getByRole("button", { name: "Show setup guide" }).click();
  await expect(page.getByRole("region", { name: "Set up your account" })).toBeVisible();

  await story(page, "components-organisms-setupchecklist--varios");
  const multi = page.getByRole("region", { name: "Set up your account" });
  // O primeiro passo não concluído abre sozinho; abrir outro não fecha o primeiro.
  await expect(multi.getByRole("button", { name: "Add business details", exact: true })).toHaveAttribute("aria-expanded", "true");
  await multi.getByRole("button", { name: "Add a bank account", exact: true }).click();
  await expect(multi.locator("li button[aria-expanded='true']")).toHaveCount(2);
  for (const name of ["Add business details", "Add a bank account"])
    await expect(multi.getByRole("button", { name, exact: true })).toHaveAttribute("aria-expanded", "true");
  await noAxeViolations(page);

  await story(page, "components-organisms-setupchecklist--recolhido");
  await expect(page.getByRole("button", { name: "Steps" })).toHaveAttribute("aria-expanded", "false");

  await story(page, "components-organisms-setupchecklist--concluido");
  const all = page.getByRole("region", { name: "Set up your account" });
  await expect(all.getByRole("progressbar", { name: "5 of 5 completed" })).toHaveAttribute("aria-valuenow", "100");
  await expect(all.getByRole("button", { name: /\s*, completed$/ })).toHaveCount(5);
  await noAxeViolations(page);

  // Passo sem descrição nem ação é texto, não um botão que não faz nada.
  await story(page, "components-organisms-setupchecklist--simples");
  const simple = page.getByRole("region", { name: "Get started" });
  await expect(simple.getByRole("button", { name: /Complete your profile/ })).toHaveCount(0);
  await expect(simple.getByText("Complete your profile")).toBeVisible();
  await expect(simple.getByRole("button", { name: "Steps" })).toHaveCount(0);
  await noAxeViolations(page);
});

/** Largura do valor mais o botão, para conferir que nada pula entre oculto e visível. */
const width = async (locator: Locator) => (await locator.boundingBox())!.width;

for (const mode of ["light", "dark"]) {
  // interação: MaskedValue
  test(`MaskedValue: oculto sem dígitos no DOM, "Value hidden" para o leitor, aria-pressed com nome fixo, largura estável e axe (${mode})`, async ({ page }) => {
    await story(page, "components-molecules-maskedvalue--padrao", mode);
    const root = page.locator("#storybook-root [data-visible], #storybook-root span:has(> button[aria-pressed])").first();
    const eye = page.getByRole("button", { name: "Show balance" });
    await expect(eye).toHaveAttribute("aria-pressed", "false");
    // Oculto: a máscara mantém o símbolo e nenhum algarismo do valor está na página.
    await expect(root.locator("[data-mask]")).toHaveText("$••••");
    await expect(root.getByText("Value hidden")).toBeAttached();
    const hiddenText = await root.evaluate((el) => el.textContent ?? "");
    expect(hiddenText).not.toMatch(/[1-9]/);
    expect(hiddenText).not.toContain("12,480");
    await settled(page);
    const before = await width(root);
    await minTarget(eye);
    await noAxeViolations(page);
    // Espaço e Enter alternam; o nome não muda, só o estado pressionado.
    await eye.focus();
    await page.keyboard.press("Space");
    await expect(eye).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("button", { name: "Show balance" })).toBeFocused();
    await expect(root).toContainText("$12,480.50");
    await expect(root.getByText("Value hidden")).toHaveCount(0);
    expect(Math.abs((await width(root)) - before)).toBeLessThanOrEqual(0.5);
    expect(await eye.evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe("none");
    const shown = await textContrast(root.getByText("$12,480.50"));
    expect(contrast(shown[0], shown[1])).toBeGreaterThanOrEqual(4.5);
    await noAxeViolations(page);
    await page.keyboard.press("Enter");
    await expect(eye).toHaveAttribute("aria-pressed", "false");
    expect(Math.abs((await width(root)) - before)).toBeLessThanOrEqual(0.5);
    const masked = await textContrast(root.locator("[data-mask]"));
    expect(contrast(masked[0], masked[1])).toBeGreaterThanOrEqual(4.5);
  });
}

// interação: MaskedValue
test("MaskedValueGroup: um botão oculta e mostra todos, sem botão por valor; cartão com máscara própria; controlado", async ({ page }) => {
  await story(page, "components-molecules-maskedvalue--grupo");
  const eye = page.getByRole("button", { name: "Show balances" });
  await expect(page.locator("#storybook-root button")).toHaveCount(1);
  await expect(eye).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByText("Value hidden")).toHaveCount(3);
  // Só a sombra de largura, com algarismos e sinal zerados, fica no DOM: nenhum dígito do valor, nem o sinal.
  const hiddenDl = await page.locator("#storybook-root dl").evaluate((el) => el.textContent ?? "");
  expect(hiddenDl).not.toMatch(/[1-9]|-/);
  await eye.click();
  await expect(eye).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("Value hidden")).toHaveCount(0);
  for (const value of ["$12,480.50", "$40,210.00", "-$1,320.75"]) await expect(page.getByText(value, { exact: true })).toBeVisible();
  await eye.press("Enter");
  await expect(page.getByText("Value hidden")).toHaveCount(3);
  await noAxeViolations(page);

  await story(page, "components-molecules-maskedvalue--cartao");
  const card = page.getByRole("button", { name: "Show card number" });
  await expect(page.locator("[data-mask]")).toHaveText("•••• 4242");
  await card.click();
  await expect(page.getByText("4242 4242 4242 4242")).toBeVisible();
  await noAxeViolations(page);

  await story(page, "components-molecules-maskedvalue--controlado");
  await expect(page.getByText("The value is hidden.")).toBeVisible();
  await page.getByRole("button", { name: "Show monthly income" }).click();
  await expect(page.getByText("The value is showing.")).toBeVisible();
  await expect(page.getByText("$2,750.00")).toBeVisible();
});

// interação: MaskedValue
test("MaskedValue formata pelo locale: R$ em pt-BR, € em es-ES, com máscara e nome do botão no idioma", async ({ page }) => {
  await story(page, "components-molecules-maskedvalue--idiomas");
  const pt = page.locator('#storybook-root div[lang="pt-BR"]');
  await expect(pt.locator("[data-mask]")).toHaveText("R$ ••••");
  await expect(pt.getByText("Valor oculto")).toBeAttached();
  const ptEye = pt.getByRole("button", { name: "Mostrar saldo" });
  await ptEye.click();
  await expect(pt).toContainText("R$ 1.234,56");
  const es = page.locator('#storybook-root div[lang="es-ES"]');
  await expect(es.locator("[data-mask]")).toHaveText("•••• €");
  await es.getByRole("button", { name: "Mostrar saldo" }).click();
  await expect(es).toContainText("1234,56 €");
  const en = page.locator('#storybook-root div[lang="en-US"]');
  await en.getByRole("button", { name: "Show balance" }).click();
  await expect(en).toContainText("$1,234.56");
  await noAxeViolations(page);
});
