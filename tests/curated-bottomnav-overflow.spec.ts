import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { axeSource } from "./support/axe";
test.use({ screenshot: "off", trace: "off" });
const axe = axeSource;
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
const visibleItems = (page: Page) => page.locator("#storybook-root li[data-overflow-item]:visible");
/** N do botão "+N" pelo nome acessível ("3 more items"); 0 quando não há botão. */
// Lê numa só ida à página: em três passos (contar, ver se aparece, ler o nome), o botão podia sumir
// entre um e outro quando a largura mudava, e a leitura do nome esperava por um botão que não volta.
async function hiddenCount(page: Page) {
  return page.locator("#storybook-root").evaluate((root) => {
    const more = Array.from(root.querySelectorAll<HTMLElement>("button")).find((button) => /^\d+ more items?$/.test(button.getAttribute("aria-label") ?? button.textContent ?? "") && button.checkVisibility());
    return more ? Number((more.getAttribute("aria-label") ?? more.textContent ?? "0").split(" ")[0]) : 0;
  });
}

for (const mode of ["light", "dark"]) {
  // interação: BottomNav
  test(`BottomNav: nav com nome, links com aria-current, aviso falado, Tab pelos destinos, alvos de 44 px e axe (${mode})`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 760 });
    await story(page, "components-organisms-bottomnav--padrao", mode);
    const nav = page.getByRole("navigation", { name: "Main" });
    await expect(nav).toBeVisible();
    const links = nav.getByRole("link");
    await expect(links).toHaveCount(4);
    await expect(nav.getByRole("link", { name: "Home" })).toHaveAttribute("aria-current", "page");
    await expect(nav.locator("[aria-current]")).toHaveCount(1);
    await expect(nav.getByRole("link", { name: "Inbox, 3 new" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Profile, new" })).toBeVisible();
    // O contador é desenho: o leitor de tela ouve só o texto, não o "3" solto.
    expect(await nav.getByRole("link", { name: "Inbox, 3 new" }).locator("[data-count]").getAttribute("data-count")).toBe("3");
    // O número do contador vem do CSS (fora do axe): o contraste é conferido aqui, texto pequeno ≥ 4,5.
    const badge = await nav.locator("[data-count]").first().evaluate((el) => { const cs = getComputedStyle(el); return [cs.color, cs.backgroundColor]; });
    expect(contrast(badge[0], badge[1])).toBeGreaterThanOrEqual(4.5);
    // O ícone do item atual fica sobre o indicador: objeto gráfico, ≥ 3 (com --primary-ink dava 1,25 no claro).
    const indicator = await nav.locator("[aria-current] svg").first().evaluate((svg) => { const pill = svg.parentElement!; return [getComputedStyle(svg).color, getComputedStyle(pill).backgroundColor]; });
    expect(contrast(indicator[0], indicator[1])).toBeGreaterThanOrEqual(3);
    // Ícone e rótulo sempre visíveis.
    for (const name of ["Home", "Search", "Inbox", "Profile"]) await expect(nav.getByText(name, { exact: true })).toBeVisible();
    // Alvos de toque de 44 px no mínimo.
    for (const link of await links.all()) {
      const box = (await link.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
    }
    // Área segura: o rodapé soma env(safe-area-inset-bottom) por baixo.
    expect(await nav.evaluate((el) => getComputedStyle(el).position)).toBe("sticky");
    await links.first().focus();
    for (const name of ["Search", "Inbox, 3 new", "Profile, new"]) {
      await page.keyboard.press("Tab");
      await expect(nav.getByRole("link", { name })).toBeFocused();
    }
    expect(await nav.getByRole("link", { name: "Profile, new" }).evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe("none");
    await noAxeViolations(page);
  });
}

// interação: BottomNav
test("BottomNav com botões: clique e Enter trocam o destino atual e chamam onSelect", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 760 });
  await story(page, "components-organisms-bottomnav--botoes");
  const nav = page.getByRole("navigation", { name: "Main" });
  await expect(nav.getByRole("link")).toHaveCount(0);
  await expect(nav.getByRole("button")).toHaveCount(4);
  await expect(nav.getByRole("button", { name: "Home" })).toHaveAttribute("aria-current", "page");
  await nav.getByRole("button", { name: "Search" }).click();
  await expect(nav.getByRole("button", { name: "Search" })).toHaveAttribute("aria-current", "page");
  await expect(nav.getByRole("button", { name: "Home" })).not.toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("heading", { name: "Search" })).toBeVisible();
  await nav.getByRole("button", { name: "Inbox, 3 new" }).focus();
  await page.keyboard.press("Enter");
  await expect(nav.getByRole("button", { name: "Inbox, 3 new" })).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("heading", { name: "Inbox" })).toBeVisible();
  await noAxeViolations(page);
});

// interação: BottomNav
test("BottomNav: ação central entre as metades, cinco destinos com 99+ e destino desligado", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 760 });
  await story(page, "components-organisms-bottomnav--acao-central");
  const nav = page.getByRole("navigation", { name: "Main" });
  await expect(nav.locator("a, button")).toHaveCount(5);
  const names = await nav.locator("a, button").evaluateAll((els) => els.map((el) => el.getAttribute("aria-label") ?? el.textContent ?? ""));
  expect(names[2]).toBe("New post");
  expect(names).toHaveLength(5);
  const action = nav.getByRole("button", { name: "New post" });
  const box = (await action.boundingBox())!;
  expect(box.width).toBeGreaterThanOrEqual(44);
  const bar = (await nav.boundingBox())!;
  expect(box.y).toBeLessThan(bar.y);
  await noAxeViolations(page);

  await story(page, "components-organisms-bottomnav--cinco-destinos");
  const five = page.getByRole("navigation", { name: "Main" });
  await expect(five.getByRole("listitem")).toHaveCount(5);
  expect(await five.getByRole("link", { name: "Projects, 120 new" }).locator("[data-count]").getAttribute("data-count")).toBe("99+");
  await expect(five.getByRole("link", { name: "Settings" })).toHaveAttribute("aria-disabled", "true");
  for (const item of await five.locator("a, button").all()) expect((await item.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await noAxeViolations(page);
});

for (const mode of ["light", "dark"]) {
  // interação: OverflowList
  test(`OverflowList: o que não cabe vira "+N", o menu traz os escondidos, a conta acompanha a largura e axe (${mode})`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 700 });
    await story(page, "components-molecules-overflowlist--padrao", mode);
    await expect(page.getByRole("list", { name: "Actions" })).toBeVisible();
    await expect.poll(() => hiddenCount(page)).toBe(0);
    await expect(visibleItems(page)).toHaveCount(7);

    await page.setViewportSize({ width: 360, height: 700 });
    await expect.poll(() => hiddenCount(page)).toBeGreaterThan(0);
    const hidden = await hiddenCount(page);
    await expect(visibleItems(page)).toHaveCount(7 - hidden);
    // O que fica é o começo da lista: colapsa do fim.
    await expect(page.getByRole("button", { name: "New", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Help", exact: true })).toBeHidden();
    // Nada transborda a linha.
    expect(await page.getByRole("list", { name: "Actions" }).evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);

    const more = page.getByRole("button", { name: `${hidden} more ${hidden === 1 ? "item" : "items"}` });
    await expect(more).toHaveText(`+${hidden}`);
    await expect(more).toHaveAttribute("aria-haspopup", "menu");
    await more.focus();
    await page.keyboard.press("Enter");
    const menu = page.getByRole("menu");
    await expect(menu).toBeVisible();
    await expect(menu.getByRole("menuitem")).toHaveCount(hidden);
    await expect(menu.getByRole("menuitem").last()).toHaveText("Help");
    await noAxeViolations(page);
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(more).toBeFocused();

    await page.setViewportSize({ width: 560, height: 700 });
    await expect.poll(() => hiddenCount(page)).toBeLessThan(hidden);
    const wider = await hiddenCount(page);
    await expect(visibleItems(page)).toHaveCount(7 - wider);
    await noAxeViolations(page);
  });
}

// interação: OverflowList
test("OverflowList: o primeiro quadro pintado já sai com o +N, sem a linha transbordando antes (sem pulo de layout)", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 700 });
  // Em cada quadro antes da pintura, anota se a lista transborda e quantos itens estão à mostra.
  await page.addInitScript(() => {
    const w = window as unknown as { __frames: { overflow: boolean; shown: number }[] };
    w.__frames = [];
    const tick = () => {
      const list = document.querySelector("#storybook-root ul");
      if (list) w.__frames.push({ overflow: list.scrollWidth > list.clientWidth + 1, shown: list.querySelectorAll(":scope > li:not([hidden])").length });
      if (w.__frames.length < 30) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  await story(page, "components-molecules-overflowlist--padrao");
  await expect.poll(() => hiddenCount(page)).toBeGreaterThan(0);
  await expect.poll(() => page.evaluate(() => (window as unknown as { __frames: unknown[] }).__frames.length)).toBeGreaterThanOrEqual(30);
  const frames = await page.evaluate(() => (window as unknown as { __frames: { overflow: boolean; shown: number }[] }).__frames);
  expect(frames.length).toBeGreaterThan(0);
  expect(frames.filter((f) => f.overflow)).toEqual([]);
  // A contagem não oscila: todo quadro mostra o mesmo número de itens.
  expect(new Set(frames.map((f) => f.shown)).size).toBe(1);
});

// interação: OverflowList
test("OverflowList: escolher no menu chama onSelect e o item em foco que some passa o foco ao +N", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 700 });
  await story(page, "components-molecules-overflowlist--escolha");
  await expect.poll(() => hiddenCount(page)).toBe(0);
  await page.getByRole("button", { name: "Settings", exact: true }).focus();
  await page.setViewportSize({ width: 360, height: 700 });
  await expect.poll(() => hiddenCount(page)).toBeGreaterThan(0);
  const more = page.getByRole("button", { name: /^\d+ more items?$/ });
  await expect(more).toBeFocused();
  await page.keyboard.press("ArrowDown");
  const menu = page.getByRole("menu");
  await expect(menu).toBeVisible();
  await menu.getByRole("menuitem", { name: "Settings" }).click();
  await expect(page.getByRole("status")).toHaveText("Chosen: settings");
  await expect(menu).toBeHidden();
  // Clique num item da linha também chama onSelect.
  await page.getByRole("button", { name: "New", exact: true }).click();
  await expect(page.getByRole("status")).toHaveText("Chosen: new");
});

// interação: OverflowList
test("OverflowList: trilha colapsa do início com o +N na frente, maxVisible limita e renderOverflow substitui o botão", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 700 });
  await story(page, "components-molecules-overflowlist--trilha");
  const trail = page.getByRole("list", { name: "Breadcrumb" });
  await expect.poll(() => hiddenCount(page)).toBeGreaterThan(0);
  await expect(page.getByRole("link", { name: "Overflow list" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Home" })).toBeHidden();
  // O "+N" é o primeiro item da trilha.
  expect(await trail.locator("> li:visible").first().locator("button").count()).toBe(1);
  await trail.getByRole("button").click();
  await expect(page.getByRole("menuitem").first()).toHaveText("Home");
  await page.keyboard.press("Escape");
  await page.setViewportSize({ width: 1200, height: 700 });
  await expect.poll(() => hiddenCount(page)).toBe(0);
  await expect(page.getByRole("link", { name: "Home" })).toBeVisible();
  await noAxeViolations(page);

  await story(page, "components-molecules-overflowlist--limite-fixo");
  await expect(visibleItems(page)).toHaveCount(3);
  await expect(page.getByRole("button", { name: "4 more items" })).toHaveText("+4");

  await story(page, "components-molecules-overflowlist--contador-proprio");
  await page.setViewportSize({ width: 360, height: 700 });
  await expect(page.getByText(/^and \d+ more$/)).toBeVisible();
  await expect(page.getByRole("button", { name: /more items?$/ })).toHaveCount(0);
  const shown = await visibleItems(page).count();
  const rest = Number((await page.getByText(/^and \d+ more$/).textContent())!.match(/\d+/)![0]);
  expect(shown + rest).toBe(9);
});
