import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { groupPrice, modifierMode, modifiersPrice, optionBounds, requiredFirst, setModifier, validateModifiers } from "../src/components/ModifierGroup/modifiers";
import { showPreview } from "./support/preview";
test.use({ screenshot: "off", trace: "off" });
const axe = readFileSync("node_modules/axe-core/axe.min.js", "utf8");
const story = (page: Page, id: string, mode = "light") =>
  page.goto(`/iframe.html?id=components-molecules-modifiergroup--${id}&viewMode=story&globals=theme:refy;mode:${mode}`);
async function axeViolations(root: Page | import("@playwright/test").Frame, selector = "#storybook-root") {
  await root.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => undefined))));
  await root.addScriptTag({ content: axe });
  return root.evaluate(async (sel) => {
    const result = await (window as unknown as { axe: { run: (el: Element, opts: object) => Promise<{ violations: { id: string; nodes: unknown[] }[] }> } }).axe.run(document.querySelector(sel)!, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] } });
    return result.violations.map((v) => `${v.id} (${v.nodes.length})`);
  }, selector);
}
// No Storybook os textos dos componentes saem em inglês (sem LocaleProvider); no template, no idioma do navegador (pt-BR).
const money = (n: number, locale = "pt-BR") => new Intl.NumberFormat(locale, { style: "currency", currency: "BRL" }).format(n);
const en = (n: number) => money(n, "en");

test.describe("ModifierGroup (funções puras)", () => {
  const radio = { id: "d", label: "Ponto", min: 1, max: 1, options: [{ id: "a", label: "A" }, { id: "b", label: "B", soldOut: true }, { id: "c", label: "C" }] };
  test("modo pelas regras, rádio troca, esgotada não entra e máximo 1 opcional troca em vez de travar", () => {
    expect(modifierMode(radio)).toBe("radio");
    expect(setModifier(radio, "a", 1, {})).toEqual({ a: 1 });
    expect(setModifier(radio, "c", 1, { a: 1 })).toEqual({ c: 1 });
    expect(setModifier(radio, "b", 1, { a: 1 })).toEqual({ a: 1 });
    const optional = { id: "o", label: "O", max: 1, options: [{ id: "x", label: "X" }, { id: "y", label: "Y" }] };
    expect(modifierMode(optional)).toBe("checkbox");
    expect(setModifier(optional, "y", 1, { x: 1 })).toEqual({ y: 1 });
    expect(setModifier(optional, "y", 0, { y: 1 })).toEqual({});
    const upTo2 = { id: "e", label: "E", max: 2, options: [{ id: "p", label: "P" }, { id: "q", label: "Q" }, { id: "r", label: "R" }] };
    expect(setModifier(upTo2, "r", 1, { p: 1, q: 1 })).toEqual({ p: 1, q: 1 });
  });
  test("quantidade com limite por opção e do grupo; grátis são as unidades mais baratas", () => {
    const sauces = { id: "s", label: "Molhos", max: 4, freeCount: 2, options: [{ id: "k", label: "K", price: 1, max: 3 }, { id: "g", label: "G", price: 2, max: 3 }] };
    expect(modifierMode(sauces)).toBe("quantity");
    expect(optionBounds(sauces, sauces.options[0], { g: 3 }).max).toBe(1);
    expect(setModifier(sauces, "k", 9, {})).toEqual({ k: 3 });
    // Ordem não importa: 1 de 1 real e 3 de 2 reais, os 2 mais baratos (1 e 2) saem grátis.
    expect(groupPrice(sauces, { k: 1, g: 3 })).toBe(4);
    expect(groupPrice(sauces, { g: 1 })).toBe(0);
  });
  test("grupo dentro de opção: valida só quando a opção está escolhida e some junto com ela", () => {
    const side = {
      id: "side",
      label: "Acompanhamento",
      min: 1,
      max: 1,
      options: [{ id: "salad", label: "Salada" }, { id: "fries", label: "Fritas", price: 5, groups: [{ id: "sauce", label: "Molho", min: 1, max: 1, options: [{ id: "hot", label: "Picante", price: 2 }] }] }],
    };
    expect(validateModifiers([side], {}).map((i) => i.groupId)).toEqual(["side"]);
    expect(validateModifiers([side], { fries: 1 }).map((i) => i.groupId)).toEqual(["sauce"]);
    expect(validateModifiers([side], { fries: 1, hot: 1 })).toEqual([]);
    expect(modifiersPrice([side], { fries: 1, hot: 1 })).toBe(7);
    expect(setModifier(side, "salad", 1, { fries: 1, hot: 1 })).toEqual({ salad: 1 });
    expect(requiredFirst([{ id: "a" }, { id: "b", min: 1 }, { id: "c", min: 0 }, { id: "d", min: 2 }]).map((g) => g.id)).toEqual(["b", "d", "a", "c"]);
  });
});

// interação: ModifierGroup
test("ModifierGroup: rádio com a regra em texto, troca pelas setas e axe nos dois modos", async ({ page }) => {
  for (const mode of ["light", "dark"]) {
    await story(page, "padrao", mode);
    const group = page.getByRole("group", { name: "Doneness" });
    await expect(group).toBeVisible();
    await expect(page.getByText("Required · choose 1", { exact: true })).toBeVisible();
    await page.getByRole("radio", { name: "Rare" }).check();
    await page.keyboard.press("ArrowDown");
    await expect(page.getByRole("radio", { name: "Medium" })).toBeChecked();
    expect(await axeViolations(page)).toEqual([]);
  }
});

test("ModifierGroup: até 2 com preço, esgotada recebe foco sem entrar e o limite trava as outras", async ({ page }) => {
  await story(page, "ate-dois");
  await expect(page.getByText("Choose up to 2", { exact: true })).toBeVisible();
  const cheese = page.getByRole("checkbox", { name: `Extra cheese, + ${en(3)}` });
  await expect(cheese).toBeChecked();
  const egg = page.getByRole("checkbox", { name: `Fried egg, + ${en(2.5)}, sold out` });
  await egg.focus();
  await expect(egg).toBeFocused();
  await page.keyboard.press("Space");
  await expect(egg).not.toBeChecked();
  await page.getByRole("checkbox", { name: `Bacon, + ${en(4.5)}` }).check();
  const onion = page.getByRole("checkbox", { name: `Caramelized onion, + ${en(3.5)}` });
  await expect(onion).toHaveAttribute("aria-disabled", "true");
  await expect(page.getByText("Limit reached")).toBeVisible();
  await onion.click({ force: true });
  await expect(onion).not.toBeChecked();
  expect(await axeViolations(page)).toEqual([]);
});

test("ModifierGroup: quantidade por opção com 2 grátis e limite do grupo nos +", async ({ page }) => {
  await story(page, "quantidade");
  await expect(page.getByText("Choose up to 6 · 2 free", { exact: true })).toBeVisible();
  const garlic = page.getByRole("spinbutton", { name: `Garlic mayo, + ${en(2)}` });
  await garlic.fill("3");
  await garlic.press("Tab");
  await expect(garlic).toHaveValue("3");
  const ketchup = page.getByRole("spinbutton", { name: `Ketchup, + ${en(1)}` });
  await ketchup.fill("3");
  await ketchup.press("Tab");
  const mustard = page.getByRole("spinbutton", { name: `Mustard, + ${en(1)}` });
  await mustard.focus();
  await page.keyboard.press("ArrowUp");
  // 3 + 3 = 6: o grupo está cheio, o + da mostarda não sobe.
  await expect(mustard).toHaveValue("0");
  expect(await axeViolations(page)).toEqual([]);
});

test("ModifierGroup: grupo dentro de opção abre ao escolher, erro vem da tela e 375 px sem rolagem de lado", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await story(page, "aninhado");
  await expect(page.getByRole("group", { name: "Sauce for the fries" })).toHaveCount(0);
  await page.getByRole("radio", { name: "Fries" }).check();
  const sauce = page.getByRole("group", { name: "Sauce for the fries" });
  await expect(sauce).toBeVisible();
  await page.getByRole("button", { name: "Add" }).click();
  await expect(sauce.getByText('Choose an option in "Sauce for the fries".')).toBeVisible();
  await page.getByRole("radio", { name: "Mayo" }).check();
  await page.getByRole("radio", { name: "Salad" }).check();
  await expect(sauce).toHaveCount(0);
  await expect(page.getByRole("status")).toHaveText("Extras 0.00 · ready");
  const widths = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, view: window.innerWidth }));
  expect(widths.doc).toBeLessThanOrEqual(widths.view);
});

const playground = (mode: "light" | "dark") => `/iframe.html?id=fundamentos-playground--blocks&viewMode=story&globals=theme:refy;mode:${mode}`;
async function openItem(page: Page, mode: "light" | "dark" = "light") {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(playground(mode));
  const root = page.getByTestId("playground");
  await root.getByRole("navigation", { name: "Escolher template" }).locator('[data-block-target="menu-item-01"]').click();
  const block = root.getByRole("region", { name: "Template: menu-item-01", exact: true });
  const frame = block.locator("iframe").contentFrame();
  await expect(frame.locator("[data-refy-scope]")).toBeVisible({ timeout: 30000 });
  await showPreview(block);
  return { block, frame };
}

test("menu-item-01: obrigatórios primeiro, Adicionar sem acompanhamento rola até o grupo e o total soma extras × quantidade", async ({ page }) => {
  // O teste não mede a animação da rolagem. Com rolagem suave, ela anda no compositor e pode mover o
  // grupo entre o botão descer e subir no check() do "Milk": o mouseup cai em "Nothing, just the tea",
  // o clique vai para a linha e o rádio não muda (candidata da 1.58.0, run 53214984985). Com reduce,
  // o MenuItemBlock rola na hora e o grupo já está parado quando o check() clica.
  await page.emulateMedia({ reducedMotion: "reduce" });
  const { frame } = await openItem(page);
  const names = await frame.getByRole("group").evaluateAll((groups) => groups.filter((g) => !g.parentElement?.closest("fieldset")).map((g) => g.querySelector("legend")?.textContent));
  expect(names).toEqual(["Tea", "Served with", "Extras", "Sweeteners"]);
  const add = frame.getByRole("button", { name: `Add · ${money(42)}` });
  await add.click();
  const served = frame.getByRole("group", { name: "Served with" });
  await expect(served.getByText('Choose an option in "Served with".')).toBeVisible();
  await expect(frame.getByRole("radio", { name: "Milk" })).toBeFocused();
  await frame.getByRole("radio", { name: "Milk" }).check();
  await frame.getByRole("radio", { name: `Oat milk, + ${money(2)}` }).check();
  await frame.getByRole("checkbox", { name: /^Butter cookies/ }).check();
  await frame.getByRole("spinbutton", { name: "Quantity" }).fill("2");
  await frame.getByRole("spinbutton", { name: "Quantity" }).press("Tab");
  const total = (42 + 2 + 6) * 2;
  await frame.getByRole("button", { name: `Add · ${money(total)}` }).click();
  await expect(frame.getByRole("status").filter({ hasText: "Added" })).toHaveText("Added to your bag: 2× Tea for two.");
});

test("menu-item-01: axe nos dois modos e celular sem rolagem de lado", async ({ page }) => {
  for (const mode of ["light", "dark"] as const) {
    const { block } = await openItem(page, mode);
    const handle = await block.locator("iframe").elementHandle();
    const inner = (await handle!.contentFrame())!;
    expect(await axeViolations(inner, "body")).toEqual([]);
  }
  const { block } = await openItem(page);
  await page.getByRole("radiogroup", { name: "Largura da prévia", exact: true }).getByRole("radio", { name: "Celular", exact: true }).click();
  await expect.poll(() => block.locator("iframe").evaluate((el) => Math.round(el.getBoundingClientRect().width))).toBe(375);
  const handle = await block.locator("iframe").elementHandle();
  const inner = (await handle!.contentFrame())!;
  const widths = await inner.evaluate(() => ({ doc: document.documentElement.scrollWidth, view: window.innerWidth }));
  expect(widths.doc).toBeLessThanOrEqual(widths.view);
});

test("menu-item-01: carregando com Skeleton e esgotado sem os grupos nem o Adicionar", async ({ page }) => {
  await page.goto("/iframe.html?id=verification-menu-item-states--carregando&viewMode=story&globals=theme:refy;mode:light");
  await expect(page.locator("[aria-busy='true']")).toBeVisible();
  await expect(page.getByRole("status")).toHaveText("Loading the item");
  await expect(page.getByRole("button")).toHaveCount(0);
  await page.goto("/iframe.html?id=verification-menu-item-states--esgotado&viewMode=story&globals=theme:refy;mode:light");
  await expect(page.getByText("Sold out for today")).toBeVisible();
  await expect(page.getByRole("group")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Add/ })).toHaveCount(0);
  expect(await axeViolations(page)).toEqual([]);
});
