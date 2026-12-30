import { test, expect, type Frame, type Page } from "@playwright/test";
import { axeSource } from "./support/axe";
import { showPreview } from "./support/preview";
test.use({ screenshot: "off", trace: "off" });
const storyOf = (mode: "light" | "dark") => `/iframe.html?id=fundamentos-playground--blocks&viewMode=story&globals=theme:refy;mode:${mode}`;

// Stories de rede social. O texto do template fica em inglês na vitrine.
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

// interação: Avatar, IconButton, Input, Button
test("stories-01: o story avança sozinho, tocar dos lados volta e avança, pausar segura, responder pausa e o fim oferece ver de novo", async ({ page }) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const frame = await openTemplate(page, "stories-01");
  const position = frame.getByRole("list", { name: /^Story \d of 4$/ });
  await expect(position).toHaveAccessibleName("Story 1 of 4");
  // Cinco segundos por story: o primeiro passa sozinho.
  await expect(position).toHaveAccessibleName("Story 2 of 4", { timeout: 8000 });
  await frame.getByRole("button", { name: "Pause" }).click();
  await page.waitForTimeout(5500);
  await expect(position).toHaveAccessibleName("Story 2 of 4");
  await frame.getByRole("button", { name: "Play" }).click();
  await frame.getByRole("button", { name: "Previous story" }).click();
  await expect(position).toHaveAccessibleName("Story 1 of 4");
  await expect(frame.getByRole("button", { name: "Previous story" })).toBeDisabled();
  // Escrever pausa o story; enviar avisa perto do campo.
  const reply = frame.getByRole("textbox", { name: "Reply to Lia" });
  await reply.fill("Que água!");
  await page.waitForTimeout(5500);
  await expect(position).toHaveAccessibleName("Story 1 of 4");
  await frame.getByRole("button", { name: "Send reply" }).click();
  await expect(frame.getByRole("status")).toHaveText("Sent to Lia: Que água!");
  await frame.getByRole("button", { name: "Like" }).click();
  await expect(frame.getByRole("button", { name: "Like" })).toHaveAttribute("aria-pressed", "true");
  for (let step = 0; step < 4; step++) await frame.getByRole("button", { name: "Next story" }).click();
  await expect(frame.getByText("You saw all of Lia's stories")).toBeVisible();
  await frame.getByRole("button", { name: "Watch again" }).click();
  await expect(position).toHaveAccessibleName("Story 1 of 4");
  // O curtir é de cada story: o primeiro continua curtido ao voltar.
  await expect(frame.getByRole("button", { name: "Like" })).toHaveAttribute("aria-pressed", "true");
  // Fechar sai dos stories sem dizer que todos foram vistos, e abrir de novo volta ao mesmo story.
  await frame.getByRole("button", { name: "Close stories" }).click();
  await expect(frame.getByText("Stories closed")).toBeVisible();
  await frame.getByRole("button", { name: "Open again" }).click();
  await expect(position).toHaveAccessibleName("Story 1 of 4");
  expect(errors).toEqual([]);
});

test("stories-01 sem violações do axe", async ({ page }) => {
  test.setTimeout(90000);
  await openTemplate(page, "stories-01");
  await page.getByTestId("playground").getByRole("region", { name: "Template: stories-01", exact: true }).locator("iframe").contentFrame().getByRole("button", { name: "Pause" }).click();
  const handle = await page.getByTestId("playground").getByRole("region", { name: "Template: stories-01", exact: true }).locator("iframe").elementHandle();
  const frame = (await handle!.contentFrame()) as Frame;
  await frame.addScriptTag({ content: axeSource });
  const violations = await frame.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (context: Element, options: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    const result = await axe.run(document.body, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] } });
    return result.violations.map((v) => ({ id: v.id, targets: v.nodes.map((n) => n.target) }));
  });
  expect(violations).toEqual([]);
});
