import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { axeSource } from "./support/axe";
test.use({ screenshot: "off", trace: "off", locale: "en-US" });
const story = (page: Page, id: string, mode = "light", extra = "") =>
  page.goto(`/iframe.html?id=components-molecules-referencerange--${id}&viewMode=story&globals=theme:refy;mode:${mode}${extra}`);
async function noAxeViolations(page: Page) {
  await page.addScriptTag({ content: axeSource });
  const violations = await page.evaluate(async () => {
    const result = await (window as unknown as { axe: { run: (el: Element, opts: object) => Promise<{ violations: { id: string; nodes: unknown[] }[] }> } }).axe.run(document.querySelector("#storybook-root")!, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] }, resultTypes: ["violations"] });
    return result.violations.map((v) => `${v.id} (${v.nodes.length})`);
  });
  expect(violations).toEqual([]);
}
const root = (page: Page) => page.locator("#storybook-root");

for (const mode of ["light", "dark"]) {
  // interação: ReferenceRange, Badge
  test(`ReferenceRange: um medidor com valor, unidade, status e faixa, selo com palavra e axe (${mode})`, async ({ page }) => {
    await story(page, "padrao", mode);
    const meter = root(page).getByRole("meter", { name: "Fasting glucose" });
    await expect(meter).toHaveAttribute("aria-valuetext", "92 mg/dL, Normal. Normal: 70 to 99 mg/dL");
    await expect(meter).toHaveAttribute("aria-valuenow", "92");
    await expect(meter).toHaveAttribute("aria-valuemin", "41");
    await expect(meter).toHaveAttribute("aria-valuemax", "128");
    await expect(meter.getByText("Normal", { exact: true })).toBeVisible();
    await expect(meter.getByText("Normal: 70 to 99 mg/dL")).toBeVisible();
    // O ponto fica dentro da faixa normal marcada na barra.
    const dot = (await meter.locator("[class*='marker']").boundingBox())!;
    const band = (await meter.locator("[class*='zoneNormal']").boundingBox())!;
    expect(dot.x + dot.width / 2).toBeGreaterThan(band.x);
    expect(dot.x + dot.width / 2).toBeLessThan(band.x + band.width);
    await noAxeViolations(page);
  });
}

// interação: ReferenceRange
test("ReferenceRange: status pelos limites, com as pontas da faixa normal e dos críticos", async ({ page }) => {
  await story(page, "estados");
  const expected: [string, string, string][] = [
    ["Glucose, critical low", "criticalLow", "35 mg/dL, below the start of the scale, Critical low. Normal: 70 to 99 mg/dL"],
    ["Glucose, low", "low", "62 mg/dL, Low. Normal: 70 to 99 mg/dL"],
    ["Glucose, normal", "normal", "70 mg/dL, Normal. Normal: 70 to 99 mg/dL"],
    ["Glucose, high", "high", "126 mg/dL, High. Normal: 70 to 99 mg/dL"],
    ["Glucose, critical high", "criticalHigh", "400 mg/dL, Critical high. Normal: 70 to 99 mg/dL"],
  ];
  for (const [name, status, text] of expected) {
    const meter = root(page).getByRole("meter", { name, exact: true });
    await expect(meter).toHaveAttribute("data-status", status);
    await expect(meter).toHaveAttribute("aria-valuetext", text);
  }
  // Com min e max, as zonas críticas aparecem nas pontas da barra.
  await expect(root(page).getByRole("meter", { name: "Glucose, critical high" }).locator("[class*='zoneCritical']")).toHaveCount(2);
});

// interação: ReferenceRange
test("ReferenceRange: fora da escala fica preso na ponta com seta, também em RTL", async ({ page }) => {
  for (const dir of ["", ";dir:rtl"]) {
    await story(page, "fora-da-escala", "light", dir);
    const below = root(page).getByRole("meter", { name: "Platelets" });
    const above = root(page).getByRole("meter", { name: "Triglycerides" });
    await expect(below).toHaveAttribute("data-outside", "below");
    await expect(below).toHaveAttribute("aria-valuenow", "100");
    await expect(below).toHaveAttribute("aria-valuetext", "12 ×10³/µL, below the start of the scale, Critical low. Normal: 150 to 450 ×10³/µL");
    await expect(above).toHaveAttribute("data-outside", "above");
    await expect(above).toHaveAttribute("aria-valuetext", "920 mg/dL, above the end of the scale, High. Normal: 0 to 150 mg/dL");
    await expect(below.locator("[class*='marker']")).toHaveCount(0);
    const rtl = dir !== "";
    for (const [meter, side] of [[below, "start"], [above, "end"]] as const) {
      const track = (await meter.locator("[class*='track']").boundingBox())!;
      const arrow = (await meter.locator("svg[data-side]").boundingBox())!;
      const center = arrow.x + arrow.width / 2;
      const atLeft = (side === "start") !== rtl;
      expect(Math.abs(center - (atLeft ? track.x : track.x + track.width))).toBeLessThanOrEqual(1.5);
      // A seta aponta para fora da barra: o desenho aponta para a direita e vira quando a ponta é a esquerda.
      const transform = await meter.locator("svg[data-side]").evaluate((el) => getComputedStyle(el).transform);
      expect(transform === "none" ? "right" : "left").toBe(atLeft ? "left" : "right");
    }
  }
});

// interação: ReferenceRange
test("ReferenceRange: status forçado vence os limites; números no idioma com formatOptions", async ({ page }) => {
  await story(page, "status-forcado");
  const forced = root(page).getByRole("meter", { name: "Hemoglobin A1c" });
  await expect(forced).toHaveAttribute("data-status", "normal");
  await expect(forced).toHaveAttribute("aria-valuetext", "5.9 %, Normal. Normal: 4.0 to 5.6 %");

  await story(page, "decimais");
  const pt = root(page).getByRole("meter", { name: "Potassium" });
  await expect(pt).toHaveAttribute("aria-valuetext", "5,85 mmol/L, Alto. Normal: 3,5 a 5,1 mmol/L");
  await expect(pt.getByText("Alto", { exact: true })).toBeVisible();
  await noAxeViolations(page);
});

// interação: ReferenceRange
test("ReferenceRange: 320 px sem rolagem lateral e o selo cabe na linha", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await story(page, "estados");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  const meter = root(page).getByRole("meter", { name: "Glucose, critical high" });
  const box = (await meter.boundingBox())!;
  const badge = (await meter.getByText("Critical high", { exact: true }).boundingBox())!;
  expect(badge.x + badge.width).toBeLessThanOrEqual(box.x + box.width + 0.5);
});
