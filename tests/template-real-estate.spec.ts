import { test, expect, type Page } from "@playwright/test";
import { showPreview } from "./support/preview";
test.use({ screenshot: "off", trace: "off" });
const story = "/iframe.html?id=fundamentos-playground--blocks&viewMode=story&globals=theme:refy;mode:light";

// Imóveis por indústria: Anúncio do imóvel e Simular financiamento. O texto do template fica em
// inglês na vitrine; o dos componentes (galeria, gráfico) segue o português.
async function openTemplate(page: Page, id: string, width = 1280) {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(story);
  const root = page.getByTestId("playground");
  await root.getByRole("navigation", { name: "Escolher template" }).locator(`[data-block-target="${id}"]`).click();
  const block = root.getByRole("region", { name: `Template: ${id}`, exact: true });
  const frame = block.locator("iframe").contentFrame();
  await expect(frame.locator("[data-refy-scope]")).toBeVisible({ timeout: 15000 });
  if (width < 600) {
    await page.getByRole("radiogroup", { name: "Largura da prévia" }).getByRole("radio", { name: "Celular" }).click();
    await expect.poll(() => block.locator("iframe").evaluate((el) => Math.round(el.getBoundingClientRect().width))).toBeLessThan(600);
  }
  await showPreview(block);
  return frame;
}

// interação: Button, Drawer, Segmented, ChoiceCard, Callout, KeyValueList
test("listing-01: custo com total, salvar e visita marcada no painel com horário ocupado", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const frame = await openTemplate(page, "listing-01");
  await expect(frame.getByRole("heading", { name: "Two bedrooms with a view of the trees" })).toBeVisible();
  // Na tela larga o custo fica no cartão ao lado, com a soma das quatro partes.
  const aside = frame.getByRole("complementary", { name: "Monthly cost and visit" });
  await expect(aside.getByText(/R\$\s4\.000/)).toBeVisible();
  for (const [label, value] of [["Rent", /R\$\s3\.200/], ["Building fee", /R\$\s640/], ["Property tax", /R\$\s118/], ["Fire insurance", /R\$\s42/]] as const) {
    await expect(aside.locator("dt", { hasText: label }).locator("xpath=following-sibling::dd[1]")).toHaveText(value);
  }
  await expect(frame.getByRole("heading", { name: "Monthly cost" })).toBeHidden();

  const save = frame.getByRole("button", { name: "Save" });
  await expect(save).toHaveAttribute("aria-pressed", "false");
  await save.click();
  await expect(frame.getByRole("button", { name: "Saved" })).toHaveAttribute("aria-pressed", "true");

  await aside.getByRole("button", { name: "Schedule a visit" }).click();
  const sheet = frame.getByRole("dialog", { name: "Schedule a visit" });
  await expect(sheet).toBeVisible();
  // Sem horário, confirmar fica desligado; o horário já reservado do primeiro dia não se escolhe.
  await expect(sheet.getByRole("button", { name: "Choose a time" })).toBeDisabled();
  await expect(sheet.getByRole("radio", { name: /10:30/ })).toBeDisabled();
  // Só pelo teclado: do dia, Tab chega aos horários, Espaço escolhe e Enter confirma.
  await sheet.getByRole("radiogroup", { name: "Day" }).getByRole("radio", { checked: true }).focus();
  await page.keyboard.press("Tab");
  await expect(sheet.getByRole("radio", { name: /09:00/ })).toBeFocused();
  await page.keyboard.press("Space");
  await expect(sheet.getByRole("radio", { name: /09:00/ })).toBeChecked();
  const confirm = sheet.getByRole("button", { name: /^Confirm .+, 09:00$/ });
  await confirm.focus();
  await page.keyboard.press("Enter");
  await expect(sheet).toBeHidden();
  const status = frame.getByRole("status").filter({ hasText: "Visit scheduled" });
  await expect(status).toContainText(/, 09:00\. The agent confirms by message the day before\./);
  await expect(aside.getByRole("button", { name: "Change visit" })).toBeVisible();

  // Tocar de novo no dia escolhido não limpa o horário; trocar de dia limpa, e o 10:30 volta a valer.
  await aside.getByRole("button", { name: "Change visit" }).click();
  await sheet.getByRole("radio", { name: /14:00/ }).click();
  await sheet.getByRole("radiogroup", { name: "Day" }).getByRole("radio", { checked: true }).click();
  await expect(sheet.getByRole("radio", { name: /14:00/ })).toBeChecked();
  await sheet.getByRole("radiogroup", { name: "Day" }).getByRole("radio").nth(2).click();
  await expect(sheet.getByRole("button", { name: "Choose a time" })).toBeDisabled();
  await expect(sheet.getByRole("radio", { name: /10:30/ })).toBeEnabled();
  expect(errors).toEqual([]);
});

// interação: StickyFooter, KeyValueList
test("listing-01 no celular: custo depois do conteúdo e total com a visita no rodapé", async ({ page }) => {
  const frame = await openTemplate(page, "listing-01", 390);
  await expect(frame.getByRole("complementary", { name: "Monthly cost and visit" })).toBeHidden();
  await expect(frame.getByRole("heading", { name: "Monthly cost" })).toBeVisible();
  await expect(frame.getByText(/R\$\s4\.000 per month/)).toBeVisible();
  await frame.getByRole("button", { name: "Schedule a visit" }).click();
  await expect(frame.getByRole("dialog", { name: "Schedule a visit" })).toBeVisible();
  const width = await frame.locator("body").evaluate((body) => body.scrollWidth - body.clientWidth);
  expect(width).toBeLessThanOrEqual(0);
});

// interação: NumberInput, Slider, Segmented, Stat, Callout, Charts
test("mortgage-01: parcelas pelos dois jeitos de pagar, aviso de renda e prazo pelo teclado", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const frame = await openTemplate(page, "mortgage-01");
  const stat = (label: string) => frame.getByText(label, { exact: true }).locator("xpath=ancestor::*[contains(@class,'Stat') or contains(@class,'stat')][1]");
  // 650 mil, 30% de entrada, 30 anos, 11,5% ao ano: parcelas que caem começam em 5.410 e acabam em 1.275.
  await expect(stat("First payment")).toContainText(/R\$\s5\.410/);
  await expect(stat("First payment")).toContainText("27% of your income");
  await expect(stat("Last payment")).toContainText(/R\$\s1\.275/);
  await expect(stat("Loan")).toContainText(/R\$\s455\.000/);
  await expect(stat("Total interest")).toContainText(/R\$\s748\.384/);
  await expect(frame.getByRole("img", { name: /Balance owed/ }).first()).toBeVisible();

  // Renda menor: a primeira parcela passa de 30% e o aviso diz a renda que faltaria.
  const income = frame.getByRole("spinbutton", { name: "Monthly household income" });
  await income.click();
  await income.press("ControlOrMeta+A");
  await income.pressSequentially("15000");
  await income.press("Tab");
  await expect(stat("First payment")).toContainText("36% of your income");
  await expect(frame.getByText("The first payment takes more than 30% of your income")).toBeVisible();
  await expect(frame.getByText(/Income needed: R\$\s18\.034\./)).toBeVisible();
  // Renda zero é resposta, não campo vazio: o aviso continua.
  await income.click();
  await income.press("ControlOrMeta+A");
  await income.pressSequentially("0");
  await income.press("Tab");
  await expect(frame.getByText("The first payment takes more than 30% of your income")).toBeVisible();

  // Parcela igual todo mês: 4.311 do começo ao fim, e o aviso some.
  await frame.getByRole("radio", { name: "Fixed" }).click();
  await expect(stat("First payment")).toContainText(/R\$\s4\.311/);
  await expect(stat("Last payment")).toContainText(/R\$\s4\.311/);
  await expect(stat("Last payment")).toContainText("Same as the first");
  await expect(stat("Total interest")).toContainText(/R\$\s1\.096\.861/);
  // A renda sugerida passa no próprio limite: 4.310,73 pede 14.369,09, arredondado para 14.370.
  for (const [value, warns] of [["14369", true], ["14370", false]] as const) {
    await income.click();
    await income.press("ControlOrMeta+A");
    await income.pressSequentially(value);
    await income.press("Tab");
    await expect(frame.getByText(/The first payment takes/)).toHaveCount(warns ? 1 : 0);
    if (warns) await expect(frame.getByText(/Income needed: R\$\s14\.370\./)).toBeVisible();
  }

  // Outro preço: entrada e financiado somam o preço mostrado.
  const price = frame.getByRole("spinbutton", { name: "Home price" });
  await price.click();
  await price.press("ControlOrMeta+A");
  await price.pressSequentially("650005");
  await price.press("Tab");
  await expect(frame.getByText(/30%\s·\sR\$\s195\.002/)).toBeVisible();
  await expect(stat("Loan")).toContainText(/R\$\s455\.003/);
  // 35% de 650.005 é 227.501,75: a entrada arredonda para cima, sem perder um real no ponto flutuante.
  const downSlider = frame.getByRole("slider", { name: "Down payment" });
  await downSlider.focus();
  await page.keyboard.press("ArrowRight");
  await expect(frame.getByText(/35%\s·\sR\$\s227\.502/)).toBeVisible();
  await expect(stat("Loan")).toContainText(/R\$\s422\.503/);
  await page.keyboard.press("ArrowLeft");
  await expect(stat("Loan")).toContainText(/R\$\s455\.003/);

  // O prazo vai ao máximo pelo teclado e as contas acompanham.
  await frame.getByRole("radio", { name: "Decreasing" }).click();
  await frame.getByRole("slider", { name: "Term" }).press("End");
  await expect(stat("Last payment")).toContainText("In 35 years");
  await expect(stat("First payment")).toContainText(/R\$\s5\.230/);
  await expect(stat("Total interest")).toContainText("Over 420 payments");
  expect(errors).toEqual([]);
});
