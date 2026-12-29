import { test, expect, type Frame, type Page } from "@playwright/test";
import { axeSource } from "./support/axe";
import { showPreview } from "./support/preview";
test.use({ screenshot: "off", trace: "off" });
const storyOf = (mode: "light" | "dark") => `/iframe.html?id=fundamentos-playground--blocks&viewMode=story&globals=theme:refy;mode:${mode}`;

// Banco por indústria: Fatura do cartão e Investimentos. O texto do template fica em inglês na
// vitrine; o dos componentes (gráfico) segue o português.
async function openTemplate(page: Page, id: string, mode: "light" | "dark" = "light") {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(storyOf(mode));
  const root = page.getByTestId("playground");
  await root.getByRole("navigation", { name: "Escolher template" }).locator(`[data-block-target="${id}"]`).click();
  const block = root.getByRole("region", { name: `Template: ${id}`, exact: true });
  const frame = block.locator("iframe").contentFrame();
  await expect(frame.locator("[data-refy-scope]")).toBeVisible({ timeout: 15000 });
  await showPreview(block);
  return frame;
}

// interação: IconButton, Button, Drawer, ChoiceCard, ProgressBar, ActivityItem
test("card-bill-01: a categoria escolhida troca as compras, pagar agenda o total ou o mínimo, dados e bloqueio", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const frame = await openTemplate(page, "card-bill-01");
  const purchases = frame.getByRole("region", { name: "Groceries" });
  await expect(purchases.getByText("Green Market")).toBeVisible();
  const restaurants = frame.getByRole("button", { name: /^Restaurants/ });
  await expect(restaurants).toHaveAttribute("aria-pressed", "false");
  await restaurants.click();
  await expect(restaurants).toHaveAttribute("aria-pressed", "true");
  await expect(frame.getByRole("region", { name: "Groceries" })).toHaveCount(0);
  await expect(frame.getByRole("region", { name: "Restaurants" }).locator("li")).toHaveCount(3);

  // O mínimo diz os juros, e o botão do rodapé acompanha a escolha.
  await frame.getByRole("button", { name: "Pay bill" }).click();
  const sheet = frame.getByRole("dialog", { name: "Pay bill" });
  await expect(sheet.getByRole("button", { name: /^Pay R\$\s1\.240,90$/ })).toBeVisible();
  await sheet.getByRole("radio", { name: /Minimum/ }).check();
  await expect(sheet.getByText(/9[.,]9%/)).toBeVisible();
  await sheet.getByRole("button", { name: /^Pay R\$\s186,14$/ }).click();
  await expect(sheet).toBeHidden();
  await expect(frame.getByRole("status")).toHaveText(/Payment of R\$\s186,14 scheduled/);

  const details = frame.getByRole("button", { name: "Show card details" });
  await expect(frame.getByText("5162 3390 1174 4821")).toHaveCount(0);
  await details.click();
  // O nome segue o texto que aparece embaixo do botão: Dados vira Esconder.
  await expect(frame.getByRole("button", { name: "Hide card details" })).toBeVisible();
  await expect(frame.getByText("5162 3390 1174 4821")).toBeVisible();

  await frame.getByRole("button", { name: "Lock card" }).click();
  await expect(frame.getByRole("status")).toHaveText(/Card locked/);
  await frame.getByRole("button", { name: "Unlock card" }).click();
  await expect(frame.getByRole("status")).toHaveText(/Card unlocked/);
  expect(errors).toEqual([]);
});

// interação: IconButton, Segmented, Charts, Drawer, ChoiceCard, NumberInput, Button
test("investments-01: o período troca o ganho, esconder tira os valores e investir soma ao total dentro do saldo", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const frame = await openTemplate(page, "investments-01");
  await expect(frame.getByText(/^\+R\$\s1\.284,30 \(\+2,7%\) in 6 months$/)).toBeVisible();
  await frame.getByRole("radio", { name: "12M" }).click();
  await expect(frame.getByText(/^\+R\$\s3\.906,44 .+ in 12 months$/)).toBeVisible();
  // A lista mostra o ganho do período escolhido, com o sinal de queda quando perdeu.
  await frame.getByRole("radio", { name: "6M" }).click();
  await expect(frame.getByText(/^-R\$\s688,10$/)).toBeVisible();

  await frame.getByRole("button", { name: "Hide amounts" }).click();
  await expect(frame.getByText("48.920,15")).toHaveCount(0);
  await expect(frame.getByText(/Amounts hidden/)).toBeVisible();
  await frame.getByRole("button", { name: "Show amounts" }).click();

  await frame.getByRole("main").getByRole("button", { name: "Invest", exact: true }).click();
  const sheet = frame.getByRole("dialog", { name: "Invest" });
  await sheet.getByRole("radio", { name: /Selic 2029/ }).check();
  const amount = sheet.getByRole("spinbutton", { name: "Amount" });
  // Mais do que o saldo da conta desliga o botão e diz quanto há.
  await amount.click();
  await page.keyboard.press("ControlOrMeta+A");
  await amount.pressSequentially("9000");
  await amount.blur();
  await expect(sheet.getByText(/You have R\$\s8\.421,37 in your account/)).toBeVisible();
  await expect(sheet.getByRole("button", { name: "Invest", exact: true })).toBeDisabled();
  await amount.click();
  await page.keyboard.press("ControlOrMeta+A");
  await amount.pressSequentially("1000");
  await amount.blur();
  await sheet.getByRole("button", { name: /^Invest R\$\s1\.000,00$/ }).click();
  await expect(sheet).toBeHidden();
  await expect(frame.getByRole("status")).toHaveText(/R\$\s1\.000,00 invested in Selic 2029/);
  await expect(frame.getByText("49.920,15")).toBeVisible();
  await expect(frame.getByText(/^R\$\s12\.930,15$/)).toBeVisible();
  expect(errors).toEqual([]);
});

async function axeViolations(page: Page, id: string) {
  const handle = await page.getByTestId("playground").getByRole("region", { name: `Template: ${id}`, exact: true }).locator("iframe").elementHandle();
  const frame = (await handle!.contentFrame()) as Frame;
  await frame.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => undefined))));
  await frame.addScriptTag({ content: axeSource });
  return frame.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (context: Element, options: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    const result = await axe.run(document.body, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] } });
    return result.violations.map((v) => ({ id: v.id, targets: v.nodes.map((n) => n.target) }));
  });
}

for (const mode of ["light", "dark"] as const) {
  test(`banco sem violações do axe (${mode})`, async ({ page }) => {
    test.setTimeout(90000);
    for (const id of ["card-bill-01", "investments-01"]) {
      const frame = await openTemplate(page, id, mode);
      expect(await axeViolations(page, id), id).toEqual([]);
      await frame.getByRole("main").getByRole("button", { name: id === "card-bill-01" ? "Pay bill" : "Invest", exact: true }).click();
      expect(await axeViolations(page, id), `${id} com a gaveta aberta`).toEqual([]);
    }
  });
}
