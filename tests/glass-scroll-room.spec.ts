import { test, expect, type Page } from "@playwright/test";

// Defeito que escapou (02/01/2027): no tema Vidro, a tela de desenho do vidro passa da borda de
// cada peça (sombra, brilho) e entrava na conta de rolagem da caixa em volta. Uma trilha de chips
// rolava de lado além do último chip, e a gaveta de navegação do site rolava 13 px de lado.
// O motor recusa renderizador de software; aqui ele é mascarado para o vidro desenhar no CI.
async function glassOn(page: Page) {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, options?: Record<string, unknown>) {
      return (getContext as (t: string, o?: unknown) => RenderingContext | null).call(this, type, options ? { ...options, failIfMajorPerformanceCaveat: false } : options);
    } as typeof getContext;
    const getParameter = WebGL2RenderingContext.prototype.getParameter;
    WebGL2RenderingContext.prototype.getParameter = function (this: WebGL2RenderingContext, name: number) {
      const value = getParameter.call(this, name);
      return typeof value === "string" ? value.replace(/swiftshader|software|llvmpipe/gi, "gpu") : value;
    };
  });
}

// No celular o chip deixa de recortar (área de toque de 44 px) e a tela do vidro aparece inteira.
test.use({ isMobile: true, hasTouch: true });

test("vidro não faz a trilha de chips rolar além do último chip", async ({ page }) => {
  await glassOn(page);
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto("/iframe.html?id=components-organisms-filterbar--so-pilulas&viewMode=story&globals=theme:vidro;mode:light");
  const scroller = page.locator("#storybook-root [class*='scroller']").first();
  await expect(scroller.locator("[data-glass-ready]").first()).toBeAttached({ timeout: 15_000 });
  // O vidro desenhado estende a tela além do chip; a trilha tem de acabar no fim do que ela contém.
  await page.waitForTimeout(500);
  const { scrollWidth, content } = await scroller.evaluate((el) => {
    const box = el.getBoundingClientRect();
    const right = Math.max(...[...el.children].map((c) => c.getBoundingClientRect().right - box.left + el.scrollLeft + (parseFloat(getComputedStyle(c).marginRight) || 0)));
    return { scrollWidth: el.scrollWidth, content: Math.max(el.clientWidth, Math.ceil(right + (parseFloat(getComputedStyle(el).paddingRight) || 0))) };
  });
  expect(scrollWidth).toBeLessThanOrEqual(content + 1);
});

// Crítica da 1.60.0: com uma faixa flex da largura da caixa entre a caixa e os chips, os chips passam
// da faixa, e medir só os filhos da caixa cortava o vidro de todo chip fora da primeira tela para 2 px.
test("vidro de chip que passa de uma faixa interna continua inteiro", async ({ page }) => {
  await glassOn(page);
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto("/iframe.html?id=components-organisms-filterbar--so-pilulas&viewMode=story&globals=theme:vidro;mode:light");
  const scroller = page.locator("#storybook-root [class*='scroller']").first();
  await expect(scroller.locator("[data-glass-ready]").first()).toBeAttached({ timeout: 15_000 });
  await scroller.evaluate((el) => {
    const strip = document.createElement("div");
    strip.style.cssText = "display:flex;gap:8px;width:100%";
    for (const child of [...el.children]) strip.appendChild(child);
    el.style.maxWidth = "200px";
    el.appendChild(strip);
  });
  await page.waitForTimeout(1500);
  await scroller.evaluate((el) => { el.scrollLeft = el.scrollWidth; });
  await page.waitForTimeout(1500);
  const last = scroller.locator("[data-glass-host]").last();
  const [chip, canvas] = await last.evaluate((el) => [el.getBoundingClientRect().width, el.querySelector(":scope > canvas")!.getBoundingClientRect().width]);
  expect(canvas).toBeGreaterThanOrEqual(chip);
});
