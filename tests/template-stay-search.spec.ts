import { test, expect, type Page } from "@playwright/test";
import { axeSource } from "./support/axe";
import { showPreview } from "./support/preview";
test.use({ screenshot: "off", trace: "off" });
const story = `/iframe.html?id=fundamentos-playground--blocks&viewMode=story&globals=theme:refy;mode:light`;
const axe = axeSource;

// Abre o template na vitrine e devolve o documento do iframe. Os textos do template ficam em
// inglês; as mensagens dos componentes e os números (Intl) seguem o idioma do navegador (pt-BR).
async function openBlock(page: Page, id: string) {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(story);
  const root = page.getByTestId("playground");
  await root.getByRole("navigation", { name: "Escolher template" }).locator(`[data-block-target="${id}"]`).click();
  const block = root.getByRole("region", { name: `Template: ${id}`, exact: true });
  const frame = block.locator("iframe").contentFrame();
  await expect(frame.locator("[data-refy-scope]")).toBeVisible({ timeout: 15000 });
  // Prévia inteira na tela: ver tests/support/preview.ts.
  await showPreview(block);
  return { block, frame };
}

// interação: FilterBar
test("stay-search-01: pílulas e gaveta filtram lista e mapa, e a gaveta devolve o foco", async ({ page }) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const { block, frame } = await openBlock(page, "stay-search-01");
  const list = frame.locator("ul").filter({ has: frame.getByRole("article") });
  const pins = frame.locator("[data-stay]");
  // Começa com "Free cancellation" ligado: 6 das 8 estadias.
  await expect(frame.getByRole("heading", { level: 2, name: "6 stays" })).toBeVisible();
  await expect(list.getByRole("article")).toHaveCount(6);
  await expect(pins).toHaveCount(6);

  const filters = frame.getByRole("group", { name: "Filter stays" });
  await filters.getByRole("button", { name: "Pool", exact: true }).click();
  await expect(frame.getByRole("heading", { level: 2, name: "1 stay" })).toBeVisible();
  await expect(list.getByRole("article")).toHaveCount(1);
  await expect(pins).toHaveCount(1);
  await filters.getByRole("button", { name: "Pool", exact: true }).click();
  await expect(list.getByRole("article")).toHaveCount(6);

  // Preço: o valor escolhido aparece no rótulo da pílula.
  await filters.getByRole("button", { name: /^Price/ }).click();
  const max = frame.getByRole("slider").last();
  await max.focus();
  for (let i = 0; i < 30; i++) await page.keyboard.press("ArrowLeft");
  await expect(filters.getByRole("button", { name: /^Price: up to R\$\s?600$/ })).toBeVisible();
  await expect.poll(() => list.getByRole("article").count()).toBeLessThan(6);
  await page.keyboard.press("Escape");

  const more = filters.getByRole("button", { name: /Mais filtros/ });
  await more.click();
  const drawer = frame.getByRole("dialog", { name: "Filtros" });
  await expect(drawer).toBeVisible();
  await showPreview(block);
  await drawer.getByRole("button", { name: "Limpar tudo" }).click();
  await drawer.getByText("Kitchen", { exact: true }).click();
  await expect(drawer.getByRole("checkbox", { name: "Kitchen" })).toBeChecked();
  // Kitchen sozinho: 5 estadias, e o botão do rodapé conta a lista filtrada de verdade.
  const apply = drawer.getByRole("button", { name: "Mostrar 5 resultados" });
  await expect(apply).toBeVisible();
  await apply.click();
  await expect(drawer).toBeHidden();
  await expect(more).toBeFocused();
  await expect(frame.getByRole("heading", { level: 2, name: "5 stays" })).toBeVisible();
  await expect(pins).toHaveCount(5);
  expect(errors).toEqual([]);
});

// interação: Calendar
test("stay-search-01: intervalo no calendário com preço por noite atualiza o total em pt-BR", async ({ page }) => {
  test.setTimeout(90000);
  const { frame } = await openBlock(page, "stay-search-01");
  // 12 a 15 de fevereiro (sexta, sábado e domingo) no loft de R$ 420: 500 + 500 + 420.
  const loft = frame.getByRole("article").filter({ hasText: "Loft with a balcony garden" });
  await expect(loft.getByText(/^R\$\s1\.420 for 3 nights$/)).toBeVisible();

  const datesButton = frame.getByRole("button", { name: /^Dates:/ });
  await datesButton.click();
  const dates = frame.getByRole("dialog", { name: "Dates" });
  await expect(dates).toBeVisible();
  // O nome acessível do dia começa pelo que se vê: número e preço por noite.
  const day16 = dates.getByRole("gridcell", { name: /^16, R\$\s?[\d.]+ per night, / });
  await expect(day16).toBeVisible();
  await expect(dates.getByRole("gridcell", { name: /^20, Sold out, / })).toBeVisible();
  await day16.click();
  await dates.getByRole("gridcell", { name: /^19, R\$\s?[\d.]+ per night, / }).click();
  // Terça, quarta e quinta: 360 + 360 + 420.
  await expect(dates.getByText(/· 3 nights$/)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dates).toBeHidden();
  await expect(datesButton).toBeFocused();
  await expect(loft.getByText(/^R\$\s1\.140 for 3 nights$/)).toBeVisible();

  // Noite esgotada no meio: o intervalo não fecha e a tela explica.
  await datesButton.click();
  await dates.getByRole("gridcell", { name: /^18, / }).click();
  await dates.getByRole("gridcell", { name: /^22, / }).click();
  await expect(dates.getByRole("status").filter({ hasText: "sold-out night" })).toBeVisible();
  await expect(dates.getByText("Pick a check-out date")).toBeVisible();
});

// interação: EntityCard
test("stay-search-01: cartão e marcador do mapa se destacam juntos", async ({ page }) => {
  test.setTimeout(90000);
  const { frame } = await openBlock(page, "stay-search-01");
  const card = frame.getByRole("article").filter({ hasText: "Cottage next to the park" });
  const pin = frame.locator('[data-stay="s6"]');
  await expect(pin).not.toHaveAttribute("data-on", /.*/);
  await card.getByRole("button", { name: "Show on map" }).focus();
  await expect(pin).toHaveAttribute("data-on", "true");
  await expect(card).toHaveAttribute("data-on", "true");
  await frame.locator('[data-stay="s1"]').hover();
  await expect(frame.getByRole("article").filter({ hasText: "Loft with a balcony garden" })).toHaveAttribute("data-on", "true");
});

test("stay-search-01: marcadores de preço do mapa recebem foco, têm nome e Enter leva ao cartão", async ({ page }) => {
  test.setTimeout(90000);
  const { frame } = await openBlock(page, "stay-search-01");
  const prices = frame.getByRole("group", { name: "Prices of the stays" });
  await expect(prices.getByRole("button")).toHaveCount(6);
  // A camada dos preços cobre exatamente o desenho do mapa: os marcadores ficam sobre os bairros.
  const boxes = await prices.evaluate((group) => {
    const layer = group.parentElement!.getBoundingClientRect();
    const svg = group.parentElement!.parentElement!.querySelector("svg")!.getBoundingClientRect();
    return [layer.left - svg.left, layer.top - svg.top, layer.width - svg.width, layer.height - svg.height].map((n) => Math.abs(Math.round(n)));
  });
  expect(boxes).toEqual([0, 0, 0, 0]);
  // Um só ponto de Tab no grupo de preços (roving), depois do mapa.
  await expect(prices.locator("[tabindex='0']")).toHaveCount(1);
  await frame.getByRole("img", { name: /^Map of the districts/ }).focus();
  await page.keyboard.press("Tab");
  const loftPin = prices.getByRole("button", { name: /^Loft with a balcony garden, R\$\s?[\d.]+ per night$/ });
  await expect(loftPin).toBeFocused();
  const loft = frame.getByRole("article").filter({ hasText: "Loft with a balcony garden" });
  await expect(loft).toHaveAttribute("data-on", "true");
  await page.keyboard.press("ArrowRight");
  const studioPin = prices.getByRole("button", { name: /^Bright studio near the square, / });
  await expect(studioPin).toBeFocused();
  await expect(prices.locator("[tabindex='0']")).toHaveCount(1);
  const studio = frame.getByRole("article").filter({ hasText: "Bright studio near the square" });
  await expect(studio).toHaveAttribute("data-on", "true");
  await expect(loft).not.toHaveAttribute("data-on", /.*/);
  await page.keyboard.press("End");
  await expect(prices.getByRole("button", { name: /^Apartment by the river, / })).toBeFocused();
  await page.keyboard.press("Home");
  await expect(loftPin).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  await expect(studio).toBeFocused();
  await expect(studio).toHaveAttribute("data-on", "true");
  // Tab sai do grupo: o próximo Tab não passa pelos outros preços.
  await studioPin.focus();
  await page.keyboard.press("Tab");
  expect(await prices.evaluate((el) => el.contains(document.activeElement))).toBe(false);
});

// interação: Calendar
test("stay-search-01: noite esgotada não pode ser entrada, mas serve de saída logo depois de noites livres", async ({ page }) => {
  test.setTimeout(90000);
  const { frame } = await openBlock(page, "stay-search-01");
  await frame.getByRole("button", { name: /^Dates:/ }).click();
  const dates = frame.getByRole("dialog", { name: "Dates" });
  const day20 = dates.getByRole("gridcell", { name: /^20, Sold out, / }).first();
  await expect(day20).toHaveAttribute("aria-disabled", "true");
  // aria-disabled: o Playwright só clica com force; o clique não escolhe o dia.
  await expect(day20).toBeInViewport({ ratio: 1 });
  await day20.click({ force: true });
  await expect(day20).toHaveAttribute("aria-selected", "false");
  await expect(day20).toBeFocused();
  await dates.getByRole("gridcell", { name: /^18, / }).first().click();
  // Com a entrada no dia 18, o dia 20 vira uma saída válida (noites de 18 e 19).
  await expect(day20).not.toHaveAttribute("aria-disabled", /.*/);
  await day20.click();
  await expect(dates.getByText(/· 2 nights$/)).toBeVisible();
  await expect(dates.getByRole("gridcell", { name: /^27, Sold out, / }).first()).toHaveAttribute("aria-disabled", "true");
});

test("stay-search-01 cabe no celular sem rolagem lateral, com mapa recolhível", async ({ page }) => {
  test.setTimeout(90000);
  const { block, frame } = await openBlock(page, "stay-search-01");
  await page.getByRole("radiogroup", { name: "Largura da prévia", exact: true }).getByRole("radio", { name: "Celular", exact: true }).click();
  await expect.poll(() => block.locator("iframe").evaluate((el) => Math.round(el.getBoundingClientRect().width))).toBe(375);
  const map = frame.getByRole("region", { name: "Map" });
  await expect(map).toBeHidden();
  const toggle = frame.getByRole("button", { name: "Show map" });
  await toggle.click();
  await expect(map).toBeVisible();
  await expect(frame.getByRole("button", { name: "Hide map" })).toHaveAttribute("aria-expanded", "true");
  const overflow = () => frame.locator("html").evaluate((el) => el.scrollWidth - el.clientWidth);
  expect(await overflow(), "mapa aberto").toBeLessThanOrEqual(0);
  // Datas no celular: gaveta de baixo, um mês, sem rolagem lateral.
  await frame.getByRole("button", { name: /^Dates:/ }).click();
  const dates = frame.getByRole("dialog", { name: "Dates" });
  await expect(dates).toBeVisible();
  expect(await overflow(), "gaveta de datas").toBeLessThanOrEqual(0);
  const box = await dates.boundingBox();
  expect(box!.width).toBeLessThanOrEqual(375);
});

test("stay-search-01 sem violação de axe", async ({ page }) => {
  test.setTimeout(90000);
  const { block } = await openBlock(page, "stay-search-01");
  const frame = (await (await block.locator("iframe").elementHandle())!.contentFrame())!;
  await frame.addScriptTag({ content: axe });
  // No body, para pegar também as gavetas.
  const run = () =>
    frame.evaluate(async () => {
      const result = await (window as unknown as { axe: { run: (el: Element, opts: object) => Promise<{ violations: { id: string; nodes: { target: unknown }[] }[] }> } }).axe.run(document.body, { resultTypes: ["violations"] });
      return result.violations.map((v) => `${v.id}: ${JSON.stringify(v.nodes.slice(0, 3).map((n) => n.target))}`);
    });
  expect(await run(), "página").toEqual([]);
  // Com a gaveta de datas aberta: calendário com preço por noite.
  await frame.getByRole("button", { name: /^Dates:/ }).click();
  await expect(frame.getByRole("dialog", { name: "Dates" })).toBeVisible();
  expect(await run(), "datas").toEqual([]);
  await page.keyboard.press("Escape");
  await frame.getByRole("button", { name: /Mais filtros/ }).click();
  await expect(frame.getByRole("dialog", { name: "Filtros" })).toBeVisible();
  expect(await run(), "filtros").toEqual([]);
});
