import { test, expect } from "@playwright/test";

// Rodada 1 da hierarquia do site (12/2026): a 390 px a trilha das telas de template recolhia a
// indústria no "···" (Templates / ··· / Rastreio de entrega), o botão media 22×22 px (abaixo dos
// 24 px do WCAG 2.2, 2.5.8), o menu se chamava "Ações" e o nível escondido virava menuitem sem
// href: não abria em outra aba nem mostrava o endereço.

const story = (id: string) => `/iframe.html?id=components-molecules-breadcrumb--${id}&viewMode=story`;

test("fit=\"wrap\": em largura estreita nenhum nível vai para o menu e cada pai segue link inteiro", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto(story("estreita-quebra"));
  const trail = page.getByRole("navigation").first();
  await expect(trail).toBeVisible();
  await expect(trail.locator('[aria-haspopup="menu"]')).toHaveCount(0);
  await expect(trail.locator("li")).toHaveCount(3);
  const links = trail.locator("a[href]");
  await expect(links).toHaveCount(2);
  const box = (await trail.boundingBox())!;
  for (const link of await links.all()) {
    await expect(link).toBeVisible();
    expect(await link.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    const b = (await link.boundingBox())!;
    expect(b.x).toBeGreaterThanOrEqual(box.x - 0.5);
    expect(b.x + b.width).toBeLessThanOrEqual(box.x + box.width + 0.5);
  }
  await expect(trail.locator('[aria-current="page"]')).toBeVisible();
  // A trilha quebrou linha em vez de esconder: o atual está numa linha abaixo do primeiro nível.
  const first = (await links.first().boundingBox())!;
  const current = (await trail.locator('[aria-current="page"]').boundingBox())!;
  expect(current.y).toBeGreaterThan(first.y + 1);
});

test("fit padrão: o \"···\" tem 24 px, nome da trilha, e os níveis ocultos são links que o Enter abre", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto(story("estreita"));
  const trail = page.getByRole("navigation").first();
  const more = trail.locator('[aria-haspopup="menu"]');
  await expect(more).toHaveCount(1);
  // Fonte que chega depois remede a trilha e monta um "···" novo (generation sobe). O preparar da
  // 1.47.0 pegou o boundingBox entre a troca: o nó antigo já tinha saído e a medida veio null.
  // Espera as fontes e os dois quadros da nova medida, e mede o botão num passo só, a partir do nav.
  await page.evaluate(() => document.fonts.ready.then(() => new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())))));
  const size = await trail.evaluate((nav) => {
    const box = nav.querySelector('[aria-haspopup="menu"]')!.getBoundingClientRect();
    return { width: box.width, height: box.height };
  });
  expect(size.width).toBeGreaterThanOrEqual(24);
  expect(size.height).toBeGreaterThanOrEqual(24);
  await more.click();
  const menu = page.getByRole("menu");
  await expect(menu).toBeVisible();
  await expect(menu).toHaveAccessibleName(/^(Níveis ocultos da trilha|Hidden trail levels|Niveles ocultos de la ruta)$/);
  const items = menu.getByRole("menuitem");
  expect(await items.count()).toBeGreaterThan(0);
  for (const item of await items.all()) {
    expect(await item.evaluate((el) => el.tagName)).toBe("A");
    expect(await item.getAttribute("href")).toMatch(/^#/);
  }
  const target = await items.first().getAttribute("href");
  await page.keyboard.press("Enter");
  await expect(menu).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => location.hash)).toBe(target);
});

// Fonte que chega depois remede a trilha e remonta o "···". Quem estava com o foco nele (teclado,
// leitor de tela) caía no body; agora o foco volta para o "···" novo.
test("fit padrão: o foco no \"···\" continua nele quando uma fonte chega e a trilha é medida de novo", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto(story("estreita"));
  const trail = page.getByRole("navigation").first();
  const more = trail.locator('[aria-haspopup="menu"]');
  await expect(more).toHaveCount(1);
  await page.evaluate(() => document.fonts.ready.then(() => new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())))));
  await more.focus();
  await page.evaluate(() => new Promise<void>((done) => {
    document.fonts.dispatchEvent(new Event("loadingdone"));
    requestAnimationFrame(() => requestAnimationFrame(() => done()));
  }));
  await expect(more).toBeFocused();
});
