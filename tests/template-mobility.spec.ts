import { test, expect, type Page } from "@playwright/test";
import { showPreview } from "./support/preview";
test.use({ screenshot: "off", trace: "off" });
const story = "/iframe.html?id=fundamentos-playground--blocks&viewMode=story&globals=theme:refy;mode:light";

// Mobilidade por indústria: buscar endereço, motorista a caminho, avaliar e dar gorjeta, histórico.
// O texto do template fica em inglês na vitrine; o dos componentes segue o português.
async function openTemplate(page: Page, id: string) {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(story);
  const root = page.getByTestId("playground");
  await root.getByRole("navigation", { name: "Escolher template" }).locator(`[data-block-target="${id}"]`).click();
  const block = root.getByRole("region", { name: `Template: ${id}`, exact: true });
  const frame = block.locator("iframe").contentFrame();
  await expect(frame.locator("[data-refy-scope]")).toBeVisible({ timeout: 15000 });
  await showPreview(block);
  return frame;
}

// interação: Combobox, Item, IconButton, Button
test("place-search-01: destino pela busca e pelos salvos, rota no mapa, trocar embarque e destino", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const frame = await openTemplate(page, "place-search-01");
  const swap = frame.getByRole("button", { name: "Swap pickup and destination" });
  await expect(swap).toBeDisabled();
  await expect(frame.getByRole("img", { name: "Map: you are at 120 Acacia Street" })).toBeVisible();

  const destination = frame.getByRole("combobox", { name: "Destination" });
  await destination.click();
  await destination.pressSequentially("libr");
  await frame.getByRole("option", { name: /City Library/ }).click();
  await expect(frame.getByRole("region", { name: "Trip" })).toContainText("City Library");
  await expect(frame.getByRole("region", { name: "Trip" })).toContainText("1,6 km · about 7 min");
  await expect(frame.getByRole("img", { name: "Map: route from 120 Acacia Street to 300 Maple Avenue" })).toBeVisible();

  // Um lugar salvo troca o destino; confirmar anuncia e o botão vira trocar.
  await frame.getByRole("button", { name: /^Office/ }).click();
  await expect(frame.getByRole("region", { name: "Trip" })).toContainText("Office");
  await frame.getByRole("button", { name: "Confirm destination" }).click();
  await expect(frame.getByRole("status").filter({ hasText: "Destination set" })).toHaveText("Destination set: 410 Linden Avenue");
  await expect(frame.getByRole("button", { name: "Change destination" })).toBeVisible();

  await swap.click();
  await expect(frame.getByRole("combobox", { name: "Pickup" })).toHaveValue("Office");
  await expect(destination).toHaveValue("Current location");
  await expect(frame.getByRole("img", { name: "Map: route from 410 Linden Avenue to 120 Acacia Street" })).toBeVisible();
  expect(errors).toEqual([]);
});

// interação: Card, Avatar, Badge, KeyValueList, Callout, Button
test("ride-tracking-01: mensagem pronta anunciada, cancelar pede confirmação com a taxa e manter volta", async ({ page }) => {
  const frame = await openTemplate(page, "ride-tracking-01");
  await expect(frame.getByRole("heading", { name: "Marta arrives in 4 min" })).toBeVisible();
  await expect(frame.getByText("RFY 2C35")).toBeVisible();
  await expect(frame.getByLabel("Code 4 8 2 1")).toBeVisible();

  await frame.getByRole("button", { name: "I'm at the main entrance" }).click();
  await expect(frame.getByRole("status").filter({ hasText: "Sent" })).toHaveText("Sent to Marta: “I'm at the main entrance”");

  await frame.getByRole("button", { name: "Cancel ride" }).click();
  await expect(frame.getByText("Cancel this ride?")).toBeVisible();
  await expect(frame.getByText(/After that, the fee is R\$\s5,00\./)).toBeVisible();
  await frame.getByRole("button", { name: "Keep the ride" }).click();
  await expect(frame.getByText("Cancel this ride?")).toHaveCount(0);

  await frame.getByRole("button", { name: "Cancel ride" }).click();
  await frame.getByRole("button", { name: "Cancel ride" }).last().click();
  await expect(frame.getByRole("heading", { name: "Ride cancelled" })).toBeVisible();
  await frame.getByRole("button", { name: "Request this ride again" }).click();
  await expect(frame.getByRole("heading", { name: "Marta arrives in 4 min" })).toBeVisible();
});

// interação: Rating, Chip, NumberInput, Button, Badge
test("ride-rating-01: enviar só com estrelas, motivos trocam em quatro estrelas, gorjeta soma no total e no recibo", async ({ page }) => {
  const frame = await openTemplate(page, "ride-rating-01");
  const send = frame.getByRole("button", { name: "Send" });
  await expect(send).toBeDisabled();

  const stars = frame.getByRole("radiogroup", { name: "Stars for Marta" });
  await stars.getByRole("radio").nth(4).click();
  await expect(frame.getByText("Excellent")).toBeVisible();
  const good = frame.getByRole("group", { name: "What went well?" });
  await good.getByRole("button", { name: "Clean car" }).click();
  await expect(good.getByRole("button", { name: "Clean car" })).toHaveAttribute("aria-pressed", "true");
  await stars.getByRole("radio").nth(1).click();
  await expect(frame.getByRole("group", { name: "What went wrong?" })).toBeVisible();
  await expect(frame.getByRole("group", { name: "What went well?" })).toHaveCount(0);
  await stars.getByRole("radio").nth(4).click();
  await expect(frame.getByRole("group", { name: "What went well?" }).getByRole("button", { name: "Clean car" })).toHaveAttribute("aria-pressed", "false");

  await frame.getByRole("radiogroup", { name: "Tip" }).getByRole("radio", { name: /R\$\s4,00/ }).click();
  const receipt = frame.getByRole("complementary", { name: "Receipt" });
  await expect(receipt.getByText(/^R\$\s22,90$/)).toBeVisible();
  await frame.getByRole("radiogroup", { name: "Tip" }).getByRole("radio", { name: "Other" }).click();
  const amount = frame.getByRole("spinbutton", { name: "Tip amount" });
  await amount.click();
  await amount.press("Control+A");
  await amount.pressSequentially("10");
  await amount.press("Tab");
  await expect(receipt.getByText(/^R\$\s28,90$/)).toBeVisible();

  await send.click();
  await expect(frame.getByRole("heading", { name: "Thanks for rating Marta" })).toBeVisible();
  await expect(frame.getByText(/^5 stars and a tip of R\$\s10,00\./)).toBeVisible();
});

// interação: Item, Segmented, KeyValueList, Avatar, Badge, Button
test("ride-history-01: viagem escolhida abre ao lado, perfil filtra e soma o mês, cancelada sem recibo", async ({ page }) => {
  const frame = await openTemplate(page, "ride-history-01");
  await expect(frame.getByRole("heading", { name: "410 Linden Avenue", level: 2 })).toBeVisible();
  await expect(frame.getByRole("region", { name: "December 2026" })).toContainText(/4 rides · R\$\s92,80/);

  await frame.getByRole("button", { name: /^120 Acacia Street/ }).click();
  await expect(frame.getByText("Cancelled by you · no fee")).toBeVisible();
  await expect(frame.getByRole("button", { name: "Email the receipt" })).toHaveCount(0);

  await frame.getByRole("radiogroup", { name: "Profile" }).getByRole("radio", { name: "Business" }).click();
  await expect(frame.getByRole("region", { name: "December 2026" })).toContainText(/1 ride · R\$\s31,60/);
  await expect(frame.getByRole("heading", { name: "2 Harbor Square", level: 2 })).toBeVisible();
  await frame.getByRole("button", { name: "Email the receipt" }).click();
  await expect(frame.getByRole("status").filter({ hasText: "Receipt" })).toHaveText("Receipt for Dec 22 · 8:02 am sent to your email.");
});

test("mobilidade no celular: sem rolagem lateral, e o histórico abre a viagem como tela seguinte", async ({ page }) => {
  for (const id of ["place-search-01", "ride-tracking-01", "ride-rating-01", "ride-history-01"]) {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(`/block-preview.html?refy-block=${id}`);
    await expect(page.locator("[data-refy-scope]")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth), id).toBeLessThanOrEqual(320);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/block-preview.html?refy-block=ride-history-01");
  await expect(page.getByRole("heading", { name: "Your rides" })).toBeVisible();
  await expect(page.getByRole("button", { name: "All rides" })).toBeHidden();
  await page.getByRole("button", { name: /^2 Harbor Square/ }).click();
  await expect(page.getByRole("heading", { name: "Your rides" })).toBeHidden();
  await expect(page.getByRole("heading", { name: "2 Harbor Square", level: 2 })).toBeVisible();
  await page.getByRole("button", { name: "All rides" }).click();
  await expect(page.getByRole("heading", { name: "Your rides" })).toBeVisible();
});
