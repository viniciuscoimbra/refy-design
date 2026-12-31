import { test, expect } from "@playwright/test";
import { serveBuiltSite } from "./support/builtSite";

// Crítica da Auditoria de conformidade e de Feito com refy (31/12/2026): o Prose quebra palavra em
// qualquer letra e, nas tabelas da auditoria, "53,8%" ocupava quatro linhas em 320 px; o cartão
// "Next" de Built with refy passava 11 px da tela; e o "Ir para conteúdo" caía na barra lateral, a
// 39 Tabs do artigo. Agora nenhuma palavra de tabela parte, a página não rola de lado e o pulo
// leva ao artigo.
let site: Awaited<ReturnType<typeof serveBuiltSite>>;
test.beforeAll(async () => { site = await serveBuiltSite(); });
test.afterAll(async () => { await site?.close(); });

const pages = [
  "/docs/auditoria-de-conformidade", "/en/docs/conformance-audit", "/es/docs/auditoria-de-conformidad",
  "/docs/feito-com-refy", "/en/docs/built-with-refy", "/es/docs/hecho-con-refy",
];

for (const path of pages)
for (const width of [320, 1440]) {
  test(`${path} a ${width} px: sem rolagem lateral e sem palavra partida nas tabelas`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(new URL(path, site.url).href);
    await expect(page.locator("#site-content article h1")).toBeVisible({ timeout: 20_000 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
    const broken = await page.evaluate(() => {
      const out: string[] = [];
      for (const cell of document.querySelectorAll("article table th, article table td")) {
        const walker = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          const text = node.textContent ?? "";
          for (const match of text.matchAll(/\S+/g)) {
            const range = document.createRange();
            range.setStart(node, match.index!);
            range.setEnd(node, match.index! + match[0].length);
            const tops = new Set([...range.getClientRects()].filter((r) => r.width > 0).map((r) => Math.round(r.top)));
            if (tops.size > 1) out.push(match[0]);
          }
        }
      }
      return out;
    });
    expect(broken).toEqual([]);
  });
}

test("Ir para conteúdo leva ao artigo da página das Docs, não à barra lateral", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(new URL("/docs/auditoria-de-conformidade", site.url).href);
  await expect(page.locator("#site-content article h1")).toBeVisible({ timeout: 20_000 });
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Ir para conteúdo" })).toBeFocused();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  expect(await page.evaluate(() => Boolean(document.activeElement?.closest("#site-content article")))).toBe(true);
});
