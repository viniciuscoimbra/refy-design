import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { serveBuiltSite } from "./support/builtSite";
import { collectVisibleText, englishLines } from "../scripts/ficha-locale.mjs";

// Até a 1.43.0 o texto de dentro dos exemplos (story) saía em inglês em fichas pt e es quando faltava entrada no
// demo.*.json, e nenhum teste lia a tela. As fichas daqui tinham frase em inglês no ar; a varredura de todas fica
// em `node scripts/ficha-locale.mjs --render <url>`, que leva uns dois minutos.
const fichas = ["hero", "plan-card", "danger-zone", "app-shell", "checkbox"];

// Os exemplos montam depois do título e o dicionário do exemplo chega com eles: lê quando o texto para de mudar.
async function settledText(page: Page): Promise<string[]> {
  let last: string[] = [];
  for (let round = 0; round < 20; round++) {
    const now = await page.evaluate(collectVisibleText);
    if (round > 0 && now.join("\n") === last.join("\n")) return now;
    last = now;
    await page.waitForTimeout(500);
  }
  return last;
}

let site: Awaited<ReturnType<typeof serveBuiltSite>>;
test.beforeAll(async () => { site = await serveBuiltSite(); });
test.afterAll(async () => { await site?.close(); });

for (const prefix of ["/componentes", "/es/componentes"]) {
  test(`ficha sem frase em inglês na tela (${prefix})`, async ({ page }) => {
    const found: string[] = [];
    for (const ficha of fichas) {
      await page.goto(new URL(`${prefix}/${ficha}`, site.url).href);
      await expect(page.locator("main article h1").first()).toBeVisible();
      for (const line of englishLines(await settledText(page))) found.push(`${ficha}: ${line}`);
    }
    expect(found).toEqual([]);
  });
}
