// Editor de tema: "Começar de uma cor" usa o mesmo gerador do refy_theme_generate e
// aplica claro e escuro de uma vez, com as séries de gráfico já medidas.
import { test, expect } from "@playwright/test";
import { axeSource } from "./support/axe";
test.use({ screenshot: "off", trace: "off" });

// interação: ColorField
test("tema a partir de uma cor: a cor vira a primária do claro e do escuro", async ({ page }) => {
  await page.goto("/iframe.html?id=fundamentos-playground--tema&viewMode=story&globals=theme:refy;mode:light");
  await page.getByRole("button", { name: "Personalizar tema", exact: true }).click();
  const dialog = page.getByRole("dialog");
  const seed = dialog.getByLabel("Começar de uma cor in hexadecimal", { exact: true });
  await seed.fill("#c2410c");
  await seed.press("Enter");
  await dialog.getByRole("button", { name: "Gerar tema", exact: true }).click();
  // O gerador devolve #c2410c no claro (já passa 4,5:1 com branco) e #fe8a65 no escuro.
  const primary = () => page.evaluate(() => getComputedStyle(document.querySelector("[class*=_workbench_] > [data-refy-scope]")!).getPropertyValue("--primary").trim().toLowerCase());
  await expect.poll(primary).toBe("#c2410c");
  const chart = await page.evaluate(() => getComputedStyle(document.querySelector("[class*=_workbench_] > [data-refy-scope]")!).getPropertyValue("--chart-secondary").trim().toLowerCase());
  expect(chart).toBe("#009b93");
  await dialog.getByLabel("Editar cores do modo", { exact: true }).selectOption("dark");
  await expect.poll(primary).toBe("#fe8a65");

  await page.addScriptTag({ content: axeSource });
  const violations = await page.evaluate(async () => {
    const run = (window as unknown as { axe: { run: (el: Element, opts: object) => Promise<{ violations: { id: string; nodes: unknown[] }[] }> } }).axe.run;
    const result = await run(document.querySelector("[role=dialog]")!, { resultTypes: ["violations"] });
    return result.violations.map((v) => `${v.id} (${v.nodes.length})`);
  });
  expect(violations).toEqual([]);
});
