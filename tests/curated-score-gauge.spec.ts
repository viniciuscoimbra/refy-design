import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { axeSource } from "./support/axe";
test.use({ screenshot: "off", trace: "off", locale: "en-US" });
const story = (page: Page, id: string, mode = "light") =>
  page.goto(`/iframe.html?id=components-molecules-scoregauge--${id}&viewMode=story&globals=theme:refy;mode:${mode}`);
const root = (page: Page) => page.locator("#storybook-root");

for (const mode of ["light", "dark"]) {
  // interação: ScoreGauge, Button
  test(`ScoreGauge: o medidor troca valor e faixa ao clique, com axe (${mode})`, async ({ page }) => {
    await story(page, "valor-vivo", mode);
    const meter = root(page).getByRole("meter", { name: "Score" });
    await expect(meter).toHaveAttribute("aria-valuemin", "0");
    await expect(meter).toHaveAttribute("aria-valuemax", "100");
    await expect(meter).toHaveAttribute("aria-valuenow", "30");
    // A cor segue a faixa do limiar: abaixo de 40 é crítica, de 40 a 69 é atenção, de 70 em diante é boa.
    await expect(meter).toHaveClass(/band-critical/);
    for (const [value, band] of [["54", "warn"], ["86", "ok"], ["23", "critical"]]) {
      await root(page).getByRole("button", { name: value, exact: true }).click();
      await expect(meter).toHaveAttribute("aria-valuenow", value);
      await expect(meter).toHaveClass(new RegExp(`band-${band}`));
      await expect(meter).toContainText(value);
    }
    await page.addScriptTag({ content: axeSource });
    const violations = await page.evaluate(async () => {
      const result = await (window as unknown as { axe: { run: (el: Element, opts: object) => Promise<{ violations: { id: string; nodes: unknown[] }[] }> } }).axe.run(document.querySelector("#storybook-root")!, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] }, resultTypes: ["violations"] });
      return result.violations.map((v) => `${v.id} (${v.nodes.length})`);
    });
    expect(violations).toEqual([]);
  });
}
