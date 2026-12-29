import { test, expect } from "@playwright/test";
import { serveBuiltSite } from "./support/builtSite";

// Carregamento do site com Skeleton no formato do conteúdo (pedido de 21/12/2026: o site mostrava
// "Carregando…" em texto ou tela vazia). O JS da página nova é segurado para o carregamento aparecer.
let site: Awaited<ReturnType<typeof serveBuiltSite>>;
test.beforeAll(async () => { site = await serveBuiltSite(); });
test.afterAll(async () => { await site?.close(); });

for (const path of ["/componentes", "/templates", "/playground", "/docs/cor"]) {
  test(`${path}: enquanto baixa, mostra Skeleton e avisa o leitor de tela`, async ({ page }) => {
    await page.goto(new URL("/docs/como-funciona", site.url).href);
    await expect(page.locator("#site-content h1")).toBeVisible();
    let release!: () => void;
    const held = new Promise<void>((resolve) => { release = resolve; });
    await page.route("**/assets/*.js", async (route) => { await held; await route.continue(); });
    await page.evaluate((url) => { history.pushState({}, "", url); dispatchEvent(new PopStateEvent("popstate")); }, path);
    const busy = page.locator('[role="status"][aria-busy="true"]').first();
    await expect(busy).toBeVisible();
    await expect(busy.locator('[class*="_skel_"]').first()).toBeVisible();
    // A frase "Carregando…" fica só para leitor de tela, nunca como texto na tela.
    const shown = await page.getByText(/^(Carregando|Loading|Cargando)/).evaluateAll((nodes) => nodes.filter((node) => !/srOnly/.test(node.className)).length);
    expect(shown).toBe(0);
    release();
    await expect(page.locator('[aria-busy="true"]')).toHaveCount(0, { timeout: 15000 });
  });
}
