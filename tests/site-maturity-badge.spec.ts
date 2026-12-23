import { test, expect } from "@playwright/test";
import { serveBuiltSite } from "./support/builtSite";

// Selo de maturidade da ficha, calculado por scripts/maturity-evidence.mjs (decisão de 22/12/2026):
// Button tem teste de interação com axe e fica Estável; Chip fica Beta com o que falta escrito.
let site: Awaited<ReturnType<typeof serveBuiltSite>>;
test.beforeAll(async () => { site = await serveBuiltSite(); });
test.afterAll(async () => { await site?.close(); });

test("ficha: Button estável, Chip beta com o que falta, em pt e en", async ({ page }) => {
  await page.goto(new URL("/componentes/button", site.url).href, { waitUntil: "networkidle" });
  const header = page.locator("article header").first();
  await expect(header.getByText("Estável", { exact: true })).toBeVisible();
  await expect(header.getByText(/Falta para estável/)).toHaveCount(0);
  await page.goto(new URL("/en/components/chip", site.url).href, { waitUntil: "networkidle" });
  const chip = page.locator("article header").first();
  await expect(chip.getByText("Beta", { exact: true })).toBeVisible();
  // O que falta vem numa frase só; desde o portão de IA (1.22.0) o Chip também espera o teste de IA.
  await expect(chip.getByText(/^Missing for stable: the interaction test does not run axe/)).toBeVisible();
});
