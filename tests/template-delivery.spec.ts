import { test, expect, type Frame, type Page } from "@playwright/test";
import { axeSource } from "./support/axe";
import { showPreview } from "./support/preview";
test.use({ screenshot: "off", trace: "off" });
const storyOf = (mode: "light" | "dark") => `/iframe.html?id=fundamentos-playground--blocks&viewMode=story&globals=theme:refy;mode:${mode}`;

// Delivery por indústria. O texto do template fica em inglês na vitrine.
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

// interação: Rating, Chip, IconButton, Textarea, Button
test("order-rating-01: as estrelas trocam os motivos, cada item e o entregador têm polegar próprio e enviar resume", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const frame = await openTemplate(page, "order-rating-01");
  const send = frame.getByRole("button", { name: "Send rating" });
  await expect(send).toBeDisabled();

  const stars = frame.getByRole("radiogroup", { name: "Stars for Casa Bosque" });
  await stars.getByRole("radio").nth(1).click();
  await frame.getByRole("button", { name: "Arrived cold" }).click();
  await expect(frame.getByRole("button", { name: "Arrived cold" })).toHaveAttribute("aria-pressed", "true");
  // Em quatro estrelas a lista troca de lado, e o motivo ruim escolhido sai junto.
  await stars.getByRole("radio").nth(4).click();
  await expect(frame.getByRole("group", { name: "What was good?" })).toBeVisible();
  await expect(frame.getByRole("button", { name: "Arrived cold" })).toHaveCount(0);

  const liked = frame.getByRole("button", { name: "Liked Tea for two" });
  await liked.click();
  await expect(liked).toHaveAttribute("aria-pressed", "true");
  // O outro polegar do mesmo item tira o primeiro, e tocar de novo desfaz.
  const disliked = frame.getByRole("button", { name: "Did not like Tea for two" });
  await disliked.click();
  await expect(liked).toHaveAttribute("aria-pressed", "false");
  await disliked.click();
  await expect(disliked).toHaveAttribute("aria-pressed", "false");
  await liked.click();

  await frame.getByRole("button", { name: "Bad delivery" }).click();
  await expect(frame.getByRole("group", { name: "What went wrong with the delivery?" })).toBeVisible();
  await frame.getByRole("button", { name: "Good delivery" }).click();
  await expect(frame.getByRole("group", { name: "What did Bruno do well?" })).toBeVisible();

  await frame.getByRole("textbox", { name: "A note for the store" }).fill("Thanks for the extra napkins.");
  await expect(frame.getByText("29/280")).toBeVisible();
  await send.click();
  await expect(frame.getByRole("heading", { name: "Thanks for rating your order" })).toBeVisible();
  await expect(frame.getByText("5 stars for Casa Bosque, 1 item liked.", { exact: false })).toBeVisible();
  expect(errors).toEqual([]);
});

// interação: Input, Chip, IconButton, Badge, EmptyState, Button
test("delivery-home-01: categoria, filtros e busca estreitam a mesma lista, a loja fechada mostra quando abre e salvar marca o coração", async ({ page }) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const frame = await openTemplate(page, "delivery-home-01");
  const stores = frame.getByRole("region", { name: "Stores near you" }).getByRole("listitem");
  await expect(stores).toHaveCount(6);
  await expect(frame.getByText("Closed · opens at 6 am")).toBeVisible();
  // A categoria troca o título da seção e deixa só as lojas dela; tocar de novo solta.
  await frame.getByRole("button", { name: "Japanese", exact: true }).click();
  await expect(frame.getByRole("button", { name: "Japanese", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(frame.getByRole("heading", { name: "Japanese" })).toBeVisible();
  await expect(frame.getByText("1 store", { exact: true })).toBeVisible();
  await frame.getByRole("button", { name: "Japanese", exact: true }).click();
  // Os filtros somam: entrega grátis e menos de 30 min deixam só o açaí.
  await frame.getByRole("button", { name: "Free delivery" }).click();
  await frame.getByRole("button", { name: "Under 30 min" }).click();
  await expect(frame.getByText("1 store", { exact: true })).toBeVisible();
  await expect(frame.getByRole("button", { name: "Açaí do Porto", exact: true })).toBeVisible();
  // A busca junta com os filtros; sem resultado, o vazio limpa tudo de uma vez.
  await frame.getByRole("searchbox", { name: "Search stores and dishes" }).fill("pizza");
  await expect(frame.getByRole("heading", { name: "No store with these filters" })).toBeVisible();
  await frame.getByRole("button", { name: "Clear filters" }).click();
  await expect(stores).toHaveCount(6);
  await expect(frame.getByRole("searchbox", { name: "Search stores and dishes" })).toHaveValue("");
  await frame.getByRole("button", { name: "Save Brasa Burger" }).click();
  await expect(frame.getByRole("button", { name: "Save Brasa Burger" })).toHaveAttribute("aria-pressed", "true");
  await frame.getByRole("button", { name: "Forno de Pedra", exact: true }).click();
  await expect(frame.getByRole("status")).toHaveText("Opening Forno de Pedra");
  await frame.getByRole("button", { name: "Bag, empty" }).click();
  await expect(frame.getByRole("status")).toHaveText("Your bag is empty. Pick a store to start.");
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
  test(`delivery sem violações do axe (${mode})`, async ({ page }) => {
    test.setTimeout(90000);
    const frame = await openTemplate(page, "order-rating-01", mode);
    await frame.getByRole("radiogroup", { name: "Stars for Casa Bosque" }).getByRole("radio").nth(4).click();
    await frame.getByRole("button", { name: "Liked Tea for two" }).click();
    await frame.getByRole("button", { name: "Good delivery" }).click();
    expect(await axeViolations(page, "order-rating-01"), "order-rating-01").toEqual([]);
    await openTemplate(page, "delivery-home-01", mode);
    expect(await axeViolations(page, "delivery-home-01"), "delivery-home-01").toEqual([]);
  });
}
