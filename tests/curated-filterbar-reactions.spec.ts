import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { readFileSync } from "node:fs";
test.use({ screenshot: "off", trace: "off" });
const axe = readFileSync("node_modules/axe-core/axe.min.js", "utf8");
const story = (page: Page, id: string, mode = "light") =>
  page.goto(`/iframe.html?id=${id}&viewMode=story&globals=theme:refy;mode:${mode}`);
async function noAxeViolations(page: Page) {
  // Espera as entradas (popover, gaveta) terminarem: opacidade no meio da animação não é contraste real.
  await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => undefined))));
  await page.addScriptTag({ content: axe });
  const violations = await page.evaluate(async () => {
    const result = await (window as unknown as { axe: { run: (el: Element, opts: object) => Promise<{ violations: { id: string; nodes: unknown[] }[] }> } }).axe.run(document.querySelector("#storybook-root")!, { resultTypes: ["violations"] });
    return result.violations.map((v) => `${v.id} (${v.nodes.length})`);
  });
  expect(violations).toEqual([]);
}

for (const mode of ["light", "dark"]) {
  // interação: FilterBar
  test(`FilterBar: toggle com aria-pressed, popover com valor no rótulo e Esc devolvendo o foco (${mode})`, async ({ page }) => {
    await story(page, "components-organisms-filterbar--estadias", mode);
    const bar = page.getByRole("group", { name: "Filter stays" });
    const free = bar.getByRole("button", { name: "Free cancellation" });
    await expect(free).toHaveAttribute("aria-pressed", "true");
    await free.click();
    await expect(free).toHaveAttribute("aria-pressed", "false");
    await expect(bar.getByRole("button", { name: "Clear", exact: true })).toHaveCount(0);
    await bar.getByRole("button", { name: "Instant book" }).click();
    await expect(bar.getByRole("button", { name: "Clear", exact: true })).toBeVisible();
    await expect(bar.getByRole("button", { name: "More filters" })).toHaveAccessibleDescription("1 active");

    const type = bar.getByRole("button", { name: "Type of place" });
    await expect(type).toHaveAttribute("aria-haspopup", "dialog");
    await expect(type).not.toHaveAttribute("aria-pressed", /.*/);
    await type.click();
    const pop = page.getByRole("dialog", { name: "Type of place" });
    await expect(pop).toBeVisible();
    await expect(type).toHaveAttribute("aria-expanded", "true");
    await noAxeViolations(page);
    await pop.getByRole("radio", { name: "Room" }).click();
    await expect(bar.getByRole("button", { name: "Type of place: Room" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(pop).toBeHidden();
    await expect(bar.getByRole("button", { name: "Type of place: Room" })).toBeFocused();

    await bar.getByRole("button", { name: "Clear", exact: true }).click();
    await expect(bar.getByRole("button", { name: "Type of place", exact: true })).toBeVisible();
    await expect(free).toBeFocused();
    await expect(bar.getByRole("button", { name: "Instant book" })).toHaveAttribute("aria-pressed", "false");
  });

  test(`FilterBar: "Mais filtros" abre o Drawer com "Mostrar N resultados" e devolve o foco ao fechar (${mode})`, async ({ page }) => {
    await story(page, "components-organisms-filterbar--estadias", mode);
    const more = page.getByRole("button", { name: /^More filters/ });
    await more.click();
    const drawer = page.getByRole("dialog", { name: "Filters" });
    await expect(drawer).toBeVisible();
    await expect(more).toHaveAttribute("aria-expanded", "true");
    await expect(drawer.getByRole("button", { name: "Show 271 results" })).toBeVisible();
    await drawer.getByText("Kitchen", { exact: true }).click();
    await expect(drawer.getByRole("button", { name: "Show 230 results" })).toBeVisible();
    await noAxeViolations(page);
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
    await expect(more).toBeFocused();
    await expect(more).toHaveAccessibleDescription("2 active");

    await more.click();
    await drawer.getByRole("button", { name: "Clear all" }).click();
    await expect(drawer.getByRole("button", { name: "Clear all" })).toBeDisabled();
    await drawer.getByRole("button", { name: "Show 312 results" }).click();
    await expect(drawer).toBeHidden();
    await expect(more).toBeFocused();
    await expect(more).toHaveAccessibleName("More filters");
    await expect(more).not.toHaveAttribute("aria-describedby", /.+/);
  });
}

test("FilterBar: em 375px a página não rola de lado, a trilha rola por dentro e o Drawer abre e fecha", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await story(page, "components-organisms-filterbar--celular");
  const bar = page.getByRole("group", { name: "Filter stays" });
  await expect(bar).toBeVisible();
  const widths = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, body: document.body.scrollWidth, view: window.innerWidth }));
  expect(widths.doc).toBeLessThanOrEqual(widths.view);
  expect(widths.body).toBeLessThanOrEqual(widths.view);
  // A trilha transborda e rola por dentro; Tab leva a última pílula para a vista.
  const scroller = bar.locator("ul").locator("..");
  const overflow = await scroller.evaluate((el) => el.scrollWidth > el.clientWidth);
  expect(overflow).toBe(true);
  const last = bar.getByRole("button", { name: "Free parking" });
  await last.focus();
  await expect(last).toBeInViewport();
  const more = page.getByRole("button", { name: /^More filters/ });
  await more.click();
  const drawer = page.getByRole("dialog", { name: "Filters" });
  await expect(drawer).toBeVisible();
  await expect(drawer.getByRole("button", { name: /^Show \d+ results$/ })).toBeInViewport();
  await noAxeViolations(page);
  await drawer.getByRole("button", { name: "Close" }).click();
  await expect(drawer).toBeHidden();
  await expect(more).toBeFocused();
  const after = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  expect(after).toBe(true);
});

test("FilterBar: setas aparecem só quando a trilha transborda e rolam a lista", async ({ page }) => {
  await page.setViewportSize({ width: 520, height: 600 });
  await story(page, "components-organisms-filterbar--padrao");
  const scroller = page.getByRole("group", { name: "Filter stays" }).locator("ul").locator("..");
  await expect.poll(() => scroller.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  const endArrow = page.locator("button[aria-hidden='true']").last();
  const startArrow = page.locator("button[aria-hidden='true']").first();
  await expect(endArrow).toBeVisible();
  await expect(startArrow).toBeHidden();
  await endArrow.click();
  await expect.poll(() => scroller.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  await expect(startArrow).toBeVisible();
  await noAxeViolations(page);
});

for (const mode of ["light", "dark"]) {
  // interação: Reactions
  test(`Reactions: toggle com nome acessível, tooltip de quem reagiu e axe (${mode})`, async ({ page }) => {
    await story(page, "components-molecules-reactions--na-mensagem", mode);
    const group = page.getByRole("group", { name: "Reactions" });
    const thumbs = group.getByRole("button", { name: "thumbs up 12 reactions, you reacted" });
    await expect(thumbs).toHaveAttribute("aria-pressed", "true");
    const party = group.getByRole("button", { name: "🎉 4 reactions" });
    await expect(party).toHaveAttribute("aria-pressed", "false");
    await party.focus();
    await expect(page.getByRole("tooltip")).toHaveText("Bruno, Clara and 2 more");
    await expect(party).toHaveAccessibleDescription("Bruno, Clara and 2 more");
    await page.keyboard.press("Enter");
    const bumped = group.getByRole("button", { name: "🎉 5 reactions, you reacted" });
    await expect(bumped).toHaveAttribute("aria-pressed", "true");
    // A contagem que mudou anda um pouco; as outras ficam paradas.
    expect(await bumped.locator("span").last().evaluate((el) => getComputedStyle(el).animationName)).not.toBe("none");
    expect(await thumbs.locator("span").last().evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
    await thumbs.click();
    await expect(group.getByRole("button", { name: "thumbs up 11 reactions" })).toHaveAttribute("aria-pressed", "false");
    await noAxeViolations(page);
  });
}

test("Reactions: seletor por setas, Enter adiciona e o foco volta ao botão", async ({ page }) => {
  await story(page, "components-molecules-reactions--na-mensagem");
  const group = page.getByRole("group", { name: "Reactions" });
  const add = group.getByRole("button", { name: "Add reaction" });
  await add.click();
  const picker = page.getByRole("dialog", { name: "Pick a reaction" });
  await expect(picker).toBeVisible();
  const options = picker.getByRole("button");
  await expect(options).toHaveCount(12);
  await expect(options.nth(0)).toBeFocused();
  await expect(picker.locator("button[tabindex='0']")).toHaveCount(1);
  await page.keyboard.press("ArrowRight");
  await expect(options.nth(1)).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(options.nth(7)).toBeFocused();
  await page.keyboard.press("End");
  await expect(options.nth(11)).toBeFocused();
  await page.keyboard.press("Home");
  await expect(options.nth(6)).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await expect(options.nth(0)).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await noAxeViolations(page);
  await page.keyboard.press("Enter");
  await expect(picker).toBeHidden();
  await expect(group.getByRole("button", { name: "😂 1 reaction, you reacted" })).toBeVisible();
  await expect(add).toBeFocused();
  await add.click();
  await page.keyboard.press("Escape");
  await expect(picker).toBeHidden();
});

test("Reactions: max mostra +N, que revela o resto com o foco na primeira nova; contagem no formato do locale", async ({ page }) => {
  await story(page, "components-molecules-reactions--com-limite");
  const group = page.getByRole("group", { name: "Reactions" });
  await expect(group.getByRole("button", { name: "🚀 1,280 reactions" })).toBeVisible();
  await expect(group.locator("[data-reaction]")).toHaveCount(4);
  const more = group.getByRole("button", { name: "Show 3 more reactions" });
  await expect(more).toHaveText("+3");
  await more.click();
  await expect(more).toHaveCount(0);
  await expect(group.getByRole("button", { name: "😂 9 reactions" })).toBeFocused();
  await expect(group.locator("[data-reaction]")).toHaveCount(7);
});

test("Reactions: alvo de toque ≥ 24px e movimento desligado com prefers-reduced-motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await story(page, "components-molecules-reactions--pequeno");
  for (const button of await page.getByRole("group", { name: "Reactions" }).getByRole("button").all()) {
    const box = (await button.boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(24);
    expect(box.width).toBeGreaterThanOrEqual(24);
  }
  await story(page, "components-molecules-reactions--na-mensagem");
  const party = page.getByRole("button", { name: "🎉 4 reactions" });
  await party.click();
  const count = page.getByRole("button", { name: "🎉 5 reactions, you reacted" }).locator("span").last();
  await expect(count).toHaveText("5");
  expect(await count.evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
});

test("Reactions: só leitura desliga os botões e tira o adicionar", async ({ page }) => {
  await story(page, "components-molecules-reactions--so-leitura");
  const group = page.getByRole("group", { name: "Reactions" });
  await expect(group.getByRole("button", { name: "Add reaction" })).toHaveCount(0);
  await expect(group.getByRole("button", { name: /thumbs up/ })).toBeDisabled();
  await noAxeViolations(page);
});
