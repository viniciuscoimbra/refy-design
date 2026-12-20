import { test, expect } from "@playwright/test";
import type { Locator, Page } from "@playwright/test";
import { readFileSync } from "node:fs";
test.use({ screenshot: "off", trace: "off" });
const axe = readFileSync("node_modules/axe-core/axe.min.js", "utf8");
const story = (page: Page, id: string, mode = "light") =>
  page.goto(`/iframe.html?id=${id}&viewMode=story&globals=theme:refy;mode:${mode}`);
async function noAxeViolations(page: Page) {
  await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => undefined))));
  await page.addScriptTag({ content: axe });
  const violations = await page.evaluate(async () => {
    const result = await (window as unknown as { axe: { run: (el: Element, opts: object) => Promise<{ violations: { id: string; nodes: unknown[] }[] }> } }).axe.run(document.querySelector("#storybook-root")!, { resultTypes: ["violations"] });
    return result.violations.map((v) => `${v.id} (${v.nodes.length})`);
  });
  expect(violations).toEqual([]);
}
/** Clica no ponto do quadro que fica a `share` (0–1) do início, no eixo pedido. */
async function pointAt(frame: Locator, share: number, axis: "x" | "y" = "x") {
  const box = (await frame.boundingBox())!;
  return axis === "x" ? { x: box.x + box.width * share, y: box.y + box.height / 2 } : { x: box.x + box.width / 2, y: box.y + box.height * share };
}
const now = async (slider: Locator) => Number(await slider.getAttribute("aria-valuenow"));
/** Contraste WCAG entre duas cores `rgb()` calculadas pelo navegador. */
const contrast = (a: string, b: string) => {
  const lum = (c: string) => {
    const [r, g, bl] = c.match(/[\d.]+/g)!.slice(0, 3).map((n) => {
      const v = Number(n) / 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

for (const mode of ["light", "dark"]) {
  // interação: CompareSlider
  test(`CompareSlider: divisória é slider com valor falado, setas, Shift, PageUp/PageDown, Home/End e axe (${mode})`, async ({ page }) => {
    await story(page, "components-molecules-compareslider--padrao", mode);
    const slider = page.getByRole("slider", { name: "Before and after" });
    await expect(slider).toHaveAttribute("aria-valuenow", "50");
    await expect(slider).toHaveAttribute("aria-valuetext", "Before 50%, After 50%");
    await expect(slider).toHaveAttribute("aria-orientation", "horizontal");
    await page.keyboard.press("Tab");
    await expect(slider).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(slider).toHaveAttribute("aria-valuenow", "51");
    await page.keyboard.press("Shift+ArrowRight");
    await expect(slider).toHaveAttribute("aria-valuenow", "61");
    await expect(slider).toHaveAttribute("aria-valuetext", "Before 61%, After 39%");
    await page.keyboard.press("ArrowLeft");
    await expect(slider).toHaveAttribute("aria-valuenow", "60");
    await page.keyboard.press("PageDown");
    await expect(slider).toHaveAttribute("aria-valuenow", "50");
    await page.keyboard.press("PageUp");
    await expect(slider).toHaveAttribute("aria-valuenow", "60");
    await page.keyboard.press("Home");
    await expect(slider).toHaveAttribute("aria-valuenow", "0");
    await page.keyboard.press("ArrowLeft");
    await expect(slider).toHaveAttribute("aria-valuenow", "0");
    await page.keyboard.press("End");
    await expect(slider).toHaveAttribute("aria-valuetext", "Before 100%, After 0%");
    // O rótulo do lado que some esmaece, mas continua fora da árvore de acessibilidade.
    await expect(page.getByText("After", { exact: true })).toHaveCSS("opacity", "0");
    await page.keyboard.press("Home");
    await noAxeViolations(page);
    // Foco visível sobre a foto.
    await page.keyboard.press("ArrowRight");
    expect(await slider.evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe("none");
  });
}

test("CompareSlider: clicar em qualquer ponto leva a divisória até ali e o arraste com o ponteiro a acompanha", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await story(page, "components-molecules-compareslider--padrao");
  const slider = page.getByRole("slider", { name: "Before and after" });
  const frame = page.locator("#storybook-root img").first().locator("../..");
  const start = await pointAt(frame, 0.25);
  await page.mouse.click(start.x, start.y);
  await expect.poll(() => now(slider)).toBeGreaterThanOrEqual(24);
  expect(await now(slider)).toBeLessThanOrEqual(26);
  await expect(slider).toBeFocused();
  // A camada "depois" é recortada, não redesenhada: as duas imagens continuam inteiras no DOM.
  const after = frame.locator("> div").nth(1);
  expect(await after.evaluate((el) => getComputedStyle(el).clipPath)).toMatch(/^inset\(0(px)? 0(px)? 0(px)? 2[456](\.\d+)?%\)$/);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  const end = await pointAt(frame, 0.75);
  await page.mouse.move(end.x, end.y, { steps: 6 });
  await page.mouse.up();
  await expect.poll(() => now(slider)).toBeGreaterThanOrEqual(74);
  expect(await now(slider)).toBeLessThanOrEqual(76);
  // Alvo de toque da alça ≥ 24 px; a posição não tem transição (segue o ponteiro) e o rótulo para com prefers-reduced-motion.
  const box = (await slider.boundingBox())!;
  expect(box.width).toBeGreaterThanOrEqual(24);
  expect(box.height).toBeGreaterThanOrEqual(24);
  expect(parseFloat(await after.evaluate((el) => getComputedStyle(el).transitionDuration))).toBeLessThan(0.01);
  expect(parseFloat(await page.getByText("Before", { exact: true }).evaluate((el) => getComputedStyle(el).transitionDuration))).toBeLessThan(0.01);
  // O arraste não seleciona texto nem arrasta a imagem.
  expect(await page.evaluate(() => String(window.getSelection()))).toBe("");
});

test("CompareSlider vertical: seta para baixo desce a divisória e o clique segue a altura", async ({ page }) => {
  await story(page, "components-molecules-compareslider--vertical");
  const slider = page.getByRole("slider", { name: "Before and after" });
  await expect(slider).toHaveAttribute("aria-orientation", "vertical");
  await slider.focus();
  await page.keyboard.press("ArrowDown");
  await expect(slider).toHaveAttribute("aria-valuenow", "51");
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("ArrowUp");
  await expect(slider).toHaveAttribute("aria-valuenow", "49");
  const frame = page.locator("#storybook-root img").first().locator("../..");
  const point = await pointAt(frame, 0.3, "y");
  await page.mouse.click(point.x, point.y);
  await expect.poll(() => now(slider)).toBeGreaterThanOrEqual(29);
  expect(await now(slider)).toBeLessThanOrEqual(31);
  await noAxeViolations(page);
});

test("CompareSlider: controlado pelo app, rótulos próprios no valor falado e RTL invertendo as setas", async ({ page }) => {
  await story(page, "components-molecules-compareslider--controlado");
  const slider = page.getByRole("slider", { name: "Before and after" });
  await page.getByRole("button", { name: "Show after" }).click();
  await expect(slider).toHaveAttribute("aria-valuenow", "0");
  await expect(page.locator("output")).toHaveText("0%");
  await slider.focus();
  await page.keyboard.press("Shift+ArrowRight");
  await expect(page.locator("output")).toHaveText("10%");

  await story(page, "components-molecules-compareslider--rotulos-proprios");
  const custom = page.getByRole("slider", { name: "Before and after" });
  await expect(custom).toHaveAttribute("aria-valuetext", "Original 30%, Edited 70%");
  await page.evaluate(() => document.documentElement.setAttribute("dir", "rtl"));
  await custom.focus();
  await page.keyboard.press("ArrowRight");
  await expect(custom).toHaveAttribute("aria-valuenow", "29");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await expect(custom).toHaveAttribute("aria-valuenow", "31");

  await story(page, "components-molecules-compareslider--sem-rotulos");
  await expect(page.getByText("Before", { exact: true })).toHaveCount(0);
  await noAxeViolations(page);
});

for (const mode of ["light", "dark"]) {
  // interação: VariantPicker
  test(`VariantPicker: radiogroup com uma parada de Tab, setas escolhem, esgotada recebe foco sem ser escolhida e axe (${mode})`, async ({ page }) => {
    await story(page, "components-molecules-variantpicker--padrao", mode);
    const group = page.getByRole("radiogroup", { name: "Color" });
    await expect(page.locator("#storybook-root")).toContainText("Color:Navy");
    const radios = group.getByRole("radio");
    await expect(radios).toHaveCount(5);
    await expect(group.locator("[tabindex='0']")).toHaveCount(1);
    await page.keyboard.press("Tab");
    const navy = group.getByRole("radio", { name: "Navy" });
    await expect(navy).toBeFocused();
    await expect(navy).toHaveAttribute("aria-checked", "true");
    await page.keyboard.press("ArrowRight");
    const white = group.getByRole("radio", { name: "White" });
    await expect(white).toBeFocused();
    await expect(white).toHaveAttribute("aria-checked", "true");
    await expect(page.locator("#storybook-root")).toContainText("Color:White");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    const terracotta = group.getByRole("radio", { name: "Terracotta, sold out" });
    await expect(terracotta).toBeFocused();
    await expect(terracotta).toHaveAttribute("aria-disabled", "true");
    await expect(terracotta).toHaveAttribute("aria-checked", "false");
    await expect(group.getByRole("radio", { name: "Sage" })).toHaveAttribute("aria-checked", "true");
    await page.keyboard.press("Space");
    await expect(terracotta).toHaveAttribute("aria-checked", "false");
    await terracotta.click({ force: true });
    await expect(terracotta).toHaveAttribute("aria-checked", "false");
    await noAxeViolations(page);
    await terracotta.focus();
    await page.keyboard.press("ArrowRight");
    await expect(group.getByRole("radio", { name: "Mustard, Only 2 left" })).toHaveAttribute("aria-checked", "true");
    await page.keyboard.press("ArrowRight");
    await expect(navy).toBeFocused();
    await page.keyboard.press("End");
    await expect(group.getByRole("radio", { name: "Mustard, Only 2 left" })).toBeFocused();
    await page.keyboard.press("Home");
    await expect(navy).toHaveAttribute("aria-checked", "true");
    // Tab sai do grupo de uma vez.
    await page.keyboard.press("Tab");
    await expect(group.locator(":focus")).toHaveCount(0);
    // Anel da bolinha e foco com contraste ≥ 3:1 no fundo, para a branca aparecer no branco.
    const ring = await group.getByRole("radio", { name: "White" }).evaluate((el) => {
      const chip = el.firstElementChild as HTMLElement;
      const shadow = getComputedStyle(chip).boxShadow;
      return { ring: shadow.match(/rgba?\([^)]*\)/)![0], surface: getComputedStyle(el).backgroundColor };
    });
    expect(contrast(ring.ring, ring.surface)).toBeGreaterThanOrEqual(3);
  });
}

test("VariantPicker: tamanho riscado quando esgotado, sem escolha inicial e Tab cai na primeira opção", async ({ page }) => {
  await story(page, "components-molecules-variantpicker--tamanhos");
  const group = page.getByRole("radiogroup", { name: "Size" });
  await expect(group).toBeVisible();
  await expect(page.locator("#storybook-root")).not.toContainText(":");
  await page.keyboard.press("Tab");
  await expect(group.getByRole("radio", { name: "XS" })).toBeFocused();
  const large = group.getByRole("radio", { name: "L, sold out" });
  await expect(large).toHaveCSS("text-decoration-line", "line-through");
  await expect(large).toHaveAttribute("aria-disabled", "true");
  await group.getByRole("radio", { name: "M", exact: true }).click();
  await expect(page.locator("#storybook-root")).toContainText("Size:M");
  await noAxeViolations(page);
});

test("VariantPicker: cor e tamanho juntos, com combinações esgotadas calculadas pelo app", async ({ page }) => {
  await story(page, "components-molecules-variantpicker--cor-e-tamanho");
  const color = page.getByRole("radiogroup", { name: "Color" });
  const size = page.getByRole("radiogroup", { name: "Size" });
  await expect(size.getByRole("radio", { name: "41, sold out" })).toBeVisible();
  await color.getByRole("radio", { name: "Sage" }).click();
  await expect(size.getByRole("radio", { name: "39, sold out" })).toBeVisible();
  await size.getByRole("radio", { name: "41", exact: true }).click();
  await expect(page.locator("#storybook-root")).toContainText("Size:41");
  await color.getByRole("radio", { name: "Navy" }).click();
  // 41 não existe em azul-marinho: o app limpa o tamanho.
  await expect(page.locator("#storybook-root")).not.toContainText("Size:");
  await expect(size.locator("[aria-checked='true']")).toHaveCount(0);
  await noAxeViolations(page);
});

test("VariantPicker: allowUnavailable deixa escolher a esgotada para \"avise-me\", ainda lida como esgotada", async ({ page }) => {
  await story(page, "components-molecules-variantpicker--avise-me");
  const group = page.getByRole("radiogroup", { name: "Size" });
  const large = group.getByRole("radio", { name: "L, sold out" });
  await expect(large).not.toHaveAttribute("aria-disabled", /.*/);
  await large.click();
  await expect(large).toHaveAttribute("aria-checked", "true");
  await expect(page.getByRole("status")).toHaveText("Sold out in this size. We can email you when it is back.");
  await noAxeViolations(page);
});

test("VariantPicker: alvo de toque ≥ 24 px no tamanho pequeno e estampas por imagem", async ({ page }) => {
  await story(page, "components-molecules-variantpicker--pequeno");
  for (const radio of await page.getByRole("radio").all()) {
    const box = (await radio.boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(24);
    expect(box.height).toBeGreaterThanOrEqual(24);
  }
  await story(page, "components-molecules-variantpicker--estampas");
  const woven = page.getByRole("radio", { name: "Woven" });
  await expect(woven).toHaveAttribute("aria-checked", "true");
  expect(await woven.evaluate((el) => getComputedStyle(el.firstElementChild!).backgroundImage)).toMatch(/^url\(/);
  await noAxeViolations(page);
});
