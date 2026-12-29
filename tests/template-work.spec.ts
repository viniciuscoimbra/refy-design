import { test, expect, type Frame, type Page } from "@playwright/test";
import { axeSource } from "./support/axe";
import { showPreview } from "./support/preview";
test.use({ screenshot: "off", trace: "off" });
const storyOf = (mode: "light" | "dark") => `/iframe.html?id=fundamentos-playground--blocks&viewMode=story&globals=theme:refy;mode:${mode}`;

// Trabalho por indústria. O texto do template fica em inglês na vitrine.
async function openTemplate(page: Page, id: string, mode: "light" | "dark" = "light") {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(storyOf(mode));
  const root = page.getByTestId("playground");
  await root.getByRole("navigation", { name: "Escolher template" }).locator(`[data-block-target="${id}"]`).click();
  const block = root.getByRole("region", { name: `Template: ${id}`, exact: true });
  const frame = block.locator("iframe").contentFrame();
  await expect(frame.locator("[data-refy-scope]")).toBeVisible({ timeout: 15000 });
  await showPreview(block);
  return frame;
}

// interação: Tabs, Textarea, Button
test("customer-01: abas trocam o histórico e a nota salva entra no topo da atividade e é anunciada", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const frame = await openTemplate(page, "customer-01");
  await expect(frame.getByRole("heading", { level: 1, name: "Ana Ribeiro" })).toBeVisible();
  await expect(frame.getByText(/^R\$\s18\.400$/).first()).toBeVisible();
  const tabs = frame.getByRole("tablist");
  await expect(tabs.getByRole("tab", { name: /Activity/ })).toHaveAttribute("aria-selected", "true");
  await expect(frame.getByText("called Ana, 12 min")).toBeVisible();

  await tabs.getByRole("tab", { name: /Deals/ }).click();
  await expect(frame.getByText("Annual plan · 1 store")).toBeVisible();
  await expect(frame.getByText("Won", { exact: true })).toBeVisible();

  // "Write a note" abre a aba de notas com o campo em foco; salvar sem texto não existe.
  await frame.getByRole("button", { name: "Write a note" }).click();
  const field = frame.getByRole("textbox", { name: "New note" });
  await expect(field).toBeFocused();
  const save = frame.getByRole("button", { name: "Save note" });
  await expect(save).toBeDisabled();
  await field.fill("Send the two-store price before Jan 8.");
  await save.click();
  await expect(frame.getByRole("status")).toHaveText("Note saved. It is at the top of the activity.");
  await expect(field).toHaveValue("");
  await expect(tabs.getByRole("tab", { name: /Notes/ })).toContainText("1");

  await tabs.getByRole("tab", { name: /Activity/ }).click();
  await expect(tabs.getByRole("tab", { name: /Activity/ })).toContainText("6");
  await expect(frame.getByText("Send the two-store price before Jan 8.")).toBeVisible();
  expect(errors).toEqual([]);
});
async function axeViolations(page: Page, id: string) {
  const handle = await page.getByTestId("playground").getByRole("region", { name: `Template: ${id}`, exact: true }).locator("iframe").elementHandle();
  const frame = (await handle!.contentFrame()) as Frame;
  await frame.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => undefined))));
  await frame.addScriptTag({ content: axeSource });
  return frame.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (context: Element, options: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    const result = await axe.run(document.body, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] } });
    return result.violations.map((v) => ({ id: v.id, targets: v.nodes.map((n) => n.target) }));
  });
}


for (const mode of ["light", "dark"] as const) {
  test(`trabalho sem violações do axe (${mode})`, async ({ page }) => {
    test.setTimeout(90000);
    const frame = await openTemplate(page, "customer-01", mode);
    expect(await axeViolations(page, "customer-01"), "customer-01").toEqual([]);
    await frame.getByRole("button", { name: "Write a note" }).click();
    expect(await axeViolations(page, "customer-01"), "customer-01 notas").toEqual([]);
  });
}
