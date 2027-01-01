import { test, expect, type Page } from "@playwright/test";
import { showPreview } from "./support/preview";
test.use({ screenshot: "off", trace: "off" });
const story = "/iframe.html?id=fundamentos-playground--blocks&viewMode=story&globals=theme:refy;mode:light";

// Imóveis, segunda onda: comparar imóveis salvos, fazer a proposta de aluguel e responder às
// propostas recebidas. O texto do template fica em inglês na vitrine.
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

// interação: Switch, IconButton, Callout, Button
test("compare-homes-01: melhor de cada linha, só diferenças, tirar e desfazer com o foco no lugar", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const frame = await openTemplate(page, "compare-homes-01");
  const table = frame.getByRole("table", { name: "Saved homes side by side" });
  await expect(table.getByRole("columnheader", { name: /214 Linden Street/ })).toBeVisible();
  // O total mais baixo é o da Aroeira (3.200+640+118+42 = 4.000; 2.900+820+96+38 = 3.854).
  const totalRow = table.getByRole("row").filter({ has: frame.getByRole("rowheader", { name: "Total per month" }) });
  await expect(totalRow.getByRole("cell").nth(1)).toContainText(/R\$\s3\.854\s*Lowest/);
  // O IPTU também marca o menor, como as outras linhas de custo.
  const taxRow = table.getByRole("row").filter({ has: frame.getByRole("rowheader", { name: "Property tax" }) });
  await expect(taxRow.getByRole("cell").nth(1)).toContainText(/R\$\s96\s*Lowest/);
  // 51,1 contra 51,3 por m² não é vitória que valha dizer: a linha não marca ninguém.
  const perArea = table.getByRole("row").filter({ has: frame.getByRole("rowheader", { name: "Total per m²" }) });
  await expect(perArea.getByText("Lowest")).toHaveCount(0);

  // Só diferenças esconde Quartos (2, 2, 2) e anuncia quantas linhas saíram.
  await expect(table.getByRole("rowheader", { name: "Bedrooms" })).toBeVisible();
  await frame.getByRole("switch", { name: "Only show differences" }).click();
  await expect(table.getByRole("rowheader", { name: "Bedrooms" })).toHaveCount(0);
  await expect(frame.getByText("1 equal row hidden")).toBeVisible();
  await frame.getByRole("switch", { name: "Only show differences" }).click();

  // Tirar leva o foco ao Desfazer; desfazer devolve o imóvel no mesmo lugar e o foco ao X dele.
  await frame.getByRole("button", { name: "Remove 88 Aroeira Street from the comparison" }).focus();
  await page.keyboard.press("Enter");
  await expect(table.getByRole("columnheader", { name: /88 Aroeira Street/ })).toHaveCount(0);
  await expect(frame.getByRole("button", { name: "Undo" })).toBeFocused();
  // Com dois imóveis, o mínimo, os X saem e o contador diz por quê.
  await expect(frame.getByRole("button", { name: /^Remove / })).toHaveCount(0);
  await expect(frame.getByText("Two homes, the least to compare")).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(table.getByRole("columnheader").nth(1)).toContainText("88 Aroeira Street");
  await expect(frame.getByRole("button", { name: "Remove 88 Aroeira Street from the comparison" })).toBeFocused();

  // A proposta responde ao lado dos botões, com o foco no aviso.
  await frame.getByRole("button", { name: "Make an offer for 1020 Ipê Avenue" }).click();
  await expect(frame.locator(":focus")).toContainText("Offer for 1020 Ipê Avenue");
  expect(errors).toEqual([]);
});

// interação: Segmented, NumberInput, Input, Switch, Checkbox, Textarea, KeyValueList, Badge
test("rent-offer-01: total segue o valor, cobra o que falta com foco e mostra o que o dono vê", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const frame = await openTemplate(page, "rent-offer-01");
  const aside = frame.getByRole("complementary", { name: "Your offer" });
  await expect(aside.getByText(/R\$\s3\.800/).first()).toBeVisible();
  await expect(aside.getByText(/R\$\s200 less per month than asked/)).toBeVisible();
  // O pet começa desligado: ninguém manda ao dono um bicho que não tem.
  await expect(frame.getByRole("switch", { name: "I have or plan to have a pet" })).not.toBeChecked();

  // Pessoas vazio: enviar cobra o campo primeiro, na ordem da tela (antes ia "null pessoas" ao dono).
  const people = frame.getByRole("spinbutton", { name: "People, you included" });
  await people.click();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.press("Backspace");
  await aside.getByRole("button", { name: "Send offer" }).click();
  await expect(people).toBeFocused();
  await expect(frame.getByText("Say how many people will live there.")).toBeVisible();
  await people.pressSequentially("2");
  await page.keyboard.press("Enter");

  // Sem profissão, enviar cobra o campo e põe o foco nele.
  await aside.getByRole("button", { name: "Send offer" }).click();
  await expect(frame.getByRole("textbox", { name: "What you do" })).toBeFocused();
  await expect(frame.getByText("Tell the owner what you do for a living.")).toBeVisible();
  await frame.getByRole("textbox", { name: "What you do" }).fill("Architect");

  // Aluguel vazio: nenhum total falso, e o foco vai ao campo do aluguel.
  const rent = frame.getByRole("spinbutton", { name: "Rent per month" });
  await rent.click();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.press("Backspace");
  await rent.blur();
  await expect(aside.getByText("Enter the rent to see the total")).toBeVisible();
  await aside.getByRole("button", { name: "Send offer" }).click();
  await expect(rent).toBeFocused();
  await rent.pressSequentially("3100");
  await page.keyboard.press("Enter");
  await expect(aside.getByText(/R\$\s3\.900/).first()).toBeVisible();

  // Sozinho tira o número de pessoas; o resumo enviado diz "Só você".
  await frame.getByRole("radiogroup", { name: "Living" }).getByRole("radio", { name: "Alone" }).click();
  await expect(frame.getByRole("spinbutton", { name: "People, you included" })).toHaveCount(0);
  await frame.getByText("Fix the kitchen cabinets").click();
  await expect(frame.getByRole("checkbox", { name: "Fix the kitchen cabinets" })).toBeChecked();
  await frame.getByRole("textbox", { name: "Note to the owner" }).fill("I'd stay for two years.");
  await aside.getByRole("button", { name: "Send offer" }).click();
  const notice = frame.locator(":focus");
  await expect(notice).toContainText("Offer sent to the owner");
  // Reserva de 10% de um aluguel: 310.
  await expect(notice).toContainText(/R\$\s310/);
  const summary = frame.getByRole("region", { name: "What the owner sees" });
  await expect(summary).toContainText("Just you");
  await expect(summary).toContainText("Paint the walls, Fix the kitchen cabinets");
  await expect(summary).toContainText("I'd stay for two years.");
  await expect(aside.getByText("Sent")).toBeVisible();
  await aside.getByRole("button", { name: "Edit offer" }).click();
  await expect(frame.getByRole("textbox", { name: "What you do" })).toHaveValue("Architect");
  expect(errors).toEqual([]);
});

// interação: ChoiceCard, Avatar, Drawer, NumberInput, Checkbox, Textarea, Quote, Callout
test("offer-review-01: aceitar põe as outras em espera, contraproposta e recusa com motivo", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const frame = await openTemplate(page, "offer-review-01");
  const list = frame.getByRole("radiogroup", { name: "Offers" });
  await expect(frame.getByRole("heading", { name: "Marina Alves" })).toBeVisible();
  await expect(frame.getByText(/R\$\s200 less than you asked, R\$\s2\.400 in a year/)).toBeVisible();

  // Contraproposta entre a oferta e o pedido; o foco abre no valor, não no X.
  await frame.getByRole("button", { name: "Answer with another value" }).click();
  const sheet = frame.getByRole("dialog", { name: "Answer Marina with another value" });
  const value = sheet.getByRole("spinbutton", { name: "Rent you ask" });
  await expect(value).toBeFocused();
  await expect(value).toHaveAttribute("aria-valuemin", "3050");
  await expect(value).toHaveAttribute("aria-valuemax", "3200");
  await sheet.getByRole("button", { name: /^Send R\$\s3\.100$/ }).click();
  await expect(sheet).toBeHidden();
  await expect(frame.locator(":focus")).toContainText("Counter-offer sent to Marina");
  await frame.getByRole("button", { name: "Withdraw counter-offer" }).click();
  await expect(frame.getByRole("button", { name: "Accept", exact: true })).toBeFocused();

  // Diego ofereceu o valor pedido: não há outro valor para responder.
  await list.getByRole("radio", { name: /Diego Ramos/ }).click();
  await expect(frame.getByRole("button", { name: "Answer with another value" })).toHaveCount(0);
  await frame.getByRole("button", { name: "Accept", exact: true }).click();
  const accept = frame.getByRole("dialog", { name: "Accept Diego's offer" });
  await expect(accept).toContainText("The other 2 offers wait until it ends.");
  await accept.getByRole("button", { name: "Accept offer" }).click();
  await expect(frame.locator(":focus")).toContainText("You accepted Diego's offer");

  // Um apartamento, um inquilino: as outras ficam em espera, sem Aceitar.
  await list.getByRole("radio", { name: /Marina Alves/ }).click();
  await expect(frame.getByText(/On hold while the credit check of Diego runs/)).toBeVisible();
  await expect(frame.getByRole("button", { name: "Accept", exact: true })).toHaveCount(0);
  await expect(list.getByRole("radio", { name: /Paula Lima/ })).toContainText("On hold");

  // Desfazer o aceite devolve as respostas às outras.
  await list.getByRole("radio", { name: /Diego Ramos/ }).click();
  await frame.getByRole("button", { name: "Undo acceptance" }).click();

  // Aceitar com contraproposta aberta retira a contraproposta: nunca dois inquilinos dizendo sim.
  await list.getByRole("radio", { name: /Paula Lima/ }).click();
  await frame.getByRole("button", { name: "Answer with another value" }).click();
  await frame.getByRole("dialog", { name: "Answer Paula with another value" }).getByRole("button", { name: /^Send R\$/ }).click();
  await expect(frame.locator(":focus")).toContainText("Counter-offer sent to Paula");
  await list.getByRole("radio", { name: /Marina Alves/ }).click();
  await frame.getByRole("button", { name: "Accept", exact: true }).click();
  const acceptMarina = frame.getByRole("dialog", { name: "Accept Marina's offer" });
  await expect(acceptMarina).toContainText("Your counter-offer to Paula is withdrawn, so Paula can't accept it.");
  await expect(acceptMarina).toContainText("The other 2 offers wait until it ends.");
  await acceptMarina.getByRole("button", { name: "Accept offer" }).click();
  await expect(frame.locator(":focus")).toContainText("You accepted Marina's offer");
  await expect(list.getByRole("radio", { name: /Paula Lima/ })).toContainText("On hold");
  await list.getByRole("radio", { name: /Paula Lima/ }).click();
  await expect(frame.getByRole("button", { name: "Withdraw counter-offer" })).toHaveCount(0);
  await expect(frame.getByText(/Your counter-offer was withdrawn when you accepted Marina's offer/)).toBeVisible();
  // Desfazer o aceite devolve a contraproposta retirada; retirá-la à mão limpa para a recusa.
  await list.getByRole("radio", { name: /Marina Alves/ }).click();
  await frame.getByRole("button", { name: "Undo acceptance" }).click();
  await expect(list.getByRole("radio", { name: /Paula Lima/ })).toContainText("Counter-offer sent");
  await list.getByRole("radio", { name: /Paula Lima/ }).click();
  await frame.getByRole("button", { name: "Withdraw counter-offer" }).click();
  await list.getByRole("radio", { name: /Paula Lima/ }).click();
  await frame.getByRole("button", { name: "Decline" }).click();
  const decline = frame.getByRole("dialog", { name: "Decline Paula's offer" });
  await expect(decline.getByRole("button", { name: "Choose a reason" })).toBeDisabled();
  await decline.getByRole("radio", { name: "The rent is too low" }).click();
  await decline.getByRole("button", { name: "Decline offer" }).click();
  await expect(frame.getByRole("status").filter({ hasText: "You declined Paula's offer" })).toContainText("Reason sent: the rent is too low.");

  // Com outra aceita, desfazer a recusa põe Paula em espera: o foco vai ao aviso, não se perde.
  await list.getByRole("radio", { name: /Marina Alves/ }).click();
  await frame.getByRole("button", { name: "Accept", exact: true }).click();
  await frame.getByRole("dialog", { name: "Accept Marina's offer" }).getByRole("button", { name: "Accept offer" }).click();
  await expect(frame.locator(":focus")).toContainText("You accepted Marina's offer");
  await list.getByRole("radio", { name: /Paula Lima/ }).click();
  await frame.getByRole("button", { name: "Undo decline" }).click();
  await expect(frame.locator(":focus")).toContainText("On hold while the credit check of Marina runs");
  expect(errors).toEqual([]);
});

// interação: Button
test("offer-review-01 no celular: a lista abre a proposta numa vista própria e volta", async ({ page }) => {
  const frame = await openTemplate(page, "offer-review-01", 390);
  await expect(frame.getByRole("radiogroup", { name: "Offers" })).toBeHidden();
  await frame.getByRole("list", { name: "Offers" }).getByRole("button", { name: /Paula Lima/ }).click();
  await expect(frame.getByRole("heading", { name: "Paula Lima" })).toBeFocused();
  await expect(frame.getByRole("list", { name: "Offers" })).toBeHidden();
  await frame.getByRole("button", { name: "← Back to offers" }).click();
  await expect(frame.getByRole("list", { name: "Offers" }).getByRole("button", { name: /Paula Lima/ })).toBeFocused();
});
