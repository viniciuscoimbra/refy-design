import { expect, test } from "@playwright/test";
import type { Locator, Page } from "@playwright/test";
import { serveBuiltSite } from "./support/builtSite";

// O tema escolhido e o editor de tema no site de verdade (site/app.tsx), não na story: a escolha
// sobreviver ao recarregar é coisa da página do site, que o Storybook não monta.
// Issues viniciuscoimbra/refy-design#8 e #10.
// O site construído (npm run build:site), como vai para o ar. Antes era o servidor de desenvolvimento
// do Vite: no CI do Linux, a primeira visita ao Playground esperava o Vite transformar o estúdio e as
// stories, e o passo do botão "Continuar" estourava os 30 s do teste (CI público da 1.18.0).
let site: Awaited<ReturnType<typeof serveBuiltSite>>;

test.describe.configure({ mode: "serial" });
test.use({ viewport: { width: 1440, height: 900 } });

test.beforeAll(async () => { site = await serveBuiltSite(); });
test.afterAll(async () => { await site?.close(); });
const open = (page: Page, path: string) => page.goto(new URL(path, site.url).href);

// O botão primário pinta a cor principal do tema que o envolve: a do site no cabeçalho e a da prévia no iframe.
const primary = (selector: Locator) =>
  selector.evaluate((element) => getComputedStyle(element).getPropertyValue("--primary").trim());

async function chooseTerracotaAtHome(page: Page) {
  await open(page, "/");
  const themes = page.getByRole("radiogroup", { name: "Tema do site" });
  // O seletor só habilita depois que as fontes dos temas chegam.
  await expect(themes.getByRole("radio", { name: "Terracotta" })).toBeEnabled({ timeout: 30000 });
  await themes.getByRole("radio", { name: "Terracotta" }).click();
  await expect(themes.getByRole("radio", { name: "Terracotta" })).toBeChecked();
}

test("#10: o Playground abre com o tema escolhido na home e o mantém ao recarregar", async ({ page }) => {
  await chooseTerracotaAtHome(page);
  const cta = page.getByRole("banner").getByRole("link", { name: "Playground", exact: true });
  const chosen = await primary(cta);
  await cta.click();
  const preview = page.frameLocator('[data-testid="playground-studio"] iframe').first().getByRole("button", { name: "Continuar" });
  await expect(preview).toBeVisible({ timeout: 30000 });
  await expect.poll(() => primary(preview)).toBe(chosen);

  await page.reload();
  await expect.poll(() => primary(page.getByRole("banner").getByRole("link", { name: "Playground", exact: true })), { timeout: 30000 }).toBe(chosen);
  await expect(preview).toBeVisible({ timeout: 30000 });
  await expect.poll(() => primary(preview)).toBe(chosen);
});

test("#10: o seletor Tema da prévia mostra o tema escolhido na home", async ({ page }) => {
  await chooseTerracotaAtHome(page);
  // Desde a galeria (/temas), o editor com a prévia fica em /temas/criar-tema, atrás do botão Criar tema.
  await page.getByRole("navigation").getByRole("link", { name: "Temas", exact: true }).first().click();
  await page.getByRole("button", { name: "Criar tema", exact: true }).click();
  const select = page.getByLabel("Tema da prévia");
  await expect(select).toHaveValue("terracota", { timeout: 30000 });
  await page.reload();
  await expect(page.getByLabel("Tema da prévia")).toHaveValue("terracota", { timeout: 30000 });
});

test("#10: trocar a prévia em Temas não muda o tema do site, e o reload volta ao tema do site", async ({ page }) => {
  await chooseTerracotaAtHome(page);
  const cta = page.getByRole("banner").getByRole("link", { name: "Playground", exact: true });
  const site = await primary(cta);
  // Desde a galeria (/temas), o editor com a prévia fica em /temas/criar-tema, atrás do botão Criar tema.
  await page.getByRole("navigation").getByRole("link", { name: "Temas", exact: true }).first().click();
  await page.getByRole("button", { name: "Criar tema", exact: true }).click();
  const select = page.getByLabel("Tema da prévia");
  await expect(select).toHaveValue("terracota", { timeout: 30000 });
  const frame = page.frameLocator('[data-testid="playground-frame"]').getByTestId("playground");
  await expect.poll(() => primary(frame), { timeout: 30000 }).toBe(site);
  await select.selectOption("cobalto");
  await expect(select).toHaveValue("cobalto");
  // A prévia aplicou Cobalto; só então vale conferir que o site ficou onde estava.
  await expect.poll(() => primary(frame), { timeout: 30000 }).not.toBe(site);
  await expect.poll(() => page.evaluate(() => localStorage.getItem("refy:skin"))).toBe("terracota");
  await expect.poll(() => primary(cta)).toBe(site);
  await page.reload();
  await expect(page.getByLabel("Tema da prévia")).toHaveValue("terracota", { timeout: 30000 });
  await expect.poll(() => primary(page.getByRole("banner").getByRole("link", { name: "Playground", exact: true })), { timeout: 30000 }).toBe(site);
  await expect.poll(() => primary(frame), { timeout: 30000 }).toBe(site);
});

test("#8: ação principal amarela com texto branco avisa o contraste ao lado do campo e sugere texto preto", async ({ page }) => {
  await open(page, "/temas/criar-tema");
  await page.getByRole("button", { name: "Personalizar tema" }).click();
  const editor = page.getByRole("dialog", { name: "Personalizar tema" });
  await editor.getByLabel("Editar cores do modo").selectOption("dark");
  const action = editor.getByLabel("Ação principal em hexadecimal");
  await action.fill("#ffeb3b");
  await action.press("Enter");
  await expect(editor.getByLabel("Texto da ação em hexadecimal")).toHaveValue("#ffffff");
  const warning = editor.getByRole("note").filter({ hasText: "Pouco contraste para texto" });
  await expect(warning).toBeVisible();
  await expect(warning).toContainText("1,22:1");
  await warning.getByRole("button", { name: "Usar texto preto" }).click();
  await expect(editor.getByLabel("Texto da ação em hexadecimal")).toHaveValue("#000000");
  await expect(warning).toHaveCount(0);
});
