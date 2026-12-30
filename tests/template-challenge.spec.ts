import { test, expect, type Frame, type Page } from "@playwright/test";
import { axeSource } from "./support/axe";
import { showPreview } from "./support/preview";
test.use({ screenshot: "off", trace: "off" });
const storyOf = (mode: "light" | "dark") => `/iframe.html?id=fundamentos-playground--blocks&viewMode=story&globals=theme:refy;mode:${mode}`;

// Ranking do desafio, no fitness. O texto do template fica em inglês na vitrine.
async function openTemplate(page: Page, id: string, mode: "light" | "dark" = "light") {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(storyOf(mode));
  const root = page.getByTestId("playground");
  await root.getByRole("navigation", { name: "Escolher template" }).locator(`[data-block-target="${id}"]`).click();
  const block = root.getByRole("region", { name: `Template: ${id}`, exact: true });
  const frame = block.locator("iframe").contentFrame();
  await expect(frame.locator("[data-refy-scope]").first()).toBeVisible({ timeout: 15000 });
  await showPreview(block);
  return frame;
}

// interação: Segmented, IconButton, ProgressBar, Avatar, Badge, PageHeader
test("challenge-01: distância e dias ativos reordenam o pódio e a lista, o cartão diz quanto falta por dia e aplaudir confirma", async ({ page }) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const frame = await openTemplate(page, "challenge-01");
  const podium = frame.getByRole("list", { name: "Top three" });
  await expect(frame.getByRole("heading", { name: "You are 3rd in distance" })).toBeVisible();
  await expect(frame.getByText("17,6 km to go, about 5,9 km a day until the 31st.").or(frame.getByText("17.6 km to go, about 5.9 km a day until the 31st."))).toBeVisible();
  await expect(frame.getByRole("progressbar", { name: /82[.,]4 km of 100 km/ })).toHaveAttribute("aria-valuenow", "82");
  await expect(podium.getByText("Goal reached")).toBeVisible();
  // Por dias ativos, Iris passa a primeira e você sobe para segundo.
  await frame.getByRole("radio", { name: "Active days" }).click();
  await expect(frame.getByRole("heading", { name: "You are 2nd in active days" })).toBeVisible();
  await expect(podium.getByText("1st, Iris")).toHaveCount(1);
  await expect(podium.getByText("Goal reached")).toHaveCount(0);
  await expect(frame.getByRole("list", { name: "Everyone else" }).getByRole("listitem").last()).toContainText("Lia");
  await frame.getByRole("button", { name: "Cheer Dora" }).click();
  await expect(frame.getByRole("button", { name: "Cheer Dora" })).toHaveAttribute("aria-pressed", "true");
  await expect(frame.getByRole("status")).toHaveText("You cheered Dora");
  await frame.getByRole("button", { name: "Cheer Dora" }).click();
  await expect(frame.getByRole("status")).toHaveText("Cheer for Dora taken back");
  // A sua linha não tem aplauso para si mesma.
  await expect(frame.getByRole("button", { name: /^Cheer (You|Ana)$/ })).toHaveCount(0);
  expect(errors).toEqual([]);
});

for (const mode of ["light", "dark"] as const) {
  test(`challenge-01 sem violações do axe (${mode})`, async ({ page }) => {
    test.setTimeout(90000);
    await openTemplate(page, "challenge-01", mode);
    const handle = await page.getByTestId("playground").getByRole("region", { name: "Template: challenge-01", exact: true }).locator("iframe").elementHandle();
    const frame = (await handle!.contentFrame()) as Frame;
    await frame.addScriptTag({ content: axeSource });
    const violations = await frame.evaluate(async () => {
      const axe = (window as unknown as { axe: { run: (context: Element, options: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
      const result = await axe.run(document.body, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] } });
      return result.violations.map((v) => ({ id: v.id, targets: v.nodes.map((n) => n.target) }));
    });
    expect(violations).toEqual([]);
  });
}
