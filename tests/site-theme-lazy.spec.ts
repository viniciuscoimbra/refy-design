import { test, expect } from "@playwright/test";
import { serveBuiltSite } from "./support/builtSite";

// Só os temas da home vêm na primeira carga (orçamento de site-home-budget); os outros chegam com a
// galeria e o editor. Um tema desses guardado pela pessoa não pode voltar ao Refy ao recarregar.
let site: Awaited<ReturnType<typeof serveBuiltSite>>;
test.beforeAll(async () => { site = await serveBuiltSite(); });
test.afterAll(async () => { await site?.close(); });

test("tema guardado de fora da primeira carga continua aplicado depois de recarregar", async ({ page }) => {
  await page.goto(site.url);
  await page.evaluate(() => localStorage.setItem("refy:skin", "reserve"));
  await page.reload();
  await expect(page.locator("#site-content h1")).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("refy:skin"))).toBe("reserve");
  // O tema chega num pedaço próprio: espera a cor dele aparecer, sem esperar a rede inteira parar.
  await expect.poll(() => page.locator("[data-refy-scope]").first().evaluate((element) => getComputedStyle(element).getPropertyValue("--primary").trim().toLowerCase())).toBe("#494fdf");
  await page.goto(new URL("/temas/reserve", site.url).href);
  await expect(page.locator("#site-content h1")).toContainText("Reserve");
  await expect(page).toHaveTitle(/^Reserve · /);
});
