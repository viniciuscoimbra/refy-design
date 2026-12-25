import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { axeSource } from "./support/axe";
test.use({ screenshot: "off", trace: "off", locale: "en-US", viewport: { width: 1024, height: 720 } });
const story = (page: Page, id: string, mode = "light", extra = "") =>
  page.goto(`/iframe.html?id=${id}&viewMode=story&globals=theme:refy;mode:${mode}${extra}`);
// O painel vai para o portal do tema, fora do #storybook-root, então o axe olha a página inteira. A regra
// "region" (boa prática, não WCAG) reclamaria do texto de exemplo da história, que não está num landmark.
async function noAxeViolations(page: Page) {
  await page.addScriptTag({ content: axeSource });
  const violations = await page.evaluate(async () => {
    const result = await (window as unknown as { axe: { run: (el: Element, opts: object) => Promise<{ violations: { id: string; nodes: unknown[] }[] }> } }).axe.run(document.body, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] }, resultTypes: ["violations"] });
    return result.violations.map((v) => `${v.id} (${v.nodes.length})`);
  });
  expect(violations).toEqual([]);
}
const box = async (page: Page) => (await page.getByRole("dialog", { name: "Properties" }).boundingBox())!;

for (const mode of ["light", "dark"]) {
  // interação: FloatingPanel, Menu
  test(`FloatingPanel: abre no canto, arrasta pelo título e fica dentro da janela, e axe (${mode})`, async ({ page }) => {
    await story(page, "components-organisms-floatingpanel--padrao", mode);
    await page.getByRole("button", { name: "Open properties" }).click();
    const panel = page.getByRole("dialog", { name: "Properties" });
    await expect(panel).toHaveAttribute("aria-modal", "false");
    let b = await box(page);
    // bottom-end: 16 px das bordas de baixo e da direita, 360 × 280.
    expect(Math.round(b.x + b.width)).toBe(1024 - 16);
    expect(Math.round(b.y + b.height)).toBe(720 - 16);
    expect(Math.round(b.width)).toBe(360);

    // Arrastar pelo título; passar da borda para na margem de 8 px.
    const bar = panel.getByRole("heading", { name: "Properties" });
    const start = (await bar.boundingBox())!;
    await page.mouse.move(start.x + 10, start.y + 10);
    await page.mouse.down();
    await page.mouse.move(start.x - 200, start.y - 100, { steps: 4 });
    await page.mouse.up();
    b = await box(page);
    expect(Math.round(b.x)).toBe(1024 - 16 - 360 - 210);
    await page.mouse.move(b.x + 20, b.y + 10);
    await page.mouse.down();
    await page.mouse.move(0, 0, { steps: 4 });
    await page.mouse.up();
    b = await box(page);
    expect([Math.round(b.x), Math.round(b.y)]).toEqual([8, 8]);

    // A janela encolhe: o painel encolhe junto e continua inteiro dentro dela.
    // O evento resize chega à página depois que setViewportSize volta: espera o painel se ajustar.
    await page.setViewportSize({ width: 320, height: 480 });
    await expect.poll(async () => { const r = await box(page); return r.x + r.width; }).toBeLessThanOrEqual(320 - 8 + 0.5);
    b = await box(page);
    expect(b.x).toBeGreaterThanOrEqual(8);
    expect(b.y + b.height).toBeLessThanOrEqual(480 - 8 + 0.5);
    await page.setViewportSize({ width: 1024, height: 720 });
    await noAxeViolations(page);
  });
}

// interação: FloatingPanel, Menu
test("FloatingPanel: sem arrastar, pelo menu e pelas setas; Escape desfaz e depois fecha", async ({ page }) => {
  await story(page, "components-organisms-floatingpanel--padrao");
  await page.getByRole("button", { name: "Open properties" }).click();
  const panel = page.getByRole("dialog", { name: "Properties" });
  const arrange = page.getByRole("button", { name: "Move and resize Properties" });

  await arrange.click();
  await page.getByRole("menuitem", { name: "Top left" }).click();
  let b = await box(page);
  expect([Math.round(b.x), Math.round(b.y)]).toEqual([16, 16]);

  await arrange.click();
  await page.getByRole("menuitem", { name: "Larger" }).click();
  b = await box(page);
  expect([Math.round(b.width), Math.round(b.height)]).toEqual([424, 344]);

  await arrange.click();
  await page.getByRole("menuitem", { name: "Move with the arrow keys" }).click();
  await expect(panel).toBeFocused();
  await expect(panel.getByRole("status")).toHaveText(/Arrow keys move the panel/);
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Shift+ArrowDown");
  b = await box(page);
  expect([Math.round(b.x), Math.round(b.y)]).toEqual([32, 80]);
  await page.keyboard.press("Escape");
  b = await box(page);
  expect([Math.round(b.x), Math.round(b.y)]).toEqual([16, 16]);
  await expect(arrange).toBeFocused();
  await expect(panel).toBeVisible();

  await arrange.click();
  await page.getByRole("menuitem", { name: "Resize with the arrow keys" }).click();
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Enter");
  b = await box(page);
  expect(Math.round(b.width)).toBe(408);
  await expect(panel.getByRole("status")).toHaveText("Done");

  const minimize = page.getByRole("button", { name: "Minimize Properties" });
  await minimize.click();
  await expect(page.getByLabel("Name")).toBeHidden();
  await expect(page.getByRole("button", { name: "Restore Properties" })).toHaveAttribute("aria-expanded", "false");
  await page.getByRole("button", { name: "Restore Properties" }).click();
  await expect(page.getByLabel("Name")).toBeVisible();

  await page.getByLabel("Name").focus();
  await page.keyboard.press("Escape");
  await expect(panel).toHaveCount(0);
});

// interação: FloatingPanel, Button
test("FloatingPanel: abrir leva o foco ao painel e fechar devolve ao botão; no RTL o canto fica à esquerda", async ({ page }) => {
  await story(page, "components-organisms-floatingpanel--abrir-e-fechar");
  const open = page.getByRole("button", { name: "Open properties" });
  await open.click();
  const panel = page.getByRole("dialog", { name: "Properties" });
  await expect(panel).toBeFocused();
  let b = await box(page);
  expect([Math.round(b.x + b.width), Math.round(b.y)]).toEqual([1024 - 16, 16]);
  await page.getByRole("button", { name: "Close Properties" }).click();
  await expect(panel).toHaveCount(0);
  await expect(open).toBeFocused();

  // A direção vem do Storybook, como nos outros testes de RTL: o escopo do tema leva o dir.
  await story(page, "components-organisms-floatingpanel--padrao", "light", ";dir:rtl");
  await page.getByRole("button", { name: "Open properties" }).click();
  const arrange = page.getByRole("button", { name: "Move and resize Properties" });
  await arrange.click();
  await page.getByRole("menuitem", { name: "Bottom right" }).click();
  b = await box(page);
  expect(Math.round(b.x + b.width)).toBe(1024 - 16);
  const corner = page.locator("[class*='corner']");
  const c = (await corner.boundingBox())!;
  // O canto fica dentro da borda de 1 px do painel.
  expect(Math.abs(c.x - b.x)).toBeLessThanOrEqual(1.5);
});
