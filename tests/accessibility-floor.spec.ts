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

// Achados da revisão do checklist (refy-design#21, A11Y-12).
test("Tabs: com a primeira aba desligada e sem defaultValue, o Tab chega na primeira aba ligada", async ({ page }) => {
  await open(page, "components-molecules-tabs--sublinhado");
  // Troca os itens e remonta: o estado inicial nasce com a primeira aba desligada.
  await page.evaluate(() => {
    const channel = (window as any).__STORYBOOK_ADDONS_CHANNEL__;
    const storyId = "components-molecules-tabs--sublinhado";
    channel.emit("updateStoryArgs", {
      storyId,
      updatedArgs: { items: [{ id: "off", label: "Off", disabled: true, content: null }, { id: "on", label: "On", content: null }, { id: "more", label: "More", content: null }] },
    });
    channel.emit("forceRemount", { storyId });
  });
  await expect(page.getByRole("tab", { name: "Off" })).toBeDisabled();
  const on = page.getByRole("tab", { name: "On" });
  await expect(on).toHaveAttribute("aria-selected", "true");
  await expect(on).toHaveAttribute("tabindex", "0");
  await tabTo(page, on);
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "More" })).toBeFocused();
});

for (const [name, id, trigger] of [
  ["Tooltip", "components-molecules-tooltip--no-botao", "button"],
  ["HoverCard", "components-molecules-hovercard--sem-delay", "a"],
] as const) test(`${name}: Esc fecha o que abriu pelo ponteiro, com o foco em outro lugar (1.4.13)`, async ({ page }) => {
  await open(page, id);
  await page.locator(`#storybook-root ${trigger}`).first().hover();
  const surface = name === "Tooltip" ? page.getByRole("tooltip") : page.getByText("SaaS B2B");
  await expect(surface).toBeVisible();
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await page.keyboard.press("Escape");
  await expect(surface).toBeHidden();
});

function luminance(color: string) {
  const [r, g, b] = color.match(/[\d.]+/g)!.slice(0, 3).map(Number).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const ratio = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

for (const mode of ["light", "dark"]) test(`UsageMeter em atenção: texto 4,5:1 (${mode}); Otp usa a borda de campo do tema`, async ({ page }) => {
  await page.goto(story("components-molecules-usagemeter--atencao", `theme:${mode}`));
  const used = page.locator('[class*="value-warn"] [class*="used"]').first();
  await used.waitFor();
  const text = await used.evaluate((el) => {
    let node: Element | null = el;
    let bg = "rgba(0, 0, 0, 0)";
    while (node && /rgba\(0, 0, 0, 0\)|transparent/.test(bg)) { bg = getComputedStyle(node).backgroundColor; node = node.parentElement; }
    return { fg: getComputedStyle(el).color, bg };
  });
  expect(ratio(text.fg, text.bg), JSON.stringify(text)).toBeGreaterThanOrEqual(4.5);
  // A borda do Otp segue --field-border, a mesma do Input: o tema decide o contraste (1.4.11).
  await page.goto(story("components-atoms-otp--playground", `theme:${mode}`));
  const cell = page.locator("#storybook-root input").first();
  await cell.waitFor();
  await cell.evaluate((el) => (el as HTMLElement).style.setProperty("--field-border", "rgb(1, 2, 3)"));
  // A cor da borda tem transição: espera o valor final.
  await expect.poll(() => cell.evaluate((el) => getComputedStyle(el).borderTopColor)).toBe("rgb(1, 2, 3)");
});

// Mover sem arrastar (2.5.7, A11Y-10): um toque pega, outro toque solta.
const orderOf = (page: Page) =>
  page.locator("[data-sortable-item]").evaluateAll((items) => items.map((item) => item.querySelector('[class*="label"]')?.textContent ?? ""));

test("SortableList: tocar na alça pega e tocar em outra alça solta ali, sem arrastar", async ({ page }) => {
  await open(page, "components-molecules-sortablelist--padrao");
  const brief = page.getByRole("button", { name: "Reorder Write the brief" });
  await brief.click();
  await expect(brief).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Reorder Review with the team" }).click();
  await expect(brief).toHaveAttribute("aria-pressed", "false");
  expect((await orderOf(page)).slice(0, 4)).toEqual(["Interview five users", "Sketch the first screens", "Review with the team", "Write the brief"]);
  await expect(page.locator('[aria-live="assertive"]')).toHaveText("Write the brief dropped at position 4 of 8.");
  // Tocar duas vezes na mesma alça solta no lugar.
  await brief.click();
  await brief.click();
  await expect(brief).toHaveAttribute("aria-pressed", "false");
  expect((await orderOf(page))[3]).toBe("Write the brief");
});

test("SortableList: pego pelo teclado e solto por toque não perde item; alça fixa não recebe; clique sem ponteiro pega", async ({ page }) => {
  await open(page, "components-molecules-sortablelist--padrao");
  const brief = page.getByRole("button", { name: "Reorder Write the brief" });
  await brief.focus();
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowDown");
  await page.getByRole("button", { name: "Reorder Build the prototype" }).click();
  const order = await orderOf(page);
  expect(new Set(order).size).toBe(8);
  expect(order.indexOf("Write the brief")).toBe(4);
  await expect(brief).toHaveAttribute("aria-pressed", "false");
  // Clique de tecnologia assistiva: sem tecla nem ponteiro.
  await brief.evaluate((el) => (el as HTMLButtonElement).click());
  await expect(brief).toHaveAttribute("aria-pressed", "true");
  await brief.evaluate((el) => (el as HTMLButtonElement).click());
  await expect(brief).toHaveAttribute("aria-pressed", "false");

  await open(page, "components-molecules-sortablelist--itens-fixos");
  const projects = page.getByRole("button", { name: "Reorder Projects" });
  await projects.click();
  // aria-disabled: o Playwright esperaria para sempre; uma pessoa pode tocar mesmo assim.
  await page.getByRole("button", { name: "Reorder Home" }).click({ force: true });
  expect((await orderOf(page)).slice(0, 2)).toEqual(["Home", "Projects"]);
  await expect(projects).toHaveAttribute("aria-pressed", "true");
  // Esc com o foco em outra alça devolve o item pego.
  await page.keyboard.press("Escape");
  await expect(projects).toHaveAttribute("aria-pressed", "false");
});

test("Resizable: tocar no divisor e depois no painel leva o divisor até ali; Enter recolhe e devolve", async ({ page }) => {
  await open(page, "components-molecules-resizable--interativo");
  const separator = page.getByRole("separator");
  const root = separator.locator("xpath=..");
  const before = await separator.getAttribute("aria-valuenow");
  await separator.click();
  await expect(separator).toHaveAttribute("data-armed", "true");
  // Um botão no painel não age com o toque que posiciona o divisor, nem trava o clique seguinte.
  await page.evaluate(() => {
    // Cobre a área toda, para continuar sob o ponteiro quando o divisor andar.
    const root = document.querySelector('[role="separator"]')!.parentElement!;
    const button = document.createElement("button");
    button.id = "probe";
    button.textContent = "Probe";
    button.style.cssText = "position:absolute;inset:0;opacity:0";
    root.style.position = "relative";
    root.append(button);
    let hits = 0;
    button.addEventListener("pointerdown", () => (hits += 1));
    button.addEventListener("pointerup", () => (hits += 1));
    button.addEventListener("click", () => (hits += 1));
    (window as any).__probe = () => hits;
  });
  const box = (await root.boundingBox())!;
  await page.mouse.click(box.x + box.width * 0.3, box.y + box.height / 2);
  expect(await page.evaluate(() => (window as any).__probe())).toBe(0);
  await page.waitForTimeout(50);
  await page.locator("#probe").focus();
  await page.keyboard.press("Enter");
  expect(await page.evaluate(() => (window as any).__probe())).toBe(1);
  await page.evaluate(() => document.querySelector("#probe")!.remove());
  await expect(separator).not.toHaveAttribute("data-armed", "true");
  const placed = Number(await separator.getAttribute("aria-valuenow"));
  expect(Math.abs(placed - 30)).toBeLessThanOrEqual(2);
  await separator.focus();
  await page.keyboard.press("Enter");
  await expect(separator).toHaveAttribute("aria-valuenow", (await separator.getAttribute("aria-valuemin"))!);
  await page.keyboard.press("Enter");
  await expect(separator).toHaveAttribute("aria-valuenow", String(placed));
  expect(before).not.toBeNull();
});

test("Tabs: desligar a aba atual depois de montar passa a seleção para a primeira ligada", async ({ page }) => {
  await open(page, "components-molecules-tabs--sublinhado");
  await expect(page.getByRole("tab", { name: "Overview" })).toHaveAttribute("aria-selected", "true");
  await page.evaluate(() => {
    (window as any).__STORYBOOK_ADDONS_CHANNEL__.emit("updateStoryArgs", {
      storyId: "components-molecules-tabs--sublinhado",
      updatedArgs: { items: [{ id: "general", label: "Overview", disabled: true, content: null }, { id: "issues", label: "Issues", content: null }] },
    });
  });
  await expect(page.getByRole("tab", { name: "Issues" })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("tab", { name: "Issues" })).toHaveAttribute("tabindex", "0");
});

test("Topbar estreito: o botão de busca continua com nome", async ({ page }) => {
  await page.setViewportSize({ width: 420, height: 800 });
  await open(page, "components-organisms-topbar--padrao");
  const search = page.locator("#storybook-root header button").filter({ has: page.locator("kbd") });
  await expect(search).toHaveCount(1);
  expect((await search.evaluate((el) => el.getBoundingClientRect().width))).toBeLessThanOrEqual(40);
  await expect(page.getByRole("button", { name: /search|busca|buscar/i })).toHaveCount(1);
});

test("PropertyMedia: com muitas fotos, no máximo 7 pontos de 24 px, sempre com o atual", async ({ page }) => {
  await open(page, "components-molecules-propertymedia--paisagem");
  const dots = page.getByRole("group", { name: /photo/i }).getByRole("button");
  const count = await dots.count();
  expect(count).toBeLessThanOrEqual(7);
  for (const box of await dots.evaluateAll((els) => els.map((el) => el.getBoundingClientRect()))) {
    expect(box.width).toBeGreaterThanOrEqual(24);
    expect(box.height).toBeGreaterThanOrEqual(24);
  }
  await expect(dots.and(page.locator('[aria-current="true"]'))).toHaveCount(1);
});

test("SortableList: pegar pelo teclado com o botão do mouse preso não deixa o arraste trocar o item", async ({ page }) => {
  await open(page, "components-molecules-sortablelist--padrao");
  const handles = page.locator("[data-sortable-handle]");
  const second = handles.nth(1);
  const box = (await second.boundingBox())!;
  const before = await orderOf(page);
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowUp");
  await page.mouse.move(box.x + box.width / 2, box.y + box.height * 6, { steps: 8 });
  await page.mouse.up();
  const after = await orderOf(page);
  expect(new Set(after).size).toBe(before.length);
  expect(after.slice().sort()).toEqual(before.slice().sort());
});

test("PropertyMedia: com dez fotos, sete pontos que seguem a atual e o foco não se perde ao dar a volta", async ({ page }) => {
  const id = "components-molecules-propertymedia--paisagem";
  await open(page, id);
  await page.evaluate((storyId) => {
    const tint = ["#b8dcf0", "#f1c99b", "#c8d4f0", "#d3dff0", "#e0c3a5"];
    const items = Array.from({ length: 10 }, (_, i) => ({
      src: `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"><rect width="100%" height="100%" fill="${tint[i % 5]}"/></svg>`)}`,
      alt: `Photo ${i + 1}`,
    }));
    (window as any).__STORYBOOK_ADDONS_CHANNEL__.emit("updateStoryArgs", { storyId, updatedArgs: { items } });
  }, id);
  const group = page.locator('[role="group"]').filter({ has: page.locator("button[aria-current]") });
  const dots = group.getByRole("button");
  await expect(dots).toHaveCount(7);
  await dots.first().focus();
  await page.keyboard.press("ArrowLeft");
  await expect(dots).toHaveCount(7);
  await expect(group.locator('[aria-current="true"]')).toBeFocused();
  await expect(group.locator('[aria-current="true"]')).toHaveAccessibleName(/10/);
  await page.keyboard.press("ArrowRight");
  await expect(group.locator('[aria-current="true"]')).toBeFocused();
  await expect(group.locator('[aria-current="true"]')).toHaveAccessibleName(/\b1\b/);
});

test("Rating: Delete e Backspace voltam a zero pelo teclado; no tamanho sm, estrelas de 24 px", async ({ page }) => {
  const id = "components-atoms-rating--escolha";
  await open(page, id);
  const group = page.getByRole("radiogroup", { name: "Your rating" });
  await group.getByRole("radio", { checked: true }).focus();
  await page.keyboard.press("Delete");
  await expect(group.getByRole("radio", { checked: true })).toHaveCount(0);
  await expect(page.getByText("Value: 0")).toBeVisible();
  await expect(group.getByRole("radio").first()).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByText("Value: 1")).toBeVisible();
  await page.keyboard.press("Backspace");
  await expect(page.getByText("Value: 0")).toBeVisible();
  await page.evaluate((storyId) => {
    (window as any).__STORYBOOK_ADDONS_CHANNEL__.emit("updateStoryArgs", { storyId, updatedArgs: { size: "sm" } });
  }, id);
  await expect.poll(() => group.getByRole("radio").first().evaluate((el) => el.getBoundingClientRect().width)).toBeGreaterThanOrEqual(24);
  const boxes = await group.getByRole("radio").evaluateAll((els) => els.map((el) => el.getBoundingClientRect()));
  for (const box of boxes) expect(box.height).toBeGreaterThanOrEqual(24);
  for (let i = 1; i < boxes.length; i++) expect(boxes[i].left).toBeGreaterThanOrEqual(boxes[i - 1].right - 0.5);
});
