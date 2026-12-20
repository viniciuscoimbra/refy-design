import { test, expect } from "@playwright/test";
import type { Locator, Page } from "@playwright/test";
import { readFileSync } from "node:fs";
test.use({ screenshot: "off", trace: "off" });
const axe = readFileSync("node_modules/axe-core/axe.min.js", "utf8");
const story = (page: Page, id: string, mode = "light", theme = "refy") =>
  page.goto(`/iframe.html?id=${id}&viewMode=story&globals=theme:${theme};mode:${mode}`);
async function noAxeViolations(page: Page, frozen = false) {
  // axe espera por setTimeout: com o relógio parado, solta o relógio durante a varredura e para de novo.
  if (frozen) await page.clock.resume();
  await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => undefined))));
  await page.addScriptTag({ content: axe });
  const violations = await page.evaluate(async () => {
    const result = await (window as unknown as { axe: { run: (el: Element, opts: object) => Promise<{ violations: { id: string; nodes: unknown[] }[] }> } }).axe.run(document.querySelector("#storybook-root")!, { resultTypes: ["violations"] });
    return result.violations.map((v) => `${v.id} (${v.nodes.length})`);
  });
  // O relógio anda entre ler a hora e parar: num runner carregado, +1 ms já ficou no passado. Tenta com folga de 20 ms.
  if (frozen) {
    for (let tries = 0; ; tries++) {
      try { await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 20); break; }
      catch (err) { if (tries >= 4 || !String(err).includes("fast-forward to the past")) throw err; }
    }
  }
  expect(violations).toEqual([]);
}
/** The photo of the current item has loaded: the auto-advance clock only runs after that. */
async function photoReady(dialog: Locator) {
  await expect.poll(() => dialog.locator("img[alt]:not([alt=''])").first().evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
}
const position = (dialog: Locator) => dialog.locator("[aria-live='polite']");
const T0 = new Date("2026-12-20T10:00:00Z");
/** Fake clock that only moves with runFor: the auto-advance is checked to the millisecond. */
async function frozenClock(page: Page, load: () => Promise<unknown>) {
  await page.clock.install({ time: T0 });
  await load();
  await page.clock.pauseAt(new Date(T0.getTime() + 1000));
}

for (const mode of ["light", "dark"]) {
  // interação: StoryViewer
  test(`StoryViewer: anel abre o diálogo, avança sozinho, setas, espaço, botões e Esc devolvendo o foco (${mode})`, async ({ page }) => {
    await frozenClock(page, () => story(page, "components-organisms-storyviewer--padrao", mode));
    const rings = page.getByRole("list", { name: "Stories" });
    const ana = rings.getByRole("button", { name: "View stories by Ana, 3 new" });
    await expect(rings.getByRole("button", { name: "View stories by Diego Lima" })).toBeVisible();
    await noAxeViolations(page, true);
    await ana.click();

    const dialog = page.getByRole("dialog", { name: "Stories by Ana" });
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAttribute("aria-modal", "true");
    const pause = dialog.getByRole("button", { name: "Pause" });
    await expect(pause).toBeFocused();
    await expect(position(dialog)).toHaveText("Ana, story 1 of 3");
    await expect(dialog.getByRole("img", { name: "Balcony full of plants in the morning light" })).toBeVisible();
    await photoReady(dialog);

    // 5 s por foto: avança sozinho.
    await page.clock.runFor(4000);
    await expect(position(dialog)).toHaveText("Ana, story 1 of 3");
    await page.clock.runFor(1200);
    await expect(position(dialog)).toHaveText("Ana, story 2 of 3");

    await page.keyboard.press("ArrowRight");
    await expect(position(dialog)).toHaveText("Ana, story 3 of 3");
    await page.keyboard.press("ArrowLeft");
    await expect(position(dialog)).toHaveText("Ana, story 2 of 3");

    // Espaço pausa (também com o foco no próprio botão: pausa uma vez só).
    await page.keyboard.press(" ");
    await expect(pause).toHaveAttribute("aria-pressed", "true");
    await photoReady(dialog);
    await page.clock.runFor(12000);
    await expect(position(dialog)).toHaveText("Ana, story 2 of 3");
    await page.keyboard.press(" ");
    await expect(pause).toHaveAttribute("aria-pressed", "false");

    // Botões visíveis: próximo passa ao fim da pessoa e segue para a próxima.
    await dialog.getByRole("button", { name: "Next story" }).click();
    await expect(position(dialog)).toHaveText("Ana, story 3 of 3");
    await dialog.getByRole("button", { name: "Next story" }).click();
    await expect(page.getByRole("dialog", { name: "Stories by Bruno" })).toBeVisible();
    await expect(position(page.getByRole("dialog"))).toHaveText("Bruno, story 1 of 2");
    await page.getByRole("button", { name: "Previous story" }).click();
    await expect(page.getByRole("dialog", { name: "Stories by Ana" })).toBeVisible();

    // Pausado, a varredura do axe (que solta o relógio) não muda o item.
    await page.keyboard.press(" ");
    await expect(dialog.getByRole("button", { name: "Pause" })).toHaveAttribute("aria-pressed", "true");
    await noAxeViolations(page, true);

    // Tab fica preso no diálogo.
    for (let i = 0; i < 6; i++) await page.keyboard.press("Tab");
    expect(await page.evaluate(() => !!document.activeElement?.closest("[role=dialog]"))).toBe(true);

    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    // Foco volta ao anel; Ana viu tudo e o anel deixa de contar novos.
    const seen = rings.getByRole("button", { name: "View stories by Ana" });
    await expect(seen).toBeFocused();
  });
}

test("StoryViewer: clique na metade esquerda volta, na direita avança, segurar pausa e o fim da última pessoa fecha", async ({ page }) => {
  await frozenClock(page, () => story(page, "components-organisms-storyviewer--padrao"));
  await page.getByRole("button", { name: "View stories by Clara, 2 new" }).click();
  const dialog = page.getByRole("dialog", { name: "Stories by Clara" });
  await photoReady(dialog);
  const stage = dialog.locator("img[alt]:not([alt=''])").first().locator("..");
  const box = (await stage.boundingBox())!;
  const at = (share: number) => ({ x: box.x + box.width * share, y: box.y + box.height / 2 });

  await page.mouse.click(at(0.75).x, at(0.75).y);
  await expect(position(dialog)).toHaveText("Clara, story 2 of 2");
  await page.mouse.click(at(0.25).x, at(0.25).y);
  await expect(position(dialog)).toHaveText("Clara, story 1 of 2");

  // Segurar pausa; soltar não navega e retoma.
  await photoReady(dialog);
  await page.mouse.move(at(0.75).x, at(0.75).y);
  await page.mouse.down();
  await page.clock.runFor(10000);
  await expect(position(dialog)).toHaveText("Clara, story 1 of 2");
  await page.mouse.up();
  await expect(position(dialog)).toHaveText("Clara, story 1 of 2");
  // O item da Clara dura 8 s: o tempo antes de segurar (menos de 0,3 s) conta, o tempo segurado não.
  await page.clock.runFor(7000);
  await expect(position(dialog)).toHaveText("Clara, story 1 of 2");
  await page.clock.runFor(1500);
  await expect(position(dialog)).toHaveText("Clara, story 2 of 2");

  // Fim da Clara segue para Diego, a última pessoa; o fim dela fecha e devolve o foco ao anel da Clara.
  await photoReady(dialog);
  await page.clock.runFor(5200);
  const diego = page.getByRole("dialog", { name: "Stories by Diego Lima" });
  await expect(diego).toBeVisible();
  await photoReady(diego);
  await page.clock.runFor(5200);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "View stories by Clara" })).toBeFocused();
});

test("StoryViewer: deslizar para baixo no toque fecha", async ({ page }) => {
  await story(page, "components-organisms-storyviewer--aberto");
  const dialog = page.getByRole("dialog", { name: "Stories by Ana" });
  await expect(dialog).toBeVisible();
  const stage = dialog.locator("img[alt]:not([alt=''])").first().locator("..");
  const box = (await stage.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + 200;
  await stage.dispatchEvent("pointerdown", { pointerType: "touch", pointerId: 7, isPrimary: true, button: 0, clientX: x, clientY: y });
  await stage.dispatchEvent("pointerup", { pointerType: "touch", pointerId: 7, isPrimary: true, button: 0, clientX: x + 10, clientY: y + 160 });
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("StoryViewer: com movimento reduzido abre pausado, não avança e não anima", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await frozenClock(page, () => story(page, "components-organisms-storyviewer--padrao", "dark"));
  await page.getByRole("button", { name: "View stories by Ana, 3 new" }).click();
  const dialog = page.getByRole("dialog", { name: "Stories by Ana" });
  const pause = dialog.getByRole("button", { name: "Pause" });
  await expect(pause).toHaveAttribute("aria-pressed", "true");
  await photoReady(dialog);
  await page.clock.runFor(15000);
  await expect(position(dialog)).toHaveText("Ana, story 1 of 3");
  expect(await dialog.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0);
  expect(await dialog.locator("span[style*='scaleX']").first().evaluate((el) => getComputedStyle(el).transitionDuration)).toBe("0s");
  // Os botões continuam: ninguém fica preso ao avanço automático nem ao toque.
  await dialog.getByRole("button", { name: "Next story" }).click();
  await expect(position(dialog)).toHaveText("Ana, story 2 of 3");
  await pause.click();
  await expect(pause).toHaveAttribute("aria-pressed", "false");
  await photoReady(dialog);
  await page.clock.runFor(5200);
  await expect(position(dialog)).toHaveText("Ana, story 3 of 3");
  await noAxeViolations(page, true);
});

for (const mode of ["light", "dark"]) {
  // interação: DiffView
  test(`DiffView: tabela com cabeçalhos, adicionada/removida em texto, contagem e "Mostrar N linhas" com foco (${mode})`, async ({ page }) => {
    await story(page, "components-organisms-diffview--padrao", mode);
    const region = page.getByRole("region", { name: "src/cart.ts" });
    await expect(region).toHaveAttribute("tabindex", "0");
    const table = region.getByRole("table");
    await expect(table.getByRole("columnheader")).toHaveText(["Old line", "New line", "Code"]);
    await expect(page.getByText("8 additions, 7 deletions", { exact: true })).toHaveCount(1);
    const added = table.getByRole("row").filter({ hasText: 'import { taxFor } from "./tax";' });
    await expect(added).toContainText("added:");
    await expect(table.getByRole("row").filter({ hasText: "return items.length;" })).toContainText("removed:");
    // Destaque por palavra: só o trecho que mudou.
    await expect(table.locator("ins").filter({ hasText: "quantity" })).toHaveCount(2);
    await expect(table.locator("del").filter({ hasText: "qty" })).toHaveCount(1);
    await noAxeViolations(page);

    const rows = await table.getByRole("row").count();
    const expand = table.getByRole("button", { name: "Show 5 lines" });
    await expand.focus();
    await page.keyboard.press("Enter");
    await expect(expand).toHaveCount(0);
    await expect(table.getByRole("row")).toHaveCount(rows + 4);
    await expect(page.locator(":focus")).toContainText("return items.length === 0;");
  });
}

test("DiffView: lado a lado com quatro colunas e trechos prontos com cabeçalho @@, sem violações no escuro", async ({ page }) => {
  await story(page, "components-organisms-diffview--lado-a-lado", "dark");
  const table = page.getByRole("region", { name: "src/cart.ts" }).getByRole("table");
  await expect(table.getByRole("columnheader")).toHaveText(["Old line", "Old code", "New line", "New code"]);
  const pair = table.getByRole("row").filter({ hasText: "item.qty;" });
  await expect(pair).toContainText("removed:");
  await expect(pair).toContainText("added:");
  await expect(pair).toContainText("item.quantity;");
  await noAxeViolations(page);

  await story(page, "components-organisms-diffview--trechos-prontos", "dark");
  const hunks = page.getByRole("region", { name: "README.md" }).getByRole("table");
  await expect(hunks.getByText("@@ -12,3 +12,4 @@")).toBeVisible();
  await expect(hunks.getByText("@@ -40,2 +41,2 @@")).toBeVisible();
  await expect(hunks.getByRole("row").filter({ hasText: "npx -p @refy-design/web refy init" }).getByRole("cell").nth(1)).toHaveText("14");
  await noAxeViolations(page);
});

test("DiffView: em 375px a página não rola de lado; o bloco rola por dentro e recebe foco pelo teclado", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await story(page, "components-organisms-diffview--celular");
  const region = page.getByRole("region", { name: "src/cart.ts" });
  await expect(region).toBeVisible();
  const widths = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, view: window.innerWidth }));
  expect(widths.doc).toBeLessThanOrEqual(widths.view);
  expect(await region.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  await page.keyboard.press("Tab");
  await expect(region).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => region.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  await noAxeViolations(page);
});

// Contraste AA nos temas: verde e vermelho de linha, destaque por palavra, números de linha e o nome sob o anel.
for (const theme of ["refy-site", "cobalto", "gradient", "terracota", "vidro"]) {
  for (const mode of ["light", "dark"]) {
    test(`DiffView e StoryRing sem violações do axe (${theme}, ${mode})`, async ({ page }) => {
      for (const id of ["components-organisms-diffview--padrao", "components-organisms-diffview--lado-a-lado", "components-organisms-storyviewer--so-aneis"]) {
        await story(page, id, mode, theme);
        await expect(page.locator("#storybook-root > *").first()).toBeVisible();
        await noAxeViolations(page);
      }
    });
  }
}
