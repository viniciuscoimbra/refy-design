import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { baseCropSize, clampCenter, getCropArea, imageLayout } from "../src/components/ImageCropper/crop";
import { presenceColorIndex } from "../src/components/PresenceAvatars/presence";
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
/** A área que o story mostra embaixo do recorte: "x 46, y 46, 229 × 229 px". */
async function shownArea(page: Page) {
  const text = (await page.getByText(/^x \d+, y \d+, \d+ × \d+ px$/).textContent()) ?? "";
  const [x, y, w, h] = text.match(/\d+/g)!.map(Number);
  return { x, y, width: w, height: h };
}

test.describe("ImageCropper: conta do recorte (função pura)", () => {
  test("zoom 1 cobre a moldura, zoom 2 corta pela metade, o centro não deixa borda vazia", () => {
    expect(baseCropSize(1200, 800, 3)).toEqual({ width: 1200, height: 400 });
    expect(baseCropSize(1200, 800, 1)).toEqual({ width: 800, height: 800 });
    expect(getCropArea({ naturalWidth: 1200, naturalHeight: 800, aspect: 3, zoom: 1, centerX: 0.5, centerY: 0.5 })).toEqual({ x: 0, y: 200, width: 1200, height: 400 });
    expect(getCropArea({ naturalWidth: 1200, naturalHeight: 800, aspect: 1, zoom: 2, centerX: 0.5, centerY: 0.5 })).toEqual({ x: 400, y: 200, width: 400, height: 400 });
    // Centro empurrado para fora: o recorte para na borda da imagem.
    expect(getCropArea({ naturalWidth: 1200, naturalHeight: 800, aspect: 1, zoom: 2, centerX: -1, centerY: 2 })).toEqual({ x: 0, y: 400, width: 400, height: 400 });
    expect(clampCenter({ naturalWidth: 320, naturalHeight: 320, aspect: 1, zoom: 1, centerX: 0.1, centerY: 0.9 })).toEqual({ centerX: 0.5, centerY: 0.5 });
    // A imagem preenche a moldura: no zoom 1 de uma foto quadrada, 100% de largura e posição 0.
    expect(imageLayout({ naturalWidth: 320, naturalHeight: 320, aspect: 1, zoom: 1, centerX: 0.5, centerY: 0.5 })).toEqual({ width: 100, height: 100, left: 0, top: 0 });
  });
  test("a cor de cada pessoa é estável e espalha pela paleta", () => {
    expect(presenceColorIndex("ana")).toBe(presenceColorIndex("ana"));
    const slots = new Set(["ana", "bruno", "clara", "diego"].map((id) => presenceColorIndex(id)));
    expect(slots.size).toBe(4);
    for (const id of ["a", "b", "user-1", "user-2", "x".repeat(40)]) expect(presenceColorIndex(id)).toBeLessThan(8);
  });
});

for (const mode of ["light", "dark"]) {
  // interação: PresenceAvatars
  test(`PresenceAvatars: grupo com nome, estado em texto, anel por pessoa, "+2" abre a lista pelo teclado e Esc devolve o foco (${mode})`, async ({ page }) => {
    await story(page, "components-molecules-presenceavatars--padrao", mode);
    const group = page.getByRole("group", { name: "6 people viewing" });
    await expect(group).toBeVisible();
    // A lista é a informação acessível: nome e estado em texto, não só na cor.
    await expect(group.getByRole("listitem")).toHaveCount(5);
    await expect(group.getByText("Ana Souza, active")).toBeAttached();
    await expect(group.getByText("Clara Mendes, away")).toBeAttached();
    // Anel na cor da pessoa: quatro cores diferentes, todas visíveis; ausente com contorno tracejado.
    const faces = group.locator("[data-status]");
    const rings = await faces.evaluateAll((els) => els.map((el) => ({ color: getComputedStyle(el).outlineColor, style: getComputedStyle(el).outlineStyle, status: el.getAttribute("data-status") })));
    expect(new Set(rings.map((r) => r.color)).size).toBe(4);
    for (const ring of rings) expect(ring.style).toBe(ring.status === "away" ? "dashed" : "solid");
    // Tooltip com o nome ao passar o mouse.
    await faces.first().hover();
    await expect(page.getByRole("tooltip")).toContainText("Ana Souza");
    await page.mouse.move(600, 500);
    // "+2": botão com nome, alvo de 32 px e texto legível.
    const more = group.getByRole("button", { name: "Show 2 more people" });
    const box = (await more.boundingBox())!;
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(24);
    const [fg, bg] = await more.evaluate((el) => { const cs = getComputedStyle(el); return [cs.color, cs.backgroundColor]; });
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5);
    await noAxeViolations(page);
    // Teclado: Tab chega ao "+2", Enter abre a lista, Esc fecha e volta.
    await page.keyboard.press("Tab");
    await expect(more).toBeFocused();
    expect(await more.evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe("none");
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog", { name: "Also viewing" });
    await expect(dialog).toBeVisible();
    await expect(more).toHaveAttribute("aria-expanded", "true");
    await expect(dialog.getByRole("listitem")).toHaveCount(2);
    await expect(dialog.getByText("Elena Rocha, away")).toBeAttached();
    await expect(dialog.getByText("Felipe Costa, active")).toBeAttached();
    await noAxeViolations(page);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(more).toBeFocused();
  });

  // interação: PresenceAvatars
  test(`PresenceCursors: cursores fora do leitor de tela, não pegam o clique e respeitam movimento reduzido (${mode})`, async ({ page }) => {
    await story(page, "components-molecules-presenceavatars--com-cursores", mode);
    const layer = page.locator("[data-presence-cursors]");
    await expect(layer).toHaveAttribute("aria-hidden", "true");
    // Pessoa ausente não aparece como cursor; ativa aparece com o nome.
    await expect(layer.locator("[data-cursor-id]")).toHaveCount(3);
    await expect(layer.locator("[data-cursor-id='clara']")).toHaveCount(0);
    expect(await layer.evaluate((el) => getComputedStyle(el).pointerEvents)).toBe("none");
    // Nenhum nome de cursor entra na árvore acessível.
    await expect(page.getByRole("group", { name: "4 people viewing" })).toBeVisible();
    expect(await page.locator("#storybook-root").ariaSnapshot()).not.toContain("Diego Alves");
    // Um clique sobre a etiqueta de um cursor chega ao conteúdo de baixo.
    const tag = layer.locator("[data-cursor-id='ana'] span").first();
    const hit = await tag.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const under = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return Boolean(under && !under.closest("[data-presence-cursors]"));
    });
    expect(hit).toBe(true);
    await page.getByRole("button", { name: "Add comment" }).click();
    await expect(page.getByText("Comment added")).toBeVisible();
    // O cursor anda com transição curta; com movimento reduzido, sem transição.
    const duration = () => layer.locator("[data-cursor-id='ana']").evaluate((el) => getComputedStyle(el).transitionDuration);
    expect(await duration()).not.toBe("0s");
    await page.emulateMedia({ reducedMotion: "reduce" });
    expect(parseFloat(await duration())).toBeLessThan(0.01);
    // Posição relativa ao contêiner: o cursor muda de lugar sozinho no exemplo.
    const before = await layer.locator("[data-cursor-id='bruno']").evaluate((el) => el.style.getPropertyValue("--cursor-x"));
    await expect.poll(() => layer.locator("[data-cursor-id='bruno']").evaluate((el) => el.style.getPropertyValue("--cursor-x")), { timeout: 5000 }).not.toBe(before);
    await noAxeViolations(page);
  });

  // interação: ImageCropper
  test(`ImageCropper: área de recorte com nome e instruções, setas movem, +/- e PageUp/PageDown dão zoom, Home volta, anúncio resumido (${mode})`, async ({ page }) => {
    await story(page, "components-organisms-imagecropper--padrao", mode);
    const area = page.getByRole("application", { name: "Profile photo" });
    await expect(area).toBeVisible();
    await expect(area).toHaveAccessibleDescription(/arrow keys to move it/);
    await expect(area).not.toHaveAttribute("aria-busy", "true");
    const zoom = page.getByRole("slider", { name: "Zoom" });
    await expect(zoom).toHaveAttribute("aria-valuenow", "1.4");
    await expect(zoom).toHaveAttribute("aria-valuetext", "140%");
    // Foto de 320 px, zoom 1,4: recorte de 229 px no centro.
    await expect.poll(() => shownArea(page)).toEqual({ x: 46, y: 46, width: 229, height: 229 });
    await noAxeViolations(page);
    // Tab chega na área, com foco visível.
    await page.keyboard.press("Tab");
    await expect(area).toBeFocused();
    expect(await area.evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe("none");
    // Seta para a esquerda leva a foto para a esquerda: o recorte anda para a direita.
    await page.keyboard.press("ArrowLeft");
    await expect.poll(async () => (await shownArea(page)).x).toBeGreaterThan(46);
    await page.keyboard.press("ArrowUp");
    await expect.poll(async () => (await shownArea(page)).y).toBeGreaterThan(46);
    // Zoom pelo teclado, com o Slider acompanhando.
    await page.keyboard.press("+");
    await expect(zoom).toHaveAttribute("aria-valuenow", "1.5");
    await page.keyboard.press("PageUp");
    await expect(zoom).toHaveAttribute("aria-valuenow", "1.6");
    await page.keyboard.press("-");
    await page.keyboard.press("PageDown");
    await expect(zoom).toHaveAttribute("aria-valuenow", "1.4");
    // Shift + seta anda mais; o recorte nunca sai da foto.
    for (let i = 0; i < 12; i++) await page.keyboard.press("Shift+ArrowLeft");
    await expect.poll(async () => (await shownArea(page)).x).toBe(320 - 229);
    // Home volta ao zoom inicial e ao centro, e a região viva resume o estado.
    await page.keyboard.press("Home");
    await expect.poll(() => shownArea(page)).toEqual({ x: 46, y: 46, width: 229, height: 229 });
    await expect(page.locator("[aria-live=polite]").filter({ hasText: "Zoom" })).toHaveText("Zoom 140%. Center at 50% across and 50% down.");
    // A prévia mostra o mesmo recorte e tem nome.
    await expect(page.getByRole("img", { name: "Preview" })).toBeVisible();
    // O helper gera a foto recortada no navegador.
    await page.getByRole("button", { name: "Save photo" }).click();
    await expect(page.getByRole("img", { name: "Saved photo" })).toHaveAttribute("src", /^data:image\/png;base64,/);
    // Texto das instruções legível.
    const help = page.getByText(/^Drag the photo or use the arrow keys/);
    const [fg, bg] = await help.evaluate((el) => { const cs = getComputedStyle(el); let node: Element | null = el; let back = "rgba(0, 0, 0, 0)"; while (node && /rgba\(0, 0, 0, 0\)|transparent/.test(back)) { back = getComputedStyle(node).backgroundColor; node = node.parentElement; } if (/rgba\(0, 0, 0, 0\)/.test(back)) back = getComputedStyle(document.body).backgroundColor; return [cs.color, back]; });
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5);
    await noAxeViolations(page);
  });
}

// interação: ImageCropper
test("ImageCropper: arrastar move o recorte até a borda, a roda dá zoom sem rolar a página, o zoom controlado segue o app", async ({ page }) => {
  await story(page, "components-organisms-imagecropper--padrao");
  const area = page.getByRole("application", { name: "Profile photo" });
  await expect.poll(() => shownArea(page)).toEqual({ x: 46, y: 46, width: 229, height: 229 });
  const box = (await area.boundingBox())!;
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  // Arrastar a foto para a direita: o recorte vai para a esquerda.
  await page.mouse.move(cx, cy);
  await page.mouse.down();
  await page.mouse.move(cx + 40, cy, { steps: 4 });
  await page.mouse.up();
  await expect.poll(async () => (await shownArea(page)).x).toBeLessThan(46);
  // Arrastar muito além: o recorte para na borda da foto.
  await page.mouse.move(cx, cy);
  await page.mouse.down();
  await page.mouse.move(cx + 400, cy + 400, { steps: 6 });
  await page.mouse.up();
  await expect.poll(() => shownArea(page)).toEqual({ x: 0, y: 0, width: 229, height: 229 });
  // A roda dá zoom e não rola a página.
  const zoom = page.getByRole("slider", { name: "Zoom" });
  const scroll = await page.evaluate(() => window.scrollY);
  await page.mouse.move(cx, cy);
  await page.mouse.wheel(0, -240);
  await expect.poll(async () => Number(await zoom.getAttribute("aria-valuenow"))).toBeGreaterThan(1.4);
  expect(await page.evaluate(() => window.scrollY)).toBe(scroll);
  // O Slider também dá zoom pelo teclado.
  await zoom.focus();
  await page.keyboard.press("End");
  await expect(zoom).toHaveAttribute("aria-valuenow", "3");
  await expect.poll(async () => (await shownArea(page)).width).toBe(107);

  await story(page, "components-organisms-imagecropper--zoom-controlado");
  const controlled = page.getByRole("slider", { name: "Zoom" });
  await expect(page.getByRole("application", { name: "Crop photo" })).toBeVisible();
  await page.getByRole("button", { name: "Close-up" }).click();
  await expect(controlled).toHaveAttribute("aria-valuenow", "2");
  await page.getByRole("application", { name: "Crop photo" }).focus();
  await page.keyboard.press("PageDown");
  await expect(controlled).toHaveAttribute("aria-valuenow", "1.9");
  await page.getByRole("button", { name: "Fit" }).click();
  await expect(controlled).toHaveAttribute("aria-valuenow", "1");
  await noAxeViolations(page);
});

// interação: ImageCropper
test("ImageCropper: capa larga 3:1 e moldura quadrada passam no axe nos dois temas", async ({ page }) => {
  for (const mode of ["light", "dark"]) {
    await story(page, "components-organisms-imagecropper--capa", mode);
    const area = page.getByRole("application", { name: "Crop photo" });
    await expect(area).not.toHaveAttribute("aria-busy", "true");
    const box = (await area.boundingBox())!;
    expect(Math.round(box.width / box.height)).toBe(3);
    await noAxeViolations(page);
    await story(page, "components-organisms-imagecropper--quadrado", mode);
    await expect(page.getByRole("application", { name: "Crop photo" })).not.toHaveAttribute("aria-busy", "true");
    await noAxeViolations(page);
  }
});
