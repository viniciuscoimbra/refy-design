import { test, expect, type Frame, type FrameLocator, type Page } from "@playwright/test";
import { axeSource } from "./support/axe";
import { showPreview } from "./support/preview";
test.use({ screenshot: "off", trace: "off" });
const story = (mode: "light" | "dark") => `/iframe.html?id=fundamentos-playground--blocks&viewMode=story&globals=theme:refy;mode:${mode}`;

type Id = "flight-search-01" | "reviews-01";

// Abre o template na vitrine. O texto do template fica em inglês no Storybook; o dos componentes
// (filtros, calendário, datas e preços) segue o idioma do navegador, que é o português.
async function openTemplate(page: Page, id: Id, mode: "light" | "dark" = "light", width = 1280) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(story(mode));
  const root = page.getByTestId("playground");
  await root.getByRole("navigation", { name: "Escolher template" }).locator(`[data-block-target="${id}"]`).click();
  const block = root.getByRole("region", { name: `Template: ${id}`, exact: true });
  const frame = block.locator("iframe").contentFrame();
  await expect(frame.locator("[data-refy-scope]")).toBeVisible({ timeout: 15000 });
  await showPreview(block);
  return { block, frame };
}

async function innerFrame(block: ReturnType<Page["locator"]>) {
  const handle = await block.locator("iframe").elementHandle();
  return (await handle!.contentFrame())!;
}

async function axeViolations(frame: Frame) {
  await frame.addScriptTag({ content: axeSource });
  return frame.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (context: Element, options: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    const result = await axe.run(document.body, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] } });
    return result.violations.map((v) => ({ id: v.id, targets: v.nodes.map((n) => n.target) }));
  });
}

/** Ordem dos voos na lista, pelo id de cada item. */
const flightOrder = (frame: FrameLocator) => frame.locator("[data-flight]").evaluateAll((items) => items.map((item) => item.getAttribute("data-flight")));
const reviewOrder = (frame: FrameLocator) => frame.locator("[data-review]").evaluateAll((items) => items.map((item) => item.getAttribute("data-review")));
const priceOf = (frame: FrameLocator, id: string) => frame.locator(`[data-flight="${id}"]`).getByText(/^R\$\s\d+$/);

// interação: Segmented, Select
test("flight-search-01: Melhores, Mais baratos e a ordem do Select põem um voo diferente no topo", async ({ page }) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const { frame } = await openTemplate(page, "flight-search-01");
  await expect(frame.getByRole("heading", { name: "8 flights" })).toBeVisible();
  const quick = frame.getByRole("radiogroup", { name: "Show first" });
  const sort = frame.getByRole("combobox", { name: "Sort by" });
  // Melhores: tarifa + 1 real por minuto + 80 por parada. Na quarta, 10/02, o voo das 13:25 ganha.
  await expect(quick.getByRole("radio", { name: "Best" })).toBeChecked();
  expect((await flightOrder(frame))[0]).toBe("f3");
  await expect(frame.locator('[data-flight="f3"]').getByText("Best option", { exact: true })).toBeVisible();
  await expect(frame.locator('[data-flight="f2"]').getByText("Cheapest fare", { exact: true })).toBeVisible();
  await expect(frame.locator('[data-flight="f4"]').getByText("Fastest flight", { exact: true })).toBeVisible();

  await quick.getByRole("radio", { name: "Cheapest" }).click();
  await expect(sort).toHaveValue("price");
  expect(await flightOrder(frame)).toEqual(["f2", "f6", "f5", "f7", "f3", "f1", "f8", "f4"]);
  await expect(priceOf(frame, "f2")).toHaveText(/R\$\s350/);

  // Duração e partida entram como terceira opção do grupo, que segue com uma escolha marcada.
  await sort.selectOption("duration");
  await expect(quick.getByRole("radio", { name: "Fastest" })).toBeChecked();
  expect((await flightOrder(frame))[0]).toBe("f4");
  await sort.selectOption("departure");
  await expect(quick.getByRole("radio", { name: "Earliest" })).toBeChecked();
  await expect(quick.getByRole("radio", { name: "Fastest" })).toHaveCount(0);
  expect((await flightOrder(frame))[0]).toBe("f8");
  // Pelo teclado: Tab chega no grupo e as setas voltam para Melhores.
  await quick.getByRole("radio", { name: "Earliest" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(quick.getByRole("radio", { name: "Best" })).toBeChecked();
  await expect(sort).toHaveValue("best");
  expect((await flightOrder(frame))[0]).toBe("f3");
  expect(errors).toEqual([]);
});

// interação: FilterBar, Segmented, Checkbox, EmptyState
test("flight-search-01: filtros mudam a contagem, a combinação sem voo mostra o vazio e Limpar volta tudo", async ({ page }) => {
  test.setTimeout(90000);
  const { frame } = await openTemplate(page, "flight-search-01");
  const bar = frame.getByRole("group", { name: "Filter flights" });

  await bar.getByRole("button", { name: "Stops", exact: true }).click();
  await frame.getByRole("radiogroup", { name: "Stops" }).getByRole("radio", { name: "Nonstop" }).click();
  await page.keyboard.press("Escape");
  await expect(frame.getByRole("heading", { name: "4 flights" })).toBeVisible();
  await expect(bar.getByRole("button", { name: "Stops: Nonstop" })).toBeVisible();

  await bar.getByRole("button", { name: "Checked bag" }).click();
  await expect(bar.getByRole("button", { name: "Checked bag" })).toHaveAttribute("aria-pressed", "true");
  await expect(frame.getByRole("heading", { name: "2 flights" })).toBeVisible();
  expect((await flightOrder(frame)).sort()).toEqual(["f1", "f4"]);

  await bar.getByRole("button", { name: "Departure time", exact: true }).click();
  await frame.getByRole("radiogroup", { name: "Departure time" }).getByRole("radio", { name: "Afternoon" }).click();
  await page.keyboard.press("Escape");
  await expect(frame.getByRole("heading", { name: "0 flights" })).toBeVisible();
  await expect(frame.getByText("No flights match these filters")).toBeVisible();
  await expect(frame.getByText("No fares with these filters.")).toBeVisible();

  await frame.getByRole("button", { name: "Clear filters" }).click();
  await expect(frame.getByRole("heading", { name: "8 flights" })).toBeVisible();

  await bar.getByRole("button", { name: "Airlines", exact: true }).click();
  // O input nativo fica sob o desenho da caixa: o clique vai no rótulo, como a pessoa faz.
  await frame.getByRole("dialog", { name: "Airlines" }).getByText("Pinewing").click();
  await expect(frame.getByRole("checkbox", { name: "Pinewing" })).toBeChecked();
  await page.keyboard.press("Escape");
  await expect(frame.getByRole("heading", { name: "2 flights" })).toBeVisible();
  await expect(bar.getByRole("button", { name: "Airlines: Pinewing" })).toBeVisible();
  await bar.getByRole("button", { name: "Limpar", exact: true }).click();
  await expect(frame.getByRole("heading", { name: "8 flights" })).toBeVisible();
});

// interação: Calendar, Drawer, Charts, Button, EntityCard
test("flight-search-01: o dia escolhido no calendário muda as tarifas, e o gráfico leva ao dia mais barato", async ({ page }) => {
  test.setTimeout(90000);
  const { frame } = await openTemplate(page, "flight-search-01");
  await expect(priceOf(frame, "f3")).toHaveText(/R\$\s500/);
  // Na quarta 10/02 o dia mais barato da janela é o escolhido: não há botão para ir até ele.
  await expect(frame.getByText(/^Cheapest in these two weeks: .*R\$\s350$/)).toBeVisible();
  await expect(frame.getByRole("button", { name: /^Fly on/ })).toHaveCount(0);

  await frame.getByRole("button", { name: /^Departure:/ }).click();
  const drawer = frame.getByRole("dialog", { name: "Departure date" });
  await expect(drawer).toBeVisible();
  // O menor preço do dia vai no nome do botão, junto da palavra que diz que é o mais barato.
  await expect(drawer.getByRole("gridcell", { name: /^10, R\$\s350, cheapest day, / })).toBeVisible();
  await drawer.getByRole("gridcell", { name: /^16, R\$\s360, lowest fare, / }).click();
  await drawer.getByRole("button", { name: "Show 8 flights" }).click();
  await expect(drawer).toHaveCount(0);
  await expect(priceOf(frame, "f3")).toHaveText(/R\$\s530/);
  await expect(priceOf(frame, "f2")).toHaveText(/R\$\s360/);

  await frame.getByRole("button", { name: /^Fly on 10/ }).click();
  await expect(priceOf(frame, "f3")).toHaveText(/R\$\s500/);
  await expect(frame.getByRole("button", { name: /^Fly on/ })).toHaveCount(0);

  // O nome do botão leva o voo; escolher mantém o foco nele e mostra a barra para seguir.
  const pick = frame.locator('[data-flight="f4"] button[aria-pressed]');
  await expect(pick).toHaveAccessibleName(/^Pick flight Halden Air, .*R\$\s610$/);
  await pick.focus();
  await page.keyboard.press("Enter");
  await expect(pick).toHaveAttribute("aria-pressed", "true");
  // O nome começa pelo texto visível também depois da escolha.
  await expect(pick).toHaveAccessibleName(/^Picked Halden Air, /);
  await expect(pick).toBeFocused();
  await expect(frame.getByRole("status").filter({ hasText: "Halden Air" })).toContainText(/R\$\s610/);
  // A resposta do Continuar aparece na própria barra, que fica na tela, e o foco fica no botão.
  const go = frame.getByRole("button", { name: "Continue" });
  await go.focus();
  await page.keyboard.press("Enter");
  const next = frame.getByRole("status").filter({ hasText: "Next: passenger details" });
  await expect(next).toBeVisible();
  await expect(frame.getByRole("button", { name: "Change flight" })).toBeFocused();
});

// interação: FilterBar, Select, EmptyState
test("reviews-01: média e total fixos, filtros por estrela e compra verificada, ordem e vazio", async ({ page }) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const { frame } = await openTemplate(page, "reviews-01");
  await expect(frame.getByText("3,5", { exact: true })).toBeVisible();
  await expect(frame.getByText("Average of 10 reviews")).toBeVisible();
  await expect(frame.getByRole("heading", { name: "10 reviews" })).toBeVisible();
  // Barras por estrela com a contagem: 3, 3, 1, 2 e 1.
  const stars = frame.getByRole("list", { name: "Reviews by star" });
  await expect(stars.getByRole("button", { name: /^5 stars ?3 reviews$/ })).toBeVisible();
  await expect(stars.getByRole("button", { name: /^3 stars ?1 review$/ })).toBeVisible();

  expect((await reviewOrder(frame))[0]).toBe("r1");
  await frame.getByRole("combobox", { name: "Sort by" }).selectOption("helpful");
  expect(await reviewOrder(frame)).toEqual(["r2", "r6", "r7", "r4", "r3", "r5", "r10", "r1", "r8", "r9"]);

  await expect(frame.getByRole("status").filter({ hasText: "Sorted by most helpful." })).toHaveCount(1);
  const bar = frame.getByRole("group", { name: "Filter reviews" });
  await stars.getByRole("button", { name: /^5 stars/ }).click();
  await expect(stars.getByRole("button", { name: /^5 stars/ })).toHaveAttribute("aria-pressed", "true");
  await expect(frame.getByRole("heading", { name: "3 of 10 reviews" })).toBeVisible();
  await stars.getByRole("button", { name: /^2 stars/ }).click();
  await expect(frame.getByRole("heading", { name: "5 of 10 reviews" })).toBeVisible();
  await bar.getByRole("button", { name: "Verified purchase" }).click();
  await expect(frame.getByRole("heading", { name: "4 of 10 reviews" })).toBeVisible();
  expect(await reviewOrder(frame)).toEqual(["r4", "r10", "r1", "r8"]);
  // A média e o total do topo não mudam com o filtro.
  await expect(frame.getByText("Average of 10 reviews")).toBeVisible();

  await stars.getByRole("button", { name: /^5 stars/ }).click();
  await stars.getByRole("button", { name: /^2 stars/ }).click();
  await stars.getByRole("button", { name: /^1 star/ }).click();
  await expect(frame.getByRole("heading", { name: "0 of 10 reviews" })).toBeVisible();
  await expect(frame.getByText("No reviews match these filters")).toBeVisible();
  await frame.getByRole("button", { name: "Clear filters" }).click();
  await expect(frame.getByRole("heading", { name: "10 reviews" })).toBeVisible();
  await expect(bar.getByRole("button", { name: "Verified purchase" })).toHaveAttribute("aria-pressed", "false");
  expect(errors).toEqual([]);
});

for (const mode of ["light", "dark"] as const) {
  for (const id of ["flight-search-01", "reviews-01"] as const) {
    test(`${id} sem violações do axe (${mode})`, async ({ page }) => {
      test.setTimeout(90000);
      const { block, frame } = await openTemplate(page, id, mode);
      const inner = await innerFrame(block);
      expect(await axeViolations(inner), "página").toEqual([]);
      if (id === "flight-search-01") {
        await frame.getByRole("button", { name: /^Departure:/ }).click();
        await expect(frame.getByRole("dialog", { name: "Departure date" })).toBeVisible();
        expect(await axeViolations(inner), "calendário aberto").toEqual([]);
      } else {
        await frame.getByRole("list", { name: "Reviews by star" }).getByRole("button", { name: /^1 star/ }).click();
        await frame.getByRole("group", { name: "Filter reviews" }).getByRole("button", { name: "Verified purchase" }).click();
        await expect(frame.getByText("No reviews match these filters")).toBeVisible();
        expect(await axeViolations(inner), "estado vazio").toEqual([]);
      }
    });
  }
}

// Celular e direita para a esquerda: sem rolagem lateral, e o título vai para o lado do início.
for (const id of ["flight-search-01", "reviews-01"] as const) {
  test(`${id} no celular e em RTL sem rolagem lateral`, async ({ page }) => {
    test.setTimeout(90000);
    const { block, frame } = await openTemplate(page, id);
    await page.getByRole("radiogroup", { name: "Largura da prévia", exact: true }).getByRole("radio", { name: "Celular", exact: true }).click();
    await expect.poll(() => block.locator("iframe").evaluate((el) => Math.round(el.getBoundingClientRect().width))).toBe(375);
    const overflow = () => frame.locator("html").evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(await overflow()).toBeLessThanOrEqual(0);
    await frame.locator("html").evaluate((el) => (el.dir = "rtl"));
    expect(await overflow()).toBeLessThanOrEqual(0);
    const h1 = await frame.getByRole("heading", { level: 1 }).evaluate((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      const text = range.getBoundingClientRect();
      return { right: Math.round(text.right), width: document.documentElement.clientWidth };
    });
    expect(h1.width - h1.right).toBeLessThan(40);
  });
}
