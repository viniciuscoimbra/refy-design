import { test, expect } from "@playwright/test";
import { serveBuiltSite } from "./support/builtSite";

// Padrões > Dados e gráficos: a tabela viva faz o que a página ensina. Número à direita com
// algarismos de mesma largura dentro do texto da Docs (o Prose alinhava toda célula ao início e
// vencia o align="num" da Table, 21/12), e o cabeçalho ordena com aria-sort.
let site: Awaited<ReturnType<typeof serveBuiltSite>>;
test.beforeAll(async () => { site = await serveBuiltSite(); });
test.afterAll(async () => { await site?.close(); });

test("dados: número à direita na Docs, cabeçalho ordena e o gráfico diz os números", async ({ page }) => {
  await page.goto(new URL("/docs/dados", site.url).href, { waitUntil: "networkidle" });
  const table = page.locator("#exemplo table");
  const orders = table.locator("thead th").filter({ hasText: "Pedidos" });
  const firstOrders = table.locator("tbody tr").first().locator("td").nth(1);
  await expect(firstOrders).toHaveCSS("text-align", "end");
  await expect(firstOrders).toHaveCSS("font-variant-numeric", "tabular-nums");
  await expect(orders).toHaveCSS("text-align", "end");
  await orders.getByRole("button").click();
  await expect(orders).toHaveAttribute("aria-sort", "ascending");
  await expect(table.locator("tbody tr").first()).toContainText("Belém");
  await orders.getByRole("button").click();
  await expect(orders).toHaveAttribute("aria-sort", "descending");
  await expect(table.locator("tbody tr").first()).toContainText("Curitiba");
  await expect(page.locator("#exemplo [role=img]")).toHaveAccessibleName(/Curitiba 1287, Porto Alegre 803/);
  // As oito séries do tema aparecem com o nome do token.
  await expect(page.locator("#cor li").filter({ hasText: /^--chart-/ })).toHaveCount(8);
});

// Fundamentos > Direção de escrita: o exemplo RTL da página espelha de verdade, com o
// prefixo do campo lido na ordem certa (unicode-bidi: plaintext no Input).
test("direção: no exemplo RTL a primeira aba fica à direita e o prefixo troca de lado", async ({ page }) => {
  await page.goto(new URL("/docs/direcao", site.url).href, { waitUntil: "networkidle" });
  const rtl = page.locator("#exemplo figure").filter({ hasText: "RTL" });
  const tabs = rtl.getByRole("tab");
  const first = (await tabs.nth(0).boundingBox())!;
  const second = (await tabs.nth(1).boundingBox())!;
  expect(second.x).toBeLessThan(first.x);
  const input = (await rtl.getByRole("textbox").boundingBox())!;
  const prefix = (await rtl.getByText("example.com/", { exact: true }).boundingBox())!;
  expect(prefix.x).toBeGreaterThan(input.x);
  await expect(rtl.getByRole("switch")).toBeChecked();
  await page.goto(new URL("/en/docs/direcao", site.url).href, { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Writing direction");
});
