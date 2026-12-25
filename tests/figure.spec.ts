import { createElement, Fragment } from "react";
import { hasContent, regionName } from "../src/components/Figure/hasContent";
import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { axeSource } from "./support/axe";

// Figure (viniciuscoimbra/refy-design#22, OpenSpec add-figure): figura que sai da medida do texto
// dentro do Prose e, no celular, rola uma imagem mais larga que a coluna de borda a borda.
test.use({ screenshot: "off", trace: "off" });
const story = (page: Page, id: string, mode = "light") =>
  page.goto(`/iframe.html?id=components-molecules-figure--${id}&viewMode=story&globals=theme:refy;mode:${mode}`);
async function noAxeViolations(page: Page) {
  await page.addScriptTag({ content: axeSource });
  const violations = await page.evaluate(async () => {
    const result = await (window as unknown as { axe: { run: (el: Element, opts: object) => Promise<{ violations: { id: string; nodes: unknown[] }[] }> } }).axe.run(document.querySelector("#storybook-root")!, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] },
      resultTypes: ["violations"],
    });
    return result.violations.map((v) => `${v.id} (${v.nodes.length})`);
  });
  expect(violations).toEqual([]);
}
const box = (page: Page, selector: string) =>
  page.locator(selector).first().evaluate((element) => {
    const rect = element.getBoundingClientRect();
    return { left: rect.left, right: rect.right, width: rect.width };
  });

// FIG-01
test("Figure: imagem com alt num <figure> real e legenda no <figcaption>", async ({ page }) => {
  await story(page, "padrao");
  const figure = page.locator("#storybook-root figure");
  await expect(figure).toHaveCount(1);
  await expect(figure.locator("img")).toHaveAttribute("alt", /.+/);
  await expect(figure.locator("figcaption")).toHaveText(/.+/);
  await expect(page.getByRole("figure")).toHaveAccessibleName(/.+/);
});

test("Figure: children no lugar da imagem, com a mesma legenda", async ({ page }) => {
  await story(page, "com-conteudo");
  const figure = page.locator("#storybook-root figure");
  await expect(figure.locator("img")).toHaveCount(0);
  await expect(figure.getByRole("table")).toBeVisible();
  await expect(figure.locator("figcaption")).toHaveText(/.+/);
  // Em fit, uma mídia larga passada como children (um canvas de 980 px) cabe na coluna.
  await page.setViewportSize({ width: 390, height: 844 });
  const fit = await figure.evaluate((element) => {
    const wrapper = element.querySelector("[data-refy-figure-children]")!;
    const canvas = document.createElement("canvas");
    canvas.width = 980; canvas.height = 400;
    wrapper.replaceChildren(canvas);
    return { canvas: canvas.getBoundingClientRect().width, column: element.getBoundingClientRect().width, page: document.documentElement.scrollWidth - document.documentElement.clientWidth };
  });
  expect(fit.canvas).toBeLessThanOrEqual(fit.column + 0.5);
  expect(fit.page).toBeLessThanOrEqual(0);
  // Legenda com uma palavra longa quebra dentro da coluna.
  const caption = await figure.locator("figcaption").evaluate((element) => {
    element.textContent = "x".repeat(80);
    return element.scrollWidth - element.clientWidth;
  });
  expect(caption).toBeLessThanOrEqual(0);
});

test("Figure fit: mídia aninhada no conteúdo do chamador também cabe na coluna, com a proporção", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await story(page, "com-conteudo");
  const figure = page.locator("#storybook-root figure");
  const sizes = await figure.evaluate(async (element) => {
    const wrapper = element.querySelector("[data-refy-figure-children]")!;
    // O exemplo da revisão: um canvas de 980 px dentro de uma div do chamador.
    const outer = document.createElement("div");
    const canvas = document.createElement("canvas");
    canvas.width = 980; canvas.height = 400;
    outer.append(canvas);
    // Imagem dentro de <picture>, um nível mais fundo.
    const deep = document.createElement("div");
    const picture = document.createElement("picture");
    const image = document.createElement("img");
    image.width = 980; image.height = 400;
    image.src = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="980" height="400"/>');
    picture.append(image);
    deep.append(picture);
    // SVG com viewBox e largura fixa: cabe sem esticar.
    const svgBox = document.createElement("div");
    svgBox.innerHTML = '<svg width="980" height="400" viewBox="0 0 980 400"><rect width="980" height="400"/></svg>';
    wrapper.replaceChildren(outer, deep, svgBox);
    await image.decode();
    const svg = svgBox.querySelector("svg")!;
    const box = (node: Element) => node.getBoundingClientRect();
    return {
      column: box(element).width,
      canvas: { w: box(canvas).width, h: box(canvas).height },
      image: { w: box(image).width, h: box(image).height },
      svg: { w: box(svg).width, h: box(svg).height },
      page: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  });
  for (const media of [sizes.canvas, sizes.image, sizes.svg]) {
    expect(media.w).toBeLessThanOrEqual(sizes.column + 0.5);
    expect(Math.abs(media.h - media.w * 400 / 980)).toBeLessThan(1.5);
  }
  expect(sizes.page).toBeLessThanOrEqual(0);
});

test("Figure fit: dois canvas lado a lado num flex do chamador dividem a coluna", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await story(page, "com-conteudo");
  const sizes = await page.locator("#storybook-root figure").evaluate((element) => {
    const row = document.createElement("div");
    row.style.display = "flex";
    for (let index = 0; index < 2; index += 1) {
      const canvas = document.createElement("canvas");
      canvas.width = 490; canvas.height = 400;
      row.append(canvas);
    }
    element.querySelector("[data-refy-figure-children]")!.replaceChildren(row);
    return { row: row.scrollWidth, column: element.getBoundingClientRect().width, page: document.documentElement.scrollWidth - document.documentElement.clientWidth };
  });
  expect(sizes.row).toBeLessThanOrEqual(sizes.column + 0.5);
  expect(sizes.page).toBeLessThanOrEqual(0);
});

test("Figure scroll: a região some quando o conteúdo deixa de passar só pelo padding", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await story(page, "no-artigo");
  const figure = page.locator('#storybook-root figure[data-span="wide"]');
  await figure.evaluate((element) => {
    element.style.setProperty("--pad", "16px");
    const chart = document.createElement("div");
    chart.style.cssText = "width: 100%; box-sizing: content-box; padding-inline: var(--pad); block-size: 100px";
    element.querySelector("img")!.replaceWith(chart);
  });
  await expect(figure.getByRole("region")).toHaveCount(1);
  await figure.evaluate((element) => element.style.setProperty("--pad", "0px"));
  await expect(figure.getByRole("region")).toHaveCount(0);
});

test("Figure scroll: a região aparece quando um padding passa a empurrar o conteúdo", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await story(page, "no-artigo");
  const figure = page.locator('#storybook-root figure[data-span="wide"]');
  await figure.evaluate((element) => {
    element.style.setProperty("--pad", "0px");
    const holder = document.createElement("div");
    holder.style.paddingInlineStart = "var(--pad)";
    const image = element.querySelector("img")!;
    image.style.cssText = "display: block; width: 100cqi; max-width: none";
    image.replaceWith(holder);
    holder.append(image);
  });
  await expect(figure.getByRole("region")).toHaveCount(0);
  await figure.evaluate((element) => element.style.setProperty("--pad", "16px"));
  await expect(figure.getByRole("region")).toHaveCount(1);
});

test("Figure scroll: mídia aninhada mantém a largura de rolagem", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await story(page, "no-artigo");
  const figure = page.locator('#storybook-root figure[data-span="wide"]');
  const sizes = await figure.evaluate(async (element) => {
    const track = element.querySelector("[class*='track']") as HTMLElement;
    const image = track.querySelector("img")!;
    await image.decode();
    const area = track.parentElement!;
    return { image: image.getBoundingClientRect().width, area: area.clientWidth };
  });
  expect(sizes.image / sizes.area).toBeGreaterThan(1.5);
});

// FIG-02
test("Figure no Prose: wide ocupa a coluna e o texto fica na medida do Prose", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await story(page, "no-artigo");
  // A medida é em ch, que muda quando a fonte do tema chega. Sem esperar, o parágrafo era medido com a
  // fonte de reserva e a sonda logo depois com a fonte do tema: 55 px de diferença, 1 em 2 rodadas no Linux.
  await expect(page.locator("#storybook-root p").first()).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const prose = await box(page, "#storybook-root [data-refy-prose-column]");
  const paragraph = await box(page, "#storybook-root p");
  const text = await box(page, '#storybook-root figure[data-span="text"]');
  const wide = await box(page, '#storybook-root figure[data-span="wide"]');
  // A medida vem do próprio Prose: uma sonda com a largura de --prose-measure dentro dele.
  const measure = await page.locator("#storybook-root p").first().evaluate((element) => {
    const probe = document.createElement("div");
    probe.style.inlineSize = "var(--prose-measure, 68ch)";
    element.parentElement!.append(probe);
    const width = probe.getBoundingClientRect().width;
    probe.remove();
    return width;
  });
  expect(Math.abs(paragraph.width - measure)).toBeLessThan(2);
  expect(paragraph.width).toBeLessThan(prose.width - 200);
  expect(Math.abs(paragraph.left - prose.left - (prose.right - paragraph.right))).toBeLessThan(2);
  expect(Math.abs(text.width - paragraph.width)).toBeLessThan(2);
  expect(Math.abs(text.left - paragraph.left)).toBeLessThan(2);
  expect(Math.abs(wide.left - prose.left)).toBeLessThan(2);
  expect(Math.abs(wide.right - prose.right)).toBeLessThan(2);
  // O ritmo do Prose continua separando o parágrafo da figura.
  const gap = await page.locator('#storybook-root figure[data-span="text"]').evaluate((element) =>
    element.getBoundingClientRect().top - element.previousElementSibling!.getBoundingClientRect().bottom);
  expect(gap).toBeGreaterThan(8);
  // Na largura do desktop a figura larga cabe: não rola, então não vira região nem entra no Tab.
  await expect(page.locator('#storybook-root figure[data-span="wide"] [tabindex]')).toHaveCount(0);
  await expect(page.getByRole("region")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
});

test("Prose sem figura larga continua um bloco na medida do texto", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/iframe.html?id=components-atoms-prose--interativo&viewMode=story&globals=theme:refy;mode:light");
  const prose = page.locator("#storybook-root p").first().locator("xpath=..");
  await expect(prose).toBeVisible();
  const styles = await prose.evaluate((element) => {
    const probe = document.createElement("div");
    probe.style.inlineSize = "var(--prose-measure, 68ch)";
    element.append(probe);
    const measure = probe.getBoundingClientRect().width;
    probe.remove();
    return { display: getComputedStyle(element).display, width: element.getBoundingClientRect().width, measure };
  });
  expect(styles.display).toBe("block");
  expect(styles.width).toBeLessThanOrEqual(styles.measure + 1);
});

test("Figure no Prose: seção que abre com título mantém o espaço de antes, sem somar margens", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await story(page, "no-artigo");
  const { gap, heading } = await page.locator("#storybook-root section h2").evaluate((title) => ({
    gap: title.getBoundingClientRect().top - title.parentElement!.previousElementSibling!.getBoundingClientRect().bottom,
    heading: parseFloat(getComputedStyle(title).marginBlockStart),
  }));
  expect(Math.abs(gap - heading)).toBeLessThan(1);
  // Seção que abre com parágrafo: o espaço é o ritmo do texto, sem somar a margem do parágrafo.
  const plain = await page.locator("#storybook-root section").nth(1).evaluate((section) => ({
    gap: section.firstElementChild!.getBoundingClientRect().top - section.previousElementSibling!.getBoundingClientRect().bottom,
    flow: parseFloat(getComputedStyle(section).marginBlockStart),
  }));
  expect(plain.flow).toBeGreaterThan(8);
  expect(Math.abs(plain.gap - plain.flow)).toBeLessThan(1);
  // Seção que termina com lista: o parágrafo seguinte fica no ritmo, sem a margem final da lista.
  const after = await page.locator("#storybook-root section").nth(1).evaluate((section) => ({
    gap: section.nextElementSibling!.getBoundingClientRect().top - section.lastElementChild!.getBoundingClientRect().bottom,
    flow: parseFloat(getComputedStyle(section.nextElementSibling!).marginBlockStart),
  }));
  expect(Math.abs(after.gap - after.flow)).toBeLessThan(1);
});

test("Figure: conteúdo mais largo que a coluna rola pelas setas também no desktop", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await story(page, "no-artigo");
  const figure = page.locator('#storybook-root figure[data-span="wide"]');
  await expect(figure.getByRole("region")).toHaveCount(0);
  // Um gráfico fixo de 1500 px no lugar da imagem: a área passa a rolar e entra no Tab.
  // Um gráfico novo chega no lugar da imagem, dentro de um invólucro (como um SVG numa div):
  // conta a largura que rola, e o conteúdo trocado passa a ser medido.
  await figure.locator("img").evaluate((image) => {
    const wrapper = document.createElement("div");
    const chart = document.createElement("div");
    chart.style.inlineSize = "1500px";
    chart.style.blockSize = "200px";
    wrapper.append(chart);
    image.replaceWith(wrapper);
  });
  const area = figure.getByRole("region", { name: /weekly sales/i });
  await expect(area).toHaveAttribute("tabindex", "0");
  await area.focus();
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => area.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
});

test("Figure no Prose: <hr> continua da largura da coluna do texto na grade", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await story(page, "no-artigo");
  const widths = await page.locator("#storybook-root p").first().evaluate((paragraph) => {
    const rule = document.createElement("hr");
    paragraph.after(rule);
    return { rule: rule.getBoundingClientRect().width, text: paragraph.getBoundingClientRect().width };
  });
  expect(Math.abs(widths.rule - widths.text)).toBeLessThan(1);
});

test("Figure sem legenda numa linha flex ocupa a largura e não some", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await story(page, "padrao");
  const width = await page.locator("#storybook-root figure").evaluate((figure) => {
    const row = document.createElement("div");
    row.style.display = "flex";
    figure.querySelector("figcaption")?.remove();
    figure.replaceWith(row);
    row.append(figure);
    return { figure: figure.getBoundingClientRect().width, row: row.getBoundingClientRect().width };
  });
  expect(width.figure).toBeGreaterThan(width.row - 1);
});

test("Figure: legenda só conta como nome quando mostra algo", () => {
  // Vazias: nada, espaço, booleano, lista ou fragmento vazios.
  for (const blank of [null, undefined, false, true, "", "  ", [], [" ", null], createElement(Fragment, null, " "), createElement(Fragment), new Set<string>()])
    expect(hasContent(blank)).toBe(false);
  // Com conteúdo: texto, zero e qualquer elemento (um ícone com aria-label, um componente).
  for (const filled of ["Vendas", 0, createElement("img", { alt: "Fonte IBGE", src: "x.svg" }), createElement("svg", { role: "img", "aria-label": "Fonte" }), createElement(function Credit() { return null; }), createElement("span", null, " ", "Vendas"), createElement("i", { className: "icone", "aria-label": "IBGE" }), [null, "Vendas"]])
    expect(hasContent(filled)).toBe(true);
});

test("Figure: scrollLabel passa à frente da legenda; sem ele, legenda, alt e aria-label", () => {
  const decorative = createElement("img", { alt: "", src: "logo.svg" });
  expect(regionName({ scrollLabel: "Vendas", caption: decorative, alt: "Gráfico" })).toEqual({ kind: "label", label: "Vendas" });
  expect(regionName({ scrollLabel: "  ", caption: "Vendas por região" })).toEqual({ kind: "caption" });
  expect(regionName({ caption: createElement(Fragment), alt: " Gráfico " })).toEqual({ kind: "label", label: "Gráfico" });
  expect(regionName({ caption: new Set<string>(), ariaLabel: "Vendas" })).toEqual({ kind: "label", label: "Vendas" });
  expect(regionName({})).toEqual({ kind: "none" });
  // Elemento conta como conteúdo, inclusive HTML dado a ele e um medidor.
  expect(hasContent(createElement("span", { dangerouslySetInnerHTML: { __html: "Fonte: <em>IBGE</em>" } }))).toBe(true);
  expect(hasContent(createElement("meter", { value: 0.8, "aria-label": "80% da meta" }))).toBe(true);
});

test("Prose: imagem de um componente dentro da Figure segue o próprio componente", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await story(page, "com-conteudo");
  await expect(page.locator("#storybook-root figure [data-refy-figure-children]")).toHaveCount(1);
  await story(page, "no-artigo");
  const heights = await page.locator("#storybook-root figure").first().evaluate((figure) => {
    const style = document.createElement("style");
    style.textContent = ".probe-slider { height: 100%; object-fit: cover; }";
    document.head.append(style);
    const box = document.createElement("div");
    box.setAttribute("data-refy-figure-children", "");
    box.style.blockSize = "300px";
    const image = document.createElement("img");
    image.className = "probe-slider";
    image.width = 400; image.height = 100;
    image.src = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="100"/>');
    box.append(image);
    figure.prepend(box);
    return { image: image.getBoundingClientRect().height, box: box.getBoundingClientRect().height };
  });
  expect(Math.abs(heights.image - heights.box)).toBeLessThan(1);
});

test("Prose: imagem simples passada como children cabe na coluna e mantém a proporção", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await story(page, "no-artigo");
  const sizes = await page.locator("#storybook-root figure").first().evaluate(async (figure) => {
    const svg = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="980" height="400"/>');
    const make = () => { const image = document.createElement("img"); image.width = 980; image.height = 400; image.src = svg; return image; };
    const bare = document.createElement("div");
    bare.setAttribute("data-refy-figure-children", "");
    const plain = make();
    bare.append(plain);
    const wrapped = document.createElement("div");
    wrapped.setAttribute("data-refy-figure-children", "");
    const picture = document.createElement("picture");
    const inner = make();
    picture.append(inner);
    wrapped.append(picture);
    figure.prepend(bare, wrapped);
    await Promise.all([plain.decode(), inner.decode()]);
    const box = (image: HTMLImageElement) => image.getBoundingClientRect();
    return { column: figure.getBoundingClientRect().width, plain: { w: box(plain).width, h: box(plain).height }, inner: { w: box(inner).width, h: box(inner).height } };
  });
  for (const image of [sizes.plain, sizes.inner]) {
    expect(image.w).toBeLessThanOrEqual(sizes.column + 0.5);
    expect(Math.abs(image.h - image.w * 400 / 980)).toBeLessThan(1.5);
  }
});

test("Prose escondido continua escondido com figura larga", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await story(page, "no-artigo");
  const display = await page.locator("#storybook-root [data-refy-figure][data-span='wide']").evaluate((figure) => {
    const prose = figure.parentElement!;
    prose.hidden = true;
    return getComputedStyle(prose).display;
  });
  expect(display).toBe("none");
});

test("Figure bleed: vai até as beiradas do contêiner de largura ou, sem ele, da tela", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await story(page, "de-borda-a-borda");
  const figure = '#storybook-root figure[data-span="bleed"]';
  await expect(page.locator(`${figure} img`)).toBeVisible();
  // Com contêiner (a história usa container-type: inline-size), as beiradas são as dele.
  const container = await page.locator(figure).evaluate((element) => {
    let node = element.parentElement;
    while (node && getComputedStyle(node).containerType !== "inline-size") node = node.parentElement;
    const rect = node!.getBoundingClientRect();
    return { left: rect.left, width: rect.width };
  });
  const inside = await box(page, figure);
  const paragraph = await box(page, "#storybook-root p");
  expect(Math.abs(inside.left - container.left)).toBeLessThan(1);
  expect(Math.abs(inside.width - container.width)).toBeLessThan(1);
  expect(paragraph.width).toBeLessThan(inside.width - 200);
  // Sem contêiner, as beiradas são as da tela.
  await page.locator(figure).evaluate((element) => {
    for (let node = element.parentElement; node; node = node.parentElement) node.style.containerType = "normal";
  });
  const screen = await box(page, figure);
  expect(screen.left).toBeCloseTo(0, 0);
  expect(screen.width).toBeCloseTo(await page.evaluate(() => document.documentElement.clientWidth), 0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
});

test("Figure no Prose: os ganchos --figure-* valem mais que o estilo de figura do Prose", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await story(page, "no-artigo");
  await expect(page.locator('#storybook-root figure[data-span="text"] img')).toBeVisible();
  // Os ganchos zeram em [data-refy-root]; quem tematiza define abaixo dele, aqui na coluna do artigo.
  await page.evaluate(() => {
    const root = document.querySelector<HTMLElement>("[data-refy-prose-column]")!.style;
    root.setProperty("--figure-radius", "3px");
    root.setProperty("--figure-caption-color", "rgb(200, 0, 0)");
    root.setProperty("--figure-caption-size", "11px");
  });
  const styles = await page.locator('#storybook-root figure[data-span="text"]').evaluate((element) => ({
    radius: getComputedStyle(element.querySelector("img")!).borderTopLeftRadius,
    color: getComputedStyle(element.querySelector("figcaption")!).color,
    size: getComputedStyle(element.querySelector("figcaption")!).fontSize,
  }));
  expect(styles).toEqual({ radius: "3px", color: "rgb(200, 0, 0)", size: "11px" });
});

// FIG-03
test("Figure no celular: narrow scroll vai de borda a borda, um quadro quase inteiro e o próximo aparecendo", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await story(page, "no-artigo");
  const area = page.getByRole("region", { name: /weekly sales/i });
  const metrics = await area.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    const image = element.querySelector("img")!.getBoundingClientRect();
    const column = element.closest("figure")!.getBoundingClientRect();
    // A imagem da história tem dois gráficos, um em cada metade.
    const half = image.width / 2;
    const visible = (start: number, end: number) => Math.max(0, Math.min(end, window.innerWidth) - Math.max(start, 0)) / (end - start);
    return {
      left: rect.left, right: rect.right, image: image.width, column: column.width,
      overflow: element.scrollWidth - element.clientWidth,
      first: visible(image.left, image.left + half), second: visible(image.left + half, image.right),
    };
  });
  expect(metrics.left).toBeCloseTo(0, 0);
  expect(metrics.right).toBeCloseTo(390, 0);
  expect(metrics.image / metrics.column).toBeCloseTo(1.82, 1);
  expect(metrics.overflow).toBeGreaterThan(100);
  expect(metrics.first).toBeGreaterThan(0.85);
  expect(metrics.second).toBeGreaterThan(0.03);
  expect(metrics.second).toBeLessThan(0.3);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
});

test("Figure numa coluna estreita do desktop: rola dentro da coluna, sem sair dela", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await story(page, "coluna-estreita");
  const area = page.getByRole("region", { name: /weekly sales/i });
  await expect(area).toHaveAttribute("tabindex", "0");
  const metrics = await area.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    const column = element.closest("figure")!.getBoundingClientRect();
    return { left: rect.left - column.left, right: column.right - rect.right, overflow: element.scrollWidth - element.clientWidth };
  });
  expect(Math.abs(metrics.left)).toBeLessThan(1);
  expect(Math.abs(metrics.right)).toBeLessThan(1);
  expect(metrics.overflow).toBeGreaterThan(100);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
});

test("Figure no celular: narrow fit encolhe a imagem na coluna e nada rola", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await story(page, "padrao");
  const figure = page.locator("#storybook-root figure");
  await expect(figure.getByRole("region")).toHaveCount(0);
  const { image, column } = await figure.evaluate((element) => ({
    image: element.querySelector("img")!.getBoundingClientRect().width,
    column: element.getBoundingClientRect().width,
  }));
  expect(image).toBeLessThanOrEqual(column + 0.5);
  expect(await figure.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
});

test("Figure no celular: imagem que cabe na tela não deixa o recuo criar rolagem nem parada no Tab", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await story(page, "no-artigo");
  const figure = page.locator('#storybook-root figure[data-span="wide"]');
  await expect(figure.getByRole("region")).toHaveCount(1);
  // Coluna de 205 px: a imagem (182%) mede 373 px e cabe nos 390 px da tela.
  await figure.evaluate((element) => { element.style.inlineSize = "205px"; element.style.marginInline = "auto"; });
  await expect(figure.getByRole("region")).toHaveCount(0);
  const overflow = await figure.locator("img").evaluate((image) => {
    const area = image.closest("[class*='scroll']") as HTMLElement;
    return area.scrollWidth - area.clientWidth;
  });
  expect(overflow).toBeLessThanOrEqual(1);
});

// FIG-04
for (const mode of ["light", "dark"]) {
  // interação: Figure
  test(`Figure: a área de rolagem recebe o Tab, tem nome da legenda, rola pelas setas e axe (${mode})`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await story(page, "no-artigo", mode);
    const area = page.getByRole("region", { name: /weekly sales/i });
    await expect(area).toHaveAttribute("tabindex", "0");
    for (let step = 0; step < 10 && !(await area.evaluate((element) => element === document.activeElement)); step++) await page.keyboard.press("Tab");
    await expect(area).toBeFocused();
    expect(await area.evaluate((element) => getComputedStyle(element).outlineStyle)).not.toBe("none");
    // O anel é o do tema (--control-focus-outline), o mesmo dos outros controles.
    const ring = await area.evaluate((element) => {
      const probe = document.createElement("div");
      probe.style.outline = "var(--control-focus-outline, 2px solid var(--primary-ink))";
      element.parentElement!.append(probe);
      const expected = getComputedStyle(probe).outlineColor;
      probe.remove();
      return { actual: getComputedStyle(element).outlineColor, expected };
    });
    expect(ring.actual).toBe(ring.expected);
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => area.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
    await noAxeViolations(page);
  });
}

test("Figure: sem legenda, a área de rolagem leva o nome de scrollLabel", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await story(page, "sem-legenda");
  await expect(page.getByRole("region", { name: "Sales by region, two charts" })).toBeVisible();
  await noAxeViolations(page);
});
