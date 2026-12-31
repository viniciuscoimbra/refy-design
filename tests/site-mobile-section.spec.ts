import { test, expect } from "@playwright/test";
import { serveBuiltSite, siteMounted } from "./support/builtSite";

// Rodada 1 da hierarquia (12/2026): a 390 px a gaveta acendia a seção certa, mas a lista abaixo era
// sempre a de Componentes. As telas da indústria e as páginas das Docs não apareciam em lugar nenhum
// no celular. Agora a segunda parte da gaveta é a lista lateral da seção, com o item atual aceso.
// E na lateral de /componentes/colecoes o título Coleções é link e fica aceso nessa página.
// Lê o site montado (npm run build:site), como sai para o ar.

let site: Awaited<ReturnType<typeof serveBuiltSite>>;
test.beforeAll(async () => { site = await serveBuiltSite(); });
test.afterAll(async () => { await site?.close(); });

// Rodada 3: Componentes ganha Explorar, Por finalidade e Coleções, e a família só acende na ficha dela
// (antes "Accordion, página atual" em /componentes); Para IAs mostra só a seção, com "Docs" no fim; o
// item de /docs se chama Visão geral; a indústria é item com a contagem; e a gaveta abre rolada até o
// item aceso, que fica na tela (toBeInViewport).
const cases: Array<{ path: string; current: string; also?: string; absent?: string; family?: boolean; open: string }> = [
  { path: "/templates/viagem/escolha-de-assentos", current: "Escolha de assentos", also: "Busca de voos", open: "Abrir navegação" },
  { path: "/templates/viagem", current: "Viagem", also: "Escolha de assentos", open: "Abrir navegação" },
  { path: "/templates/midia-e-streaming", current: "Mídia e streaming", also: "Player de vídeo", open: "Abrir navegação" },
  { path: "/en/templates/travel/seat-selection", current: "Seat selection", also: "Flight search", open: "Open navigation" },
  { path: "/docs", current: "Visão geral", also: "Cor", open: "Abrir navegação" },
  { path: "/docs/cor", current: "Cor", also: "Espaço", open: "Abrir navegação" },
  { path: "/para-ias/mcp", current: "MCP", also: "Docs", absent: "Cor", open: "Abrir navegação" },
  { path: "/es/para-ias/mcp", current: "MCP", also: "Plugin", absent: "Color", open: "Abrir navegación" },
  { path: "/temas/cobalt", current: "Cobalt", also: "Criar tema", open: "Abrir navegação" },
  { path: "/componentes", current: "Todos os componentes", also: "Coleções", family: true, open: "Abrir navegação" },
  { path: "/componentes/colecoes", current: "Coleções", also: "Componentes essenciais", family: true, open: "Abrir navegação" },
  { path: "/componentes/colecoes/componentes-essenciais", current: "Componentes essenciais", also: "Formulários", family: true, open: "Abrir navegação" },
  { path: "/en/components/collections/core-components", current: "Core components", also: "Collections", family: true, open: "Open navigation" },
];

for (const { path, current, also, absent, family, open } of cases) {
  test(`a 390 px, a gaveta em ${path} mostra a lista da seção com "${current}" aceso`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(new URL(path, site.url).href);
    await siteMounted(page);
    await page.getByRole("button", { name: open, exact: true }).click();
    const drawer = page.getByRole("dialog");
    await expect(drawer).toBeVisible();
    // O primeiro menu é a navegação principal, que acende a seção; o item da página vem depois.
    const active = drawer.locator('[aria-current="page"]', { hasText: current }).last();
    await expect(active).toBeVisible({ timeout: 10000 });
    expect(await active.getAttribute("href")).toBe(path);
    await expect(active).toBeInViewport();
    if (family) {
      if (also) await expect(drawer.getByRole("link", { name: also, exact: true }).first()).toBeAttached();
      // Fora de /componentes/<família>, nenhuma família da lista por camada fica acesa.
      const marked = await drawer.locator('[aria-current="page"]').allTextContents();
      expect(marked.filter((text) => /^(Accordion|Button|IconButton)$/.test(text.trim()))).toEqual([]);
      expect(marked.length).toBe(2);
      // O item aceso tem o nome do H1 da página.
      await page.keyboard.press("Escape");
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(current === "Todos os componentes" ? "Componentes" : current);
      return;
    }
    if (also) await expect(drawer.getByRole("link", { name: also, exact: true }).last()).toBeVisible();
    if (absent) await expect(drawer.getByRole("link", { name: absent, exact: true })).toHaveCount(0);
    // A lista de Componentes ficou para as páginas de componentes.
    await expect(drawer.getByRole("link", { name: "IconButton", exact: true })).toHaveCount(0);
  });
}

test("a 390 px, a ficha do Button acende Button na lista por camada, e Por finalidade filtra a lista", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(new URL("/componentes/button", site.url).href);
  await siteMounted(page);
  await page.getByRole("button", { name: "Abrir navegação", exact: true }).click();
  const drawer = page.getByRole("dialog");
  const family = drawer.locator('[aria-current="page"]', { hasText: "Button" }).last();
  await expect(family).toHaveAttribute("href", "/componentes/button");
  await expect(family).toBeInViewport();
  const purpose = drawer.getByRole("link", { name: "Formulários", exact: true }).first();
  await expect(purpose).toHaveAttribute("href", "/componentes#area=forms");
  await purpose.click();
  await expect(page).toHaveURL(/\/componentes#area=forms$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Componentes");
  await page.getByRole("button", { name: "Abrir navegação", exact: true }).click();
  await expect(page.getByRole("dialog").locator('[aria-current="page"]', { hasText: "Formulários" }).last()).toHaveAttribute("href", "/componentes#area=forms");
});

// CI público da 1.48.0 (31/12): com a máquina lenta, a seção da gaveta (pedaço sob demanda) chegava depois
// da lista por camada, que já tinha rolado até a família; a seção entrava em cima e a família saía da tela.
// Aqui o pedaço da seção só chega depois de a gaveta abrir.
test("a 390 px, a família continua na tela quando a seção da gaveta chega depois", async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => { release = resolve; });
  await page.route(/\/assets\/SiteMobileSection-[^/]*\.js$/, async (route) => { await held; await route.continue(); });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(new URL("/componentes/button", site.url).href);
  await siteMounted(page);
  await page.getByRole("button", { name: "Abrir navegação", exact: true }).click();
  const drawer = page.getByRole("dialog");
  await expect(drawer.getByRole("link", { name: "Docs", exact: true })).toBeVisible();
  release();
  await expect(drawer.getByText("Por finalidade", { exact: true })).toBeVisible();
  const family = drawer.locator('[aria-current="page"]', { hasText: "Button" }).last();
  await expect(family).toBeInViewport();
});

test("a 1440 px, em /componentes/colecoes o título Coleções da lateral é link e fica aceso", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(new URL("/componentes/colecoes", site.url).href);
  await siteMounted(page);
  const nav = page.getByRole("navigation", { name: "Filtrar catálogo" });
  const title = nav.getByRole("link", { name: "Coleções", exact: true });
  await expect(title).toHaveAttribute("aria-current", "page");
  await expect(title).toHaveAttribute("href", "/componentes/colecoes");
  await expect(nav.getByRole("link", { name: "Todos os componentes", exact: true })).not.toHaveAttribute("aria-current", "page");
  // Numa coleção, o título volta a ser só link, e a coleção é que fica acesa.
  await page.goto(new URL("/componentes/colecoes/componentes-essenciais", site.url).href);
  await siteMounted(page);
  await expect(nav.getByRole("link", { name: "Coleções", exact: true })).not.toHaveAttribute("aria-current", "page");
  await expect(nav.getByRole("link", { name: "Componentes essenciais", exact: true })).toHaveAttribute("aria-current", "page");
});
