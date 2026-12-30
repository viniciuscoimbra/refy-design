import { test, expect, type Page } from "@playwright/test";
import { showPreview } from "./support/preview";
test.use({ screenshot: "off", trace: "off" });
// O template é desenhado para o Tema Vidro (material de vidro) e precisa continuar legível nos outros.
const story = (theme: string) => `/iframe.html?id=fundamentos-playground--blocks&viewMode=story&globals=theme:${theme};mode:light`;

// Abre bento-01 na vitrine e devolve a região e o documento do iframe (textos do template em inglês).
async function openBento(page: Page, theme = "vidro") {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(story(theme));
  const root = page.getByTestId("playground");
  await root.getByRole("navigation", { name: "Escolher template" }).locator('[data-block-target="bento-01"]').click();
  const block = root.getByRole("region", { name: "Template: bento-01", exact: true });
  const frame = block.locator("iframe").contentFrame();
  await expect(frame.locator("[data-refy-scope]")).toBeVisible({ timeout: 15000 });
  // Prévia inteira na tela: ver tests/support/preview.ts.
  await showPreview(block);
  await expect(frame.getByTestId("bento-grid")).toBeVisible();
  return { block, frame };
}

test("bento-01: grade de 12 colunas no desktop com os blocos pedidos", async ({ page }) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const { frame } = await openBento(page);
  const tracks = await frame.getByTestId("bento-grid").evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length);
  expect(tracks).toBe(12);
  const span = (testId: string) => frame.getByTestId(testId).evaluate((el) => getComputedStyle(el).gridColumnStart);
  expect(await span("bento-hero")).toBe("span 8");
  expect(await span("bento-headline")).toBe("span 4");
  expect(await span("bento-editorial")).toBe("span 8");
  for (const id of ["bento-indicator-1", "bento-indicator-2", "bento-indicator-3"]) expect(await span(id)).toBe("span 4");
  // O botão "See neighborhoods" leva a uma tabela de verdade, com o aluguel de cada bairro em reais.
  expect(await span("bento-neighborhoods")).toBe("1");
  const table = frame.getByRole("table", { name: /by neighborhood/ });
  await expect(table.getByRole("row")).toHaveCount(7);
  await expect(table.getByRole("cell", { name: /R\$\s?3[.,]900/ })).toBeVisible();
  await expect(frame.getByText("Example data")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("bento-01: a pílula de menu fica no topo ao rolar e marca a seção escolhida", async ({ page }) => {
  test.setTimeout(90000);
  // A prévia aberta sozinha na janela: dentro da vitrine, o histórico é um só com o da página do
  // Storybook, e o history.back() do fim às vezes voltava a página de fora (o iframe sumia e o teste
  // esperava 90 s no CI Linux). Aqui o histórico é só o do template.
  const { block } = await openBento(page);
  const src = await block.locator("iframe").getAttribute("src");
  // A janela volta à altura normal: showPreview a esticou até o fim do iframe, e o template sozinho
  // precisa ser mais alto que ela para rolar.
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(new URL(src!, page.url()).href);
  await expect(page.locator("[data-refy-scope]")).toBeVisible({ timeout: 15000 });
  const frame = page;
  const nav = frame.getByRole("navigation", { name: "Main" });
  const link = (name: string) => nav.getByRole("link", { name });
  await expect(link("Overview")).toHaveAttribute("aria-current", "location");
  // Rolar o documento não leva a pílula embora: ela continua no alto da janela.
  const scrolled = await frame.locator("html").evaluate((el) => { el.scrollTop = 600; return el.scrollTop; });
  expect(scrolled).toBeGreaterThan(0);
  await expect.poll(() => nav.evaluate((el) => Math.round(el.getBoundingClientRect().top))).toBeLessThan(60);
  expect(await nav.evaluate((el) => el.getBoundingClientRect().top)).toBeGreaterThanOrEqual(0);
  // Escolher outra seção move o destaque e o aria-current, também pelo endereço.
  await link("Method").click();
  await expect(link("Method")).toHaveAttribute("aria-current", "location");
  await expect(link("Overview")).not.toHaveAttribute("aria-current", /.+/);
  await frame.locator("html").evaluate(() => { window.location.hash = "neighborhoods"; });
  await expect(link("Neighborhoods")).toHaveAttribute("aria-current", "location");
  await expect(link("Method")).not.toHaveAttribute("aria-current", /.+/);
  // Voltar pelo histórico até o endereço sem hash marca de novo a primeira seção.
  await page.goBack();
  await expect(link("Method")).toHaveAttribute("aria-current", "location");
  await page.goBack();
  await expect(link("Overview")).toHaveAttribute("aria-current", "location");
});

// interação: Segmented, Button
test("bento-01: Tab mostra o foco nos links e as setas trocam o período", async ({ page }) => {
  test.setTimeout(90000);
  // A prévia aberta sozinha na janela: dentro da vitrine, o histórico é um só com o da página do
  // Storybook, e o history.back() do fim às vezes voltava a página de fora (o iframe sumia e o teste
  // esperava 90 s no CI Linux). Aqui o histórico é só o do template.
  const { block } = await openBento(page);
  const src = await block.locator("iframe").getAttribute("src");
  // A janela volta à altura normal: showPreview a esticou até o fim do iframe, e o template sozinho
  // precisa ser mais alto que ela para rolar.
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(new URL(src!, page.url()).href);
  await expect(page.locator("[data-refy-scope]")).toBeVisible({ timeout: 15000 });
  const frame = page;
  const nav = frame.getByRole("navigation", { name: "Main" });
  await nav.getByRole("link", { name: "Overview" }).focus();
  await page.keyboard.press("Tab");
  const next = nav.getByRole("link", { name: "Neighborhoods" });
  await expect(next).toBeFocused();
  // Foco visível de fato: contorno ou anel desenhado, não só a pseudo-classe.
  const ring = await next.evaluate((el) => { const s = getComputedStyle(el); return { outline: s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0, shadow: s.boxShadow !== "none" }; });
  expect(ring.outline || ring.shadow).toBe(true);

  const headline = frame.getByTestId("bento-headline");
  await expect(headline).toContainText(/R\$\s2\.850/);
  await expect(headline).toContainText("vs. last month");
  await headline.getByRole("radio", { name: "Month" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(headline.getByRole("radio", { name: "Year" })).toBeChecked();
  await expect(headline).toContainText(/R\$\s2\.710/);
  await expect(headline).toContainText("vs. last year");
});

test("bento-01: uma coluna no celular, sem rolagem lateral, também no tema Refy", async ({ page }) => {
  test.setTimeout(90000);
  for (const theme of ["vidro", "refy-site"]) {
    const { frame } = await openBento(page, theme);
    await page.getByRole("radiogroup", { name: "Largura da prévia", exact: true }).getByRole("radio", { name: "Celular", exact: true }).click();
    // Espera na própria página, sem uma leitura por vez de fora: com a máquina ocupada, uma
    // leitura de fora ficava presa além dos 5 s da sonda, mesmo com a prévia já em 375 px.
    await page.waitForFunction((name) => {
      const region = [...document.querySelectorAll("section[aria-label]")].find((el) => el.getAttribute("aria-label") === name);
      const iframe = region?.querySelector("iframe");
      return !!iframe && Math.round(iframe.getBoundingClientRect().width) === 375;
    }, "Template: bento-01");
    const grid = frame.getByTestId("bento-grid");
    const tracks = await grid.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length);
    expect(tracks).toBe(1);
    await expect(frame.getByRole("navigation", { name: "Main" })).toBeVisible();
    const overflow = await frame.locator("html").evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  }
});
