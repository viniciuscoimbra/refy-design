import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { axeSource } from "./support/axe";
// Drawer com alturas (detents): alça que troca de altura pelo teclado e diz a atual, arrasto que para
// na altura mais perto, fechar ou travar abaixo da menor, tela de trás respondendo com modal={false}
// e o Drawer sem alturas igual ao de antes.
test.use({ screenshot: "off", trace: "off", locale: "en-US", viewport: { width: 390, height: 800 } });
const story = (page: Page, id: string, extra = "") =>
  page.goto(`/iframe.html?id=components-organisms-drawer--${id}&viewMode=story&globals=theme:refy;mode:light${extra}`);
const sheet = (page: Page) => page.getByRole("dialog", { name: "Choose a ride" });
const height = (page: Page) => sheet(page).evaluate((n) => Math.round(n.getBoundingClientRect().height));
/** Espera a folha parar: a entrada e a troca de altura são transições, e a caixa medida no meio delas mente. */
const settled = (page: Page) => sheet(page).evaluate((n) => Promise.all(n.getAnimations({ subtree: true }).map((a) => a.finished)).then(() => undefined));

/** Arrasta com toque de verdade (CDP), do ponto (x, y) por dy px. */
async function touchDrag(page: Page, x: number, y: number, dy: number) {
  const cdp = await page.context().newCDPSession(page);
  const point = (py: number) => [{ x, y: py, id: 1 }];
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: point(y) });
  for (let i = 1; i <= 8; i++) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: point(y + (dy * i) / 8) });
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await cdp.detach();
}

// interação: Drawer
test("Drawer com alturas: a alça diz a altura e troca pelo teclado, de pequena a grande e de volta", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await story(page, "alturas");
  await settled(page);
  const handle = sheet(page).getByRole("button", { name: "Sheet height: medium" });
  await expect(handle).toBeVisible();
  expect(await height(page)).toBe(400);
  await handle.focus();
  await page.keyboard.press("Enter");
  await expect(sheet(page).getByRole("button", { name: "Sheet height: large" })).toBeFocused();
  await settled(page);
  expect(await height(page)).toBe(Math.round(800 * 0.92));
  await page.keyboard.press(" ");
  await settled(page);
  await expect(sheet(page).getByRole("button", { name: "Sheet height: small" })).toBeVisible();
  // A altura pequena é 120 px, ou mais se a alça, o título e o rodapé juntos pedirem.
  expect(await height(page)).toBeGreaterThanOrEqual(120);
  await expect(page.getByTestId("detent-now")).toHaveText("Height: peek");
  // O rodapé fica à vista na altura pequena.
  await settled(page);
  await expect(sheet(page).getByRole("button", { name: "Choose Economy" })).toBeInViewport({ ratio: 1 });
});

// interação: Drawer
test("Drawer com alturas: arrastar a alça para na altura mais perto; abaixo da menor fecha", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await story(page, "alturas");
  await settled(page);
  const box = (await sheet(page).getByRole("button", { name: /Sheet height/ }).boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2, box.y - 260, { steps: 10 });
  await page.mouse.up();
  await expect(page.getByTestId("detent-now")).toHaveText("Height: large");
  // O clique que segue o arrasto não troca de altura de novo.
  await settled(page);
  expect(await height(page)).toBe(Math.round(800 * 0.92));
  const top = (await sheet(page).getByRole("button", { name: /Sheet height/ }).boundingBox())!;
  await page.mouse.move(top.x + top.width / 2, top.y + 5);
  await page.mouse.down();
  await page.mouse.move(top.x + top.width / 2, 795, { steps: 12 });
  await page.mouse.up();
  await expect(sheet(page)).toHaveCount(0);
});

// interação: Drawer
test("Drawer com alturas e dismissible={false}: arrastar abaixo da menor trava na menor", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await story(page, "alturas-sem-fechar");
  await settled(page);
  const box = (await sheet(page).getByRole("button", { name: /Sheet height/ }).boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + 5);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2, 795, { steps: 12 });
  await page.mouse.up();
  await expect(page.getByTestId("detent-now")).toHaveText("Height: peek");
  await expect(sheet(page)).toBeVisible();
});

// interação: Drawer
test("Drawer com alturas: abaixo da máxima o toque no corpo aumenta a folha; na máxima ele rola a lista", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await story(page, "alturas");
  await settled(page);
  const list = sheet(page).locator("ul");
  const first = (await list.boundingBox())!;
  await touchDrag(page, 195, first.y + 40, -300);
  await expect(page.getByTestId("detent-now")).toHaveText("Height: large");
  const body = sheet(page).locator("ul").locator("..");
  const scrollBefore = await body.evaluate((n) => n.scrollTop);
  const now = (await list.boundingBox())!;
  await touchDrag(page, 195, now.y + 200, -200);
  await expect.poll(() => body.evaluate((n) => n.scrollTop)).toBeGreaterThan(scrollBefore);
  await expect(page.getByTestId("detent-now")).toHaveText("Height: large");
});

// interação: Drawer
test("Drawer com alturas e modal={false}: a tela de trás continua respondendo", async ({ page }) => {
  await story(page, "alturas");
  await settled(page);
  await page.getByRole("button", { name: "Behind the sheet (0)" }).click();
  await expect(page.getByRole("button", { name: "Behind the sheet (1)" })).toBeVisible();
  await expect(sheet(page)).toBeVisible();
});

test("Drawer com alturas: sem violações do axe e a alça com área de toque de 24 px", async ({ page }) => {
  await story(page, "alturas");
  await settled(page);
  const handle = (await sheet(page).getByRole("button", { name: /Sheet height/ }).boundingBox())!;
  expect(handle.height).toBeGreaterThanOrEqual(24);
  await page.addScriptTag({ content: axeSource });
  const violations = await page.evaluate(async () => (await (window as unknown as { axe: { run: (el: Element, o: object) => Promise<{ violations: { id: string }[] }> } }).axe.run(document.querySelector("#storybook-root")!.parentElement!, { runOnly: ["wcag2a", "wcag2aa", "wcag22aa"] })).violations.map((v) => v.id));
  expect(violations).toEqual([]);
});

test("Drawer sem alturas continua do tamanho do conteúdo, sem alça de botão", async ({ page }) => {
  await story(page, "painel-inferior-aberto");
  const panel = page.getByRole("dialog", { name: "Move 12 clients" });
  await expect(panel).toBeVisible();
  await expect(panel.getByRole("button", { name: /Sheet height/ })).toHaveCount(0);
  expect(await panel.evaluate((n) => n.hasAttribute("data-detent"))).toBe(false);
  expect(await panel.evaluate((n) => getComputedStyle(n).maxHeight)).toBe(`${Math.round(800 * 0.85)}px`);
});
