import { test, expect } from "@playwright/test";
import { serveBuiltSite } from "./support/builtSite";

// O dashboard-01 escolhia as colunas pela largura da janela. A 768 px, ao lado do menu, o cartão tinha
// uns 400 px e as cinco colunas escondiam a ação atrás da borda dele (54 de 75 px do "Concluir"). As
// colunas seguem a largura da tabela: cada "Mark done" fica inteiro dentro do cartão, em toda largura.
let site: Awaited<ReturnType<typeof serveBuiltSite>>;
test.beforeAll(async () => { site = await serveBuiltSite(); });
test.afterAll(async () => { await site?.close(); });

for (const lang of ["pt", "en"])
for (const width of [270, 320, 361, 375, 768, 1024, 1440]) {
  test(`dashboard-01 em ${lang} a ${width} px: a ação de cada projeto fica inteira dentro do cartão`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(new URL(`/block-preview.html?refy-block=dashboard-01&lang=${lang}`, site.url).href);
    const buttons = page.getByRole("button", { name: /^(Mark done|Concluir): / });
    await expect(buttons.first()).toBeVisible({ timeout: 20_000 });
    await expect.poll(() => buttons.evaluateAll((items) =>
      items.flatMap((button) => {
        const card = button.closest("[class*=projects]") ?? button.closest("section");
        const b = button.getBoundingClientRect();
        const c = card!.getBoundingClientRect();
        return b.left < c.left - 1 || b.right > c.right + 1 ? [`${button.getAttribute("aria-label")} ${Math.round(b.left)}..${Math.round(b.right)} fora de ${Math.round(c.left)}..${Math.round(c.right)}`] : [];
      }),
    )).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  });
}
