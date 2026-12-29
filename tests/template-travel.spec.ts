import { test, expect, type Frame, type Page } from "@playwright/test";
import { axeSource } from "./support/axe";
import { showPreview } from "./support/preview";
test.use({ screenshot: "off", trace: "off" });
const storyOf = (mode: "light" | "dark") => `/iframe.html?id=fundamentos-playground--blocks&viewMode=story&globals=theme:refy;mode:${mode}`;

// Viagem por indústria. O texto do template fica em inglês na vitrine.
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


// interação: Calendar, GuestPicker, Button, ImageGallery
test("stay-01: as datas refazem o preço, noite ocupada fecha o fim, hóspedes até seis e reservar anuncia", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const frame = await openTemplate(page, "stay-01");
  const booking = frame.getByRole("complementary", { name: "Booking" });
  await expect(booking.getByText(/×\s5 nights/)).toBeVisible();
  await expect(booking.getByText(/^R\$\s5\.570$/)).toBeVisible();

  // Começando no dia 17, o dia 22 fica fechado: as noites 19 a 21 já são de outra pessoa.
  const calendar = frame.getByRole("grid").first();
  await calendar.getByRole("gridcell", { name: /^17/ }).first().click();
  await expect(calendar.getByRole("gridcell", { name: /^22/ }).first()).toBeDisabled();
  await expect(calendar.getByRole("gridcell", { name: /^19/ }).first()).toBeEnabled();
  await calendar.getByRole("gridcell", { name: /^19/ }).first().click();
  await expect(booking.getByText(/×\s2 nights/)).toBeVisible();
  // 2 noites: 1.960 + limpeza 180 + serviço 196.
  await expect(booking.getByText(/^R\$\s2\.336$/)).toBeVisible();

  await booking.getByRole("button", { name: /adult/ }).click();
  const adults = frame.getByRole("dialog").getByRole("spinbutton").first();
  await adults.click();
  await page.keyboard.press("ControlOrMeta+A");
  await adults.pressSequentially("9");
  await adults.blur();
  await expect(adults).not.toHaveValue("9");
  await adults.press("Escape");
  await expect(frame.getByRole("dialog")).toHaveCount(0);

  await booking.getByRole("button", { name: "Reserve" }).click();
  await expect(booking.getByRole("status").filter({ hasText: "Clara sends" })).toContainText(/6 guests\. Clara sends the door code the day before/);
  await expect(booking.getByRole("button", { name: "Reserved" })).toBeDisabled();

  await frame.getByRole("button", { name: /Terrace with a view/ }).click();
  await expect(frame.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  expect(errors).toEqual([]);
});

// interação: Segmented, Rating, Button, Badge
test("trips-01: próximas e passadas, a cancelada diz o reembolso e a nota enviada é anunciada", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const frame = await openTemplate(page, "trips-01");
  await expect(frame.getByRole("heading", { name: "Itapoã" })).toBeVisible();
  await frame.getByRole("radio", { name: "Past (3)" }).click();
  await expect(frame.getByText(/^Refunded R\$\s420$/)).toBeVisible();
  await expect(frame.getByText("You gave 5 stars")).toBeVisible();
  await frame.getByRole("button", { name: "Rate the stay" }).click();
  await frame.getByRole("radiogroup", { name: "Stars for Beach house with a garden" }).getByRole("radio").nth(3).click();
  // A escolha fica em rascunho (dá para trocar pelo teclado) até enviar.
  await expect(frame.getByText("You gave 4 stars")).toHaveCount(0);
  await frame.getByRole("button", { name: "Send rating" }).click();
  await expect(frame.getByRole("status")).toHaveText("4 stars for Beach house with a garden. The host sees it with your review.");
  await expect(frame.getByText("You gave 4 stars")).toBeVisible();
  await expect(frame.getByRole("button", { name: "Rate the stay" })).toHaveCount(0);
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
  test(`viagem sem violações do axe (${mode})`, async ({ page }) => {
    test.setTimeout(90000);
    await openTemplate(page, "stay-01", mode);
    expect(await axeViolations(page, "stay-01"), "stay-01").toEqual([]);
    const frame = await openTemplate(page, "trips-01", mode);
    expect(await axeViolations(page, "trips-01"), "trips-01").toEqual([]);
    await frame.getByRole("radio", { name: "Past (3)" }).click();
    await frame.getByRole("button", { name: "Rate the stay" }).click();
    expect(await axeViolations(page, "trips-01"), "trips-01 passadas").toEqual([]);
  });
}
