import { test, expect, type Page, type Locator } from "@playwright/test";

// Piso WCAG 2.2 AA (viniciuscoimbra/refy-design#21): regiões e skip link no AppShell (A11Y-01),
// erro ligado ao campo (A11Y-02), foco pelo token do tema (A11Y-04), barra fixa que não cobre o
// foco (A11Y-05) e alvos de pelo menos 24 px (A11Y-06).
const source = process.env.REFY_STORYBOOK_URL ?? `http://127.0.0.1:${process.env.REFY_STORYBOOK_PORT || 6006}`;
const story = (id: string, globals = "theme:refy-site;mode:light") =>
  `${source}/iframe.html?id=${id}&viewMode=story&globals=${globals}`;

const tabKey = (page: Page) =>
  page.context().browser()?.browserType().name() === "webkit" ? "Alt+Tab" : "Tab";

async function open(page: Page, id: string) {
  await page.goto(story(id));
  await page.locator("#storybook-root > *").first().waitFor();
  await page.evaluate(() => document.fonts.ready);
}

async function tabTo(page: Page, target: Locator, limit = 30) {
  for (let step = 0; step < limit; step++) {
    await page.keyboard.press(tabKey(page));
    if (await target.evaluate((element) => element === document.activeElement)) return;
  }
  throw new Error("o Tab não chegou ao alvo");
}

test("AppShell: skip link primeiro, cabeçalho fora do main e navegação com nome", async ({ page }) => {
  await open(page, "components-organisms-appshell--completo");
  const skip = page.getByRole("link", { name: /skip to content/i });
  const hidden = await skip.boundingBox();
  expect(hidden === null || (hidden.width <= 1 && hidden.height <= 1)).toBe(true);
  await page.keyboard.press(tabKey(page));
  await expect(skip).toBeFocused();
  const shown = await skip.boundingBox();
  expect(shown!.width).toBeGreaterThan(24);
  await page.keyboard.press("Enter");
  const main = page.getByRole("main");
  await expect(main).toBeFocused();
  await expect(page.getByRole("banner")).toHaveCount(1);
  await expect(main.getByRole("banner")).toHaveCount(0);
  await expect(page.getByRole("navigation").first()).toHaveAccessibleName(/.+/);
});

test("AppShell: a barra fixa não cobre o controle focado", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 600 });
  await open(page, "components-organisms-appshell--completo");
  const bar = await page.getByRole("banner").boundingBox();
  const padding = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop));
  expect(padding).toBeGreaterThanOrEqual(bar!.height);
  // Um botão no conteúdo, rolado para ficar debaixo da barra (o espaçador garante a rolagem)
  // e então focado pelo programa: o navegador tem de trazê-lo para baixo da barra.
  const main = page.getByRole("main");
  await main.evaluate((element) => {
    const spacer = document.createElement("div");
    spacer.style.height = "2000px";
    element.append(spacer);
  });
  const target = main.getByRole("button").first();
  const before = await target.evaluate((element) => {
    window.scrollTo(0, element.getBoundingClientRect().top + window.scrollY - 10);
    return element.getBoundingClientRect().top;
  });
  expect(before).toBeLessThan(bar!.y + bar!.height - 1);
  await target.focus();
  await expect(target).toBeFocused();
  const box = await target.boundingBox();
  expect(box!.y).toBeGreaterThanOrEqual(bar!.y + bar!.height - 1);
});

for (const [name, id, control] of [
  ["Combobox", "components-molecules-combobox--with-error", "combobox"],
  ["Multiselect", "components-molecules-multiselect--with-error", "combobox"],
  ["Otp", "components-atoms-otp--com-erro", "textbox"],
] as const)
  test(`${name}: o erro faz parte da descrição acessível`, async ({ page }) => {
    await open(page, id);
    const field = page.locator("#storybook-root").getByRole(control).first();
    const error = (await page.locator("#storybook-root p, #storybook-root [role=alert]").last().innerText()).trim();
    expect(error.length).toBeGreaterThan(3);
    await expect(field).toHaveAttribute("aria-invalid", "true");
    await expect(field).toHaveAccessibleDescription(new RegExp(error.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  });

for (const [name, id, selector] of [
  ["Tabs", "components-molecules-tabs--sublinhado", "[role=tab]"],
  ["Chip", "components-atoms-chip--removivel", "button"],
  ["Slider", "components-atoms-slider--playground", "[role=slider]"],
  ["Range", "components-atoms-range--playground", "[role=slider]"],
  ["Matrix2x2", "components-organisms-matrix2x2--selecionavel", "button"],
] as const)
  // interação: Tabs, Chip, Slider, Range, Matrix2x2
  test(`${name}: foco do teclado com o contorno do tema`, async ({ page }) => {
    await open(page, id);
    const target = page.locator(`#storybook-root ${selector}`).first();
    await tabTo(page, target);
    const ring = await target.evaluate((element) => {
      const style = getComputedStyle(element);
      const probe = document.createElement("i");
      probe.style.color = "var(--primary-ink)";
      element.parentElement!.append(probe);
      const brand = getComputedStyle(probe).color;
      probe.remove();
      return { style: style.outlineStyle, width: parseFloat(style.outlineWidth), color: style.outlineColor, brand };
    });
    expect(ring.style).toBe("solid");
    expect(ring.width).toBeGreaterThanOrEqual(2);
    expect(ring.color).toBe(ring.brand);
    // O contorno vem do token, não da regra global: um valor próprio no pai muda o desenho.
    const custom = await target.evaluate((element) => {
      element.parentElement!.style.setProperty("--control-focus-outline", "3px dashed rgb(1, 2, 3)");
      const style = getComputedStyle(element);
      return { style: style.outlineStyle, width: parseFloat(style.outlineWidth), color: style.outlineColor };
    });
    expect(custom).toEqual({ style: "dashed", width: 3, color: "rgb(1, 2, 3)" });
  });

for (const [name, id, selector, prepare] of [
  ["Toast (fechar)", "components-molecules-toast--playground", "button[aria-label]", "toast"],
  ["Combobox (limpar)", "components-molecules-combobox--default", "button[aria-label]", "type"],
  ["Switch", "components-atoms-switch--desligado", "[role=switch]", undefined],
] as const)
  test(`${name}: alvo de pelo menos 24 × 24 px`, async ({ page }) => {
    await open(page, id);
    if (prepare === "type") await page.locator("#storybook-root").getByRole("combobox").first().fill("a");
    if (prepare === "toast") await page.locator("#storybook-root").getByRole("button", { name: "Success" }).click();
    const box = await page.locator(`#storybook-root ${selector}`).last().boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(24);
    expect(box!.height).toBeGreaterThanOrEqual(24);
  });
