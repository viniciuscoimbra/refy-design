import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { showPreview } from "./support/preview";
test.use({ screenshot: "off", trace: "off" });
const axe = readFileSync("node_modules/axe-core/axe.min.js", "utf8");
const playground = "/iframe.html?id=fundamentos-playground--blocks&viewMode=story&globals=theme:refy;mode:light";
const states = (name: string, mode = "light", extra = "") => `/iframe.html?id=verification-lab-results-states--${name}&viewMode=story&globals=theme:refy;mode:${mode}${extra}`;

async function axeViolations(page: Page) {
  await page.addScriptTag({ content: axe });
  return page.evaluate(async () => {
    const result = await (window as unknown as { axe: { run: (el: Element, opts: object) => Promise<{ violations: { id: string; nodes: unknown[] }[] }> } }).axe.run(document.querySelector("#storybook-root")!, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] } });
    return result.violations.map((v) => `${v.id} (${v.nodes.length})`);
  });
}

// Abre o template na vitrine, que está em português: o texto do template fica em inglês e o dos
// componentes (ReferenceRange, gráfico, datas) segue o idioma da vitrine.
async function openTemplate(page: Page) {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(playground);
  const root = page.getByTestId("playground");
  await root.getByRole("navigation", { name: "Escolher template" }).locator('[data-block-target="lab-results-01"]').click();
  const block = root.getByRole("region", { name: "Template: lab-results-01", exact: true });
  const frame = block.locator("iframe").contentFrame();
  await expect(frame.locator("[data-refy-scope]")).toBeVisible({ timeout: 15000 });
  await showPreview(block);
  return frame;
}

// interação: Item, ReferenceRange, Callout, Charts
test("lab-results-01: crítico com aviso e faixa no gráfico, fora da faixa sem aviso, ainda não liberado sem valor", async ({ page }) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const frame = await openTemplate(page);
  await expect(frame.getByText("Blood panel collected on 18 de dezembro de 2026")).toBeVisible();
  const tests = frame.getByRole("list", { name: "Tests" });
  await expect(tests.getByRole("button", { name: /Potassium/ })).toHaveAttribute("aria-pressed", "true");
  await expect(tests.getByRole("button", { name: /Potassium/ })).toContainText("Critical high");

  const detail = frame.getByRole("region", { name: "Potassium" });
  await expect(detail.getByRole("meter", { name: "Potassium" })).toHaveAttribute("aria-valuetext", "6,8 mmol/L, acima do fim da escala, Crítico alto. Normal: 3,5 a 5,1 mmol/L");
  await expect(detail.getByText("Critical result")).toBeVisible();
  // A faixa normal fica atrás da linha: o retângulo vai de 5,1 a 3,5 no eixo do gráfico.
  const band = detail.locator("svg rect[class*='band']");
  await expect(band).toHaveCount(1);
  const ticks = await detail.locator("svg text").allTextContents();
  expect(ticks).toEqual(expect.arrayContaining(["4,0", "5,0", "6,0", "7,0"]));
  const tickY = async (t: string) => (await detail.locator("svg text", { hasText: new RegExp(`^${t}$`) }).first().boundingBox())!;
  const [y4, y5] = [await tickY("4,0"), await tickY("5,0")];
  const perUnit = (y4.y + y4.height / 2) - (y5.y + y5.height / 2);
  const rect = (await band.boundingBox())!;
  expect(Math.abs(rect.y - (y5.y + y5.height / 2 - 0.1 * perUnit))).toBeLessThanOrEqual(2);
  expect(Math.abs(rect.y + rect.height - (y4.y + y4.height / 2 + 0.5 * perUnit))).toBeLessThanOrEqual(2);
  await expect(detail.getByText("Shaded area: normal range, 3,5 to 5,1 mmol/L")).toBeVisible();
  await expect(detail.getByText("Note from Dr. Helena Ramos")).toBeVisible();
  await expect(detail.getByRole("link", { name: "Learn more about this test" })).toHaveAttribute("href", "https://example.com/tests/potassium");

  await tests.getByRole("button", { name: /LDL cholesterol/ }).click();
  const ldl = frame.getByRole("region", { name: "LDL cholesterol" });
  await expect(ldl.getByRole("meter", { name: "LDL cholesterol" })).toHaveAttribute("aria-valuetext", "162 mg/dL, Alto. Normal: 0 a 129 mg/dL");
  await expect(ldl.getByText("Critical result")).toHaveCount(0);
  await expect(ldl.locator("svg rect[class*='band']")).toHaveCount(1);

  await tests.getByRole("button", { name: /Vitamin D/ }).click();
  const pending = frame.getByRole("region", { name: "Vitamin D" });
  await expect(pending.getByText("Not released yet")).toBeVisible();
  await expect(pending.getByText(/Expected by 22 de dezembro de 2026/)).toBeVisible();
  await expect(pending.getByRole("meter")).toHaveCount(0);
  await expect(pending.locator("svg")).toHaveCount(0);
  expect(errors).toEqual([]);
});

// interação: Skeleton, EmptyState
test("lab-results-01: carregando com Skeleton e aviso ao leitor de tela; sem resultados com EmptyState", async ({ page }) => {
  await page.goto(states("carregando"));
  await expect(page.locator("[aria-busy='true']")).toBeVisible();
  await expect(page.getByRole("status")).toHaveText("Loading your results");
  expect(await axeViolations(page)).toEqual([]);
  await page.goto(states("sem-resultados"));
  await expect(page.getByRole("heading", { name: "No results yet" })).toBeVisible();
  expect(await axeViolations(page)).toEqual([]);
});

for (const mode of ["light", "dark"]) {
  test(`lab-results-01: axe na tela de resultados (${mode})`, async ({ page }) => {
    await page.goto(states("resultados", mode));
    await expect(page.getByRole("meter", { name: "Potassium" })).toBeVisible();
    await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== "running"));
    expect(await axeViolations(page)).toEqual([]);
  });
}

test("lab-results-01: 320 px e RTL sem rolagem lateral, lista em cima do detalhe", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  for (const extra of ["", ";dir:rtl"]) {
    await page.goto(states("resultados", "light", extra));
    await expect(page.getByRole("meter", { name: "Potassium" })).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    const list = (await page.getByRole("list", { name: "Tests" }).boundingBox())!;
    const detail = (await page.getByRole("region", { name: "Potassium" }).boundingBox())!;
    expect(detail.y).toBeGreaterThan(list.y + list.height - 1);
  }
});
