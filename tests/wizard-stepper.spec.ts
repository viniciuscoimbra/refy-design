import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { readFileSync } from "node:fs";
test.use({ screenshot: "off", trace: "off" });
const axe = readFileSync("node_modules/axe-core/axe.min.js", "utf8");
const story = (page: Page, id: string, mode = "light") =>
  page.goto(`/iframe.html?id=components-molecules-wizardstepper--${id}&viewMode=story&globals=theme:refy;mode:${mode}`);
async function noAxeViolations(page: Page) {
  await page.addScriptTag({ content: axe });
  const violations = await page.evaluate(async () => {
    const result = await (window as unknown as { axe: { run: (el: Element, opts: object) => Promise<{ violations: { id: string; nodes: unknown[] }[] }> } }).axe.run(document.querySelector("#storybook-root")!, { resultTypes: ["violations"] });
    return result.violations.map((v) => `${v.id} (${v.nodes.length})`);
  });
  expect(violations).toEqual([]);
}

for (const mode of ["light", "dark"]) {
  // interação: WizardStepper
  test(`WizardStepper largo: uma única marca de progresso, setas e Enter (${mode})`, async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 700 });
    await story(page, "horizontal", mode);
    const nav = page.getByRole("navigation", { name: "Setting up your project" });
    await expect(nav).toBeVisible();
    // Antes havia ProgressBar + linha entre etapas, com valores diferentes.
    await expect(nav.getByRole("progressbar")).toHaveCount(0);
    const current = nav.getByRole("button", { name: /^Team\b.*current step$/ });
    await expect(current).toHaveAttribute("aria-current", "step");
    await current.focus();
    await page.keyboard.press("ArrowLeft");
    await expect(nav.getByRole("button", { name: /^Format\b.*done$/ })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(nav.getByRole("button", { name: /^Format\b.*current step$/ })).toHaveAttribute("aria-current", "step");
    // Etapas futuras ficam fechadas por padrão.
    await expect(nav.getByRole("button", { name: /^Review\b.*not started$/ })).toBeDisabled();
    await noAxeViolations(page);
  });

  // interação: WizardStepper
  test(`WizardStepper estreito: "Etapa i de n", próxima etapa e lista de todas (${mode})`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 760 });
    await story(page, "compacto", mode);
    const nav = page.getByRole("navigation", { name: "Setting up your project" });
    await expect(nav.getByText(/^Step \d of \d$/)).toBeVisible();
    await expect(nav.getByText("Next: Format")).toBeVisible();
    await expect(nav.getByRole("progressbar")).toHaveCount(0);
    // Nenhum rótulo cortado com reticências.
    const clipped = await nav.evaluate((root) =>
      [...root.querySelectorAll<HTMLElement>("span, strong")].filter((el) => el.offsetParent && el.clientWidth > 1 && el.scrollWidth > el.clientWidth + 1).map((el) => el.textContent)
    );
    expect(clipped).toEqual([]);
    await nav.getByText("All steps").click();
    await expect(nav.getByRole("listitem").filter({ visible: true })).toHaveCount(7);
    await nav.getByRole("button", { name: /^Goal\b.*done$/ }).filter({ visible: true }).click();
    await expect(nav.getByText("Step 1 of 7")).toBeVisible();
    await noAxeViolations(page);
  });
}

test("WizardStepper: auto fica compacto quando os rótulos não cabem e volta ao largo quando cabem", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 700 });
  await story(page, "concluido");
  const count = page.getByText("Step 7 of 7");
  await expect(count).toBeHidden();
  await page.setViewportSize({ width: 560, height: 700 });
  await expect(count).toBeVisible();
  await expect(page.getByText("Last step")).toBeVisible();
});
