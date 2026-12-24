import { test, expect } from "@playwright/test";
import type { Locator, Page } from "@playwright/test";
import { axeSource } from "./support/axe";
// SiteHeader (24/12): benchmark de sites, cinco cabeçalhos diferentes para o mesmo pedido e logo claro
// sumindo no fundo claro. Aqui: ação sempre à vista, links na gaveta no celular, gaveta cobrindo a
// tela mesmo com o cabeçalho fixo, e o logo sempre com contraste, medido pela cor e não só pela presença.
test.use({ screenshot: "off", trace: "off", locale: "en-US" });
const story = (page: Page, id: string, mode = "light") =>
  page.goto(`/iframe.html?id=${id}&viewMode=story&globals=theme:refy;mode:${mode}`);

async function noAxeViolations(page: Page) {
  await page.addScriptTag({ content: axeSource });
  const violations = await page.evaluate(async () => {
    const result = await (window as unknown as { axe: { run: (el: Element, opts: object) => Promise<{ violations: { id: string; nodes: unknown[] }[] }> } }).axe.run(document.body, { runOnly: ["wcag2a", "wcag2aa"] });
    return result.violations.map((v) => `${v.id} (${v.nodes.length})`);
  });
  expect(violations).toEqual([]);
}

/** Contraste WCAG entre duas cores rgb()/rgba() que o navegador devolve. */
function contrast(a: string, b: string) {
  const lum = (c: string) => {
    const [r, g, bl] = (c.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number).map((n) => {
      const s = n / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}
/** Cor de fundo efetiva atrás do logo: a placa, se houver, ou a do cabeçalho. */
async function logoBackdrop(header: Locator) {
  return header.evaluate((node) => {
    const home = node.querySelector("a") as HTMLElement;
    const plate = getComputedStyle(home).backgroundColor;
    const transparent = plate === "transparent" || plate.endsWith(", 0)");
    return { plate: transparent ? null : plate, bar: getComputedStyle(node).backgroundColor, ink: getComputedStyle(home).color };
  });
}

for (const mode of ["light", "dark"]) {
  // interação: SiteHeader
  test(`SiteHeader: logo em currentColor legível nos dois tons (${mode})`, async ({ page }) => {
    for (const id of ["components-organisms-siteheader--padrao", "components-organisms-siteheader--marca"]) {
      await story(page, id, mode);
      const header = page.getByRole("banner");
      const { plate, bar, ink } = await logoBackdrop(header);
      expect(plate, `${id}: SVG em currentColor não leva placa`).toBeNull();
      expect(contrast(ink, bar), `${id}: ${ink} sobre ${bar}`).toBeGreaterThanOrEqual(3);
      await noAxeViolations(page);
    }
  });
}

test("SiteHeader: logo de imagem escolhe a versão do fundo ou vai sobre placa do tom contrário", async ({ page }) => {
  await story(page, "components-organisms-siteheader--logo-de-imagem");
  const headers = page.getByRole("banner");
  await expect(headers).toHaveCount(4);
  const expected = [
    { src: "%231a1a1a", plate: null }, // escuro sobre superfície clara
    { src: "%23ffffff", plate: null }, // marca com logoInverse: usa o claro
    { src: "%231a1a1a", plate: "light" }, // marca sem logoInverse: escuro sobre placa clara
    { src: "%23ffffff", plate: "dark" }, // só o claro sobre superfície clara: placa escura
  ];
  for (const [i, want] of expected.entries()) {
    const header = headers.nth(i);
    await expect(header.locator("img")).toHaveAttribute("src", new RegExp(want.src));
    const home = header.getByRole("link", { name: "Casa Lume, home" });
    if (want.plate) await expect(home).toHaveAttribute("data-plate", want.plate);
    else await expect(home).not.toHaveAttribute("data-plate", /.+/);
    const { plate, bar } = await logoBackdrop(header);
    const behind = plate ?? bar;
    // A tinta do logo é #1a1a1a ou #ffffff: o fundo atrás dela tem de dar contraste.
    const ink = want.src === "%23ffffff" ? "rgb(255, 255, 255)" : "rgb(26, 26, 26)";
    expect(contrast(ink, behind), `cabeçalho ${i + 1}: ${ink} sobre ${behind}`).toBeGreaterThanOrEqual(3);
  }
});

for (const width of [320, 390]) {
  test(`SiteHeader a ${width} px: ação à vista, links na gaveta que cobre a tela, sem rolagem lateral`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await story(page, "components-organisms-siteheader--com-roteador");
    const header = page.getByRole("banner");
    await expect(header.getByRole("link", { name: "Book a stay" })).toBeVisible();
    await expect(header.getByRole("navigation")).toBeHidden();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const menu = header.getByRole("button", { name: "Menu" });
    await menu.click();
    const drawer = page.getByRole("dialog", { name: "Menu" });
    await expect(drawer).toBeVisible();
    // Irmã do cabeçalho fixo: a gaveta não fica presa dentro dele.
    const box = await drawer.boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(700);
    await drawer.getByRole("link", { name: "About" }).click();
    await expect(drawer).toBeHidden();
    await expect(page.getByTestId("pagina")).toHaveText("about");
    await expect(menu).toBeFocused();
    await noAxeViolations(page);
  });
}

test("SiteHeader largo: links e submenu no NavigationMenu, Menu escondido, Esc fecha a gaveta", async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 700 });
  await story(page, "components-organisms-siteheader--com-roteador");
  const header = page.getByRole("banner");
  await expect(header.getByRole("button", { name: "Menu" })).toBeHidden();
  await header.getByRole("link", { name: "Contact" }).click();
  await expect(page.getByTestId("pagina")).toHaveText("contact");
  await expect(header.getByRole("link", { name: "Contact" })).toHaveAttribute("aria-current", "page");
  await header.getByRole("button", { name: /Experiences/ }).click();
  await page.getByRole("menuitem", { name: "Spa" }).click();
  await expect(page.getByTestId("pagina")).toHaveText("spa");
});

test("SiteHeader sem roteador: item de submenu segue o próprio href", async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 700 });
  await story(page, "components-organisms-siteheader--padrao");
  await page.getByRole("banner").getByRole("button", { name: /Experiences/ }).click();
  await page.getByRole("menuitem", { name: "Tours" }).click();
  await expect.poll(() => page.evaluate(() => location.hash)).toBe("#tours");
});

// interação: Section
test("Section width: content e wide centram com largura do tema; full vai de ponta a ponta", async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 900 });
  await story(page, "components-organisms-section--larguras");
  const sections = page.locator("section");
  await expect(sections).toHaveCount(3);
  // Medido contra o pai: o story pode ter margem própria em volta das seções.
  const boxes = await sections.evaluateAll((all) => all.map((el) => {
    const own = el.getBoundingClientRect();
    const parent = (el.parentElement as HTMLElement).getBoundingClientRect();
    return { width: own.width, left: own.left - parent.left, parent: parent.width };
  }));
  const rem = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
  expect(boxes[0].parent).toBeGreaterThan(90 * rem);
  expect(boxes[0].width).toBeCloseTo(72 * rem, 0);
  expect(boxes[0].left).toBeCloseTo((boxes[0].parent - 72 * rem) / 2, 0);
  expect(boxes[1].width).toBeCloseTo(90 * rem, 0);
  expect(boxes[2].width).toBeCloseTo(boxes[2].parent, 0);
});
