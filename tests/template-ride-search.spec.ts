import { test, expect, type Page } from "@playwright/test";
import { showPreview } from "./support/preview";
test.use({ screenshot: "off", trace: "off" });
const story = "/iframe.html?id=fundamentos-playground--blocks&viewMode=story&globals=theme:refy;mode:light";

// Lote 3 por indústria: Pedir corrida (mobilidade) e Busca com filtros (varejo). O texto do template
// fica em inglês na vitrine; o dos componentes (a alça do Drawer, o Spinner) segue o português.
async function openTemplate(page: Page, id: string, width = 1280, height = 900) {
  await page.setViewportSize({ width, height });
  await page.goto(story);
  const root = page.getByTestId("playground");
  await root.getByRole("navigation", { name: "Escolher template" }).locator(`[data-block-target="${id}"]`).click();
  const block = root.getByRole("region", { name: `Template: ${id}`, exact: true });
  const frame = block.locator("iframe").contentFrame();
  await expect(frame.locator("[data-refy-scope]")).toBeVisible({ timeout: 15000 });
  await showPreview(block);
  return frame;
}

// interação: Drawer, Input, ChoiceCard, Skeleton, Button, Spinner, KeyValueList, Avatar
test("ride-01: destino, opções na folha com alturas, embarque, busca e motorista a caminho", async ({ page }) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const frame = await openTemplate(page, "ride-01", 1100);
  const sheet = frame.getByRole("dialog");
  await expect(sheet.getByRole("heading", { name: "Where to?" })).toBeVisible();
  // A busca filtra os lugares; sem resultado, diz o que foi digitado.
  await sheet.getByRole("textbox", { name: "Destination" }).fill("zzz");
  await expect(sheet.getByText("No place matches “zzz”.")).toBeVisible();
  await sheet.getByRole("textbox", { name: "Destination" }).fill("park");
  await sheet.getByRole("button", { name: /North Park/ }).click();

  // As opções carregam com o Skeleton e chegam com a mais rápida marcada e escolhida.
  await expect(sheet.getByRole("heading", { name: "Choose a ride" })).toBeVisible();
  await expect(sheet.getByRole("radio", { name: /Economy/ })).toBeChecked();
  await expect(sheet.getByText("Fastest")).toBeVisible();
  // A alça troca de altura e diz a atual; o mapa atrás tem a rota.
  const handle = sheet.getByRole("button", { name: /^Altura do painel/ });
  await expect(handle).toHaveAccessibleName("Altura do painel: média");
  await handle.click();
  await expect(handle).toHaveAccessibleName("Altura do painel: grande");
  await expect(frame.getByRole("img", { name: "Map: pickup at 120 Acacia Street, destination 77 Birch Road" })).toBeVisible();

  await sheet.getByRole("radio", { name: /XL/ }).click();
  await sheet.getByRole("button", { name: "Choose XL" }).click();
  await expect(sheet.getByRole("heading", { name: "Confirm pickup" })).toBeVisible();
  await expect(sheet.getByText("77 Birch Road")).toBeVisible();
  await sheet.getByRole("button", { name: "Confirm pickup" }).click();
  await expect(sheet.getByText("Looking for a XL car near 120 Acacia Street")).toBeVisible();
  await expect(handle).toHaveAccessibleName("Altura do painel: pequena");
  await expect(sheet.getByRole("heading", { name: "Your driver is on the way" })).toBeVisible({ timeout: 5000 });
  await expect(sheet.getByText("RFY 2C35", { exact: true })).toBeVisible();
  await sheet.getByRole("button", { name: "Cancel ride" }).click();
  await expect(sheet.getByRole("heading", { name: "Where to?" })).toBeVisible();
  expect(errors).toEqual([]);
});

// interação: ChoiceCard, Callout, Button
test("ride-01: sem motorista para o carro escolhido, o aviso oferece o mais rápido; cancelar a busca volta às opções", async ({ page }) => {
  test.setTimeout(90000);
  const frame = await openTemplate(page, "ride-01", 1100);
  const sheet = frame.getByRole("dialog");
  await sheet.getByRole("button", { name: /Office/ }).click();
  await sheet.getByRole("radio", { name: /Comfort/ }).click();
  await sheet.getByRole("button", { name: "Choose Comfort" }).click();
  await sheet.getByRole("button", { name: "Confirm pickup" }).click();
  await sheet.getByRole("button", { name: "Cancel search" }).click();
  await expect(sheet.getByRole("heading", { name: "Choose a ride" })).toBeVisible();
  await sheet.getByRole("button", { name: "Choose Comfort" }).click();
  await sheet.getByRole("button", { name: "Confirm pickup" }).click();
  await expect(sheet.getByText("No Comfort cars nearby", { exact: true })).toBeVisible({ timeout: 5000 });
  await expect(sheet.getByRole("status").filter({ hasText: "No Comfort cars nearby" })).toHaveText("No Comfort cars nearby. Try Economy or wait a few minutes.");
  await sheet.getByRole("button", { name: "Try Economy" }).click();
  await expect(sheet.getByRole("radio", { name: /Economy/ })).toBeChecked();
});

// interação: Drawer
test("ride-01: o mapa continua ao alcance com a folha aberta e o rodapé aparece em toda altura", async ({ page }) => {
  test.setTimeout(90000);
  const frame = await openTemplate(page, "ride-01", 1100);
  const sheet = frame.getByRole("dialog");
  await sheet.getByRole("button", { name: /Central Station/ }).click();
  const choose = sheet.getByRole("button", { name: "Choose Economy" });
  await expect(choose).toBeEnabled();
  const handle = sheet.getByRole("button", { name: /^Altura do painel/ });
  for (const name of ["grande", "pequena", "média"]) {
    await handle.click();
    await expect(handle).toHaveAccessibleName(`Altura do painel: ${name}`);
    await expect(choose).toBeInViewport();
  }
  // Sem véu: o ponto do mapa acima da folha é o próprio mapa.
  const hit = await frame.locator("body").evaluate(() => document.elementFromPoint(20, 20)?.closest("svg")?.getAttribute("role"));
  expect(hit).toBe("img");
});

// interação: FilterBar, Checkbox, Range, Select, EntityCard, EmptyState
test("ride-01: em tela larga o painel fica à esquerda e o mapa mostra o embarque e o destino inteiros ao lado", async ({ page }) => {
  test.setTimeout(90000);
  const frame = await openTemplate(page, "ride-01", 1600);
  const sheet = frame.getByRole("dialog");
  await sheet.getByRole("button", { name: /Central Station/ }).click();
  await expect(sheet.getByRole("heading", { name: "Choose a ride" })).toBeVisible();
  await expect(sheet.getByRole("button", { name: /^Altura do painel/ })).toHaveCount(0);
  // Medidas dentro do iframe: o painel e o mapa no mesmo sistema de coordenadas.
  const panel = await sheet.evaluate((el) => { const r = el.getBoundingClientRect(); return { x: r.left, width: r.width }; });
  const box = await frame.locator("svg[role=img]").evaluate((svg) => {
    const map = svg.getBoundingClientRect();
    const dest = svg.querySelector("rect[rx='3']")!.getBoundingClientRect();
    const pickup = svg.querySelectorAll("circle")[1]!.getBoundingClientRect();
    return { map: map.left, right: window.innerWidth, bottom: window.innerHeight, dest: [dest.left, dest.right, dest.bottom], pickup: [pickup.left, pickup.bottom] };
  });
  expect(panel.width).toBeLessThanOrEqual(401);
  expect(box.map).toBeGreaterThanOrEqual(panel.x + panel.width - 1);
  expect(box.dest[0]).toBeGreaterThanOrEqual(box.map);
  expect(box.dest[1]).toBeLessThanOrEqual(box.right);
  expect(box.dest[2]).toBeLessThanOrEqual(box.bottom);
  expect(box.pickup[0]).toBeGreaterThanOrEqual(box.map);
  expect(box.pickup[1]).toBeLessThanOrEqual(box.bottom);
});

test("product-search-01: pílulas e painel filtram, a contagem acompanha, a ordem troca e o vazio limpa", async ({ page }) => {
  test.setTimeout(90000);
  const frame = await openTemplate(page, "product-search-01");
  const count = frame.locator("h2[aria-live]");
  await expect(count).toHaveText("9 products");
  const bar = frame.getByRole("group", { name: "Filter products" });
  await bar.getByRole("button", { name: /In stock/ }).click();
  await expect(count).toHaveText("7 products");
  await bar.getByRole("button", { name: /On sale/ }).click();
  await expect(count).toHaveText("2 products");

  // A ordem por menor preço põe o caderno antes do vaso.
  await frame.getByRole("combobox", { name: "Sort by" }).selectOption("low");
  const titles = frame.locator("ul li h3");
  await expect(titles.first()).toHaveText("Dot grid notebook");
  await frame.getByRole("combobox", { name: "Sort by" }).selectOption("high");
  await expect(titles.first()).toHaveText("Ceramic vase");

  // O painel tem todos os filtros; marca sem produto em promoção leva ao vazio.
  await bar.getByRole("button", { name: /Mais filtros|More filters/ }).click();
  const panel = frame.getByRole("dialog");
  await panel.getByText("Trama").click();
  await expect(panel.getByRole("button", { name: /0/ }).last()).toBeVisible();
  await panel.getByRole("button", { name: /Mostrar|Show/ }).last().click();
  await expect(count).toHaveText("0 products");
  await frame.getByRole("button", { name: "Clear filters" }).click();
  await expect(count).toHaveText("9 products");
});
