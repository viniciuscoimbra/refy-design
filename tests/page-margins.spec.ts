import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
// Página sem contêiner (SiteHeader, Hero, Section): no celular, título e texto encostavam na borda e
// o nome do site sumia do cabeçalho. A margem vem do refy só quando a peça ocupa a janela; dentro de
// um contêiner mais estreito nada muda, e width="full" continua de ponta a ponta.
test.use({ screenshot: "off", trace: "off", locale: "en-US" });
// O canvas do Storybook tem padding próprio; aqui a página ocupa a janela, como num app.
async function open(page: Page, skin: string) {
  await page.goto(`/iframe.html?id=verification-page-margins--sem-container&viewMode=story&globals=theme:${skin};mode:light`);
  await page.addStyleTag({ content: ".refy-canvas { padding: 0 !important; }" });
}
const box = async (page: Page, testId: string) => {
  const el = page.getByTestId(testId);
  return el.evaluate((node) => {
    const style = getComputedStyle(node);
    return { left: parseFloat(style.paddingLeft), right: parseFloat(style.paddingRight) };
  });
};

for (const skin of ["refy", "refy-site"]) for (const width of [390, 1440]) test(`margem de página: ${skin} em ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  await open(page, skin);
  await expect(page.getByTestId("hero")).toBeVisible();
  const gutter = await page.evaluate(() => {
    const probe = document.createElement("div");
    probe.style.paddingLeft = "var(--section-padding-inline, var(--space-4, 16px))";
    document.body.append(probe);
    const value = parseFloat(getComputedStyle(probe).paddingLeft);
    probe.remove();
    return value;
  });
  expect(gutter).toBeGreaterThan(0);
  for (const id of ["hero", "split", "stacked", "columns"]) expect(await box(page, id), id).toEqual({ left: gutter, right: gutter });
  // O texto do Hero e da Section split fica dentro da margem, nos dois lados.
  for (const id of ["split-text"]) {
    const rect = await page.getByTestId(id).boundingBox();
    expect(rect!.x, id).toBeGreaterThanOrEqual(gutter - 0.5);
    expect(rect!.x + rect!.width, id).toBeLessThanOrEqual(width - gutter + 0.5);
  }
  const title = await page.getByTestId("hero").locator("h1").boundingBox();
  expect(title!.x).toBeGreaterThanOrEqual(gutter - 0.5);
  expect(title!.x + title!.width).toBeLessThanOrEqual(width - gutter + 0.5);
  expect(await box(page, "full")).toEqual({ left: 0, right: 0 });
  // Dentro de um contêiner (Section wide, Card) a seção não ganha margem de novo.
  expect(await box(page, "nested")).toEqual({ left: 0, right: 0 });
  expect(await box(page, "in-card")).toEqual({ left: 0, right: 0 });
});

for (const width of [320, 390, 1440]) test(`SiteHeader sem logo mostra o nome do site em ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 800 });
  await open(page, "refy");
  const home = page.getByRole("link", { name: "Clara Menezes" });
  await expect(home).toBeVisible();
  await expect(home).toHaveText("Clara Menezes");
  const [homeBox, action] = [await home.boundingBox(), await page.getByRole("link", { name: "Contact" }).boundingBox()];
  expect(homeBox!.width).toBeGreaterThan(20);
  expect(homeBox!.x + homeBox!.width).toBeLessThanOrEqual(action!.x);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

// 1.37.0: num site novo, a Section depois do Hero não alinhava com o cabeçalho. Com width="content"
// no Hero e nas Sections, o começo e o fim do conteúdo batem com o do SiteHeader.
for (const width of [1440, 390]) test(`Hero e Section em content alinham com o SiteHeader em ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(`/iframe.html?id=verification-page-margins--com-cabecalho&viewMode=story&globals=theme:refy;mode:light`);
  await page.addStyleTag({ content: ".refy-canvas { padding: 0 !important; }" });
  await expect(page.getByTestId("hero")).toBeVisible();
  const inner = (testId: string | null) => page.evaluate((id) => {
    const el = id ? document.querySelector(`[data-testid="${id}"]`)! : document.querySelector("header")!.firstElementChild!;
    const r = el.getBoundingClientRect(), s = getComputedStyle(el);
    return [Math.round(r.left + parseFloat(s.paddingLeft)), Math.round(r.right - parseFloat(s.paddingRight))];
  }, testId);
  const header = await inner(null);
  for (const id of ["hero", "workshop", "spaces"]) expect(await inner(id), id).toEqual(header);
});
