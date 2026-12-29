import { test, expect } from "@playwright/test";
import { serveBuiltSite } from "./support/builtSite";

// Crítica de 28/12, rodada 3, achado N15: a 320 e 390 px o seletor de temas da home rola de lado, e
// escolher pelas setas deixava a opção focada fora da vista, sem anel de foco (WCAG 2.4.7). Trocar o
// tema muda a fonte e a largura dos botões depois do foco, então só o focus() não bastava.
// Lê o site montado (npm run build:site).

let site: Awaited<ReturnType<typeof serveBuiltSite>>;
test.beforeAll(async () => { site = await serveBuiltSite(); });
test.afterAll(async () => { await site?.close(); });

for (const width of [320, 390]) {
  test(`opção escolhida pelas setas fica à vista a ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(site.url);
    const group = page.locator("[role=radiogroup]").filter({ hasText: "Terracotta" }).first();
    await expect(group.locator("button[disabled]")).toHaveCount(0, { timeout: 20_000 });
    const overflow = await group.evaluate((g) => g.scrollWidth > g.clientWidth);
    expect(overflow, "o grupo precisa rolar de lado nesta largura para o teste valer").toBe(true);
    await group.locator('[aria-checked="true"]').focus();
    const count = await group.locator("button").count();
    for (let i = 1; i < count; i++) await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(600);
    const box = await page.evaluate(() => {
      const r = document.activeElement!.getBoundingClientRect();
      return { left: r.left, right: r.right };
    });
    expect(box.left).toBeGreaterThanOrEqual(0);
    expect(box.right).toBeLessThanOrEqual(width);
  });
}
