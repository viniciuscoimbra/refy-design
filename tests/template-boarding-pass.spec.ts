import { test, expect, type Page } from "@playwright/test";
import { showPreview } from "./support/preview";
test.use({ screenshot: "off", trace: "off", timezoneId: "Asia/Tokyo" });
const story = "/iframe.html?id=fundamentos-playground--blocks&viewMode=story&globals=theme:refy;mode:light";

// Abre o template na vitrine e devolve o documento do iframe. O texto do template fica em inglês; as
// horas seguem o idioma da vitrine (português) e o fuso de cada aeroporto, não o do navegador.
async function openTemplate(page: Page, width = 1280) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(story);
  const root = page.getByTestId("playground");
  await root.getByRole("navigation", { name: "Escolher template" }).locator('[data-block-target="boarding-pass-01"]').click();
  const block = root.getByRole("region", { name: "Template: boarding-pass-01", exact: true });
  const frame = block.locator("iframe").contentFrame();
  await expect(frame.locator("[data-refy-scope]")).toBeVisible({ timeout: 15000 });
  await showPreview(block);
  return { frame, block };
}

// interação: Ticket, Button
test("boarding-pass-01: bilhete inteiro com as horas no fuso de cada aeroporto e Adicionar à carteira embaixo", async ({ page }) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const { frame } = await openTemplate(page);
  const ticket = frame.getByRole("article", { name: "Flight VL 482 · Sunday, March 14" });
  await expect(ticket).toHaveAttribute("data-variant", "full");
  await expect(ticket.locator("dt", { hasText: /^Departure$/ }).locator("xpath=following-sibling::dd[1]")).toHaveText("08:00");
  await expect(ticket.locator("dt", { hasText: /^Arrival$/ }).locator("xpath=following-sibling::dd[1]")).toHaveText("10:30");
  await expect(ticket.locator("ul > li").last()).toHaveText("Wheelchair at the gate");
  await expect(ticket.getByRole("img", { name: "Boarding pass code" })).toBeVisible();

  // As ações ficam embaixo do código.
  const wallet = ticket.getByRole("button", { name: "Add to wallet" });
  const code = await ticket.getByRole("img", { name: "Boarding pass code" }).boundingBox();
  const walletBox = await wallet.boundingBox();
  expect(walletBox!.y).toBeGreaterThan(code!.y + code!.height);
  // Pelo teclado: o botão troca o texto e o foco continua nele.
  await wallet.focus();
  await page.keyboard.press("Enter");
  await expect(ticket.getByRole("button", { name: "Added to wallet" })).toBeFocused();
  await expect(frame.getByRole("status")).toHaveText("The boarding pass is in your wallet. It opens without internet.");
  expect(errors).toEqual([]);
});

test("boarding-pass-01: no celular o bilhete cabe sem rolagem lateral", async ({ page }) => {
  test.setTimeout(90000);
  const { frame } = await openTemplate(page);
  await page.getByRole("radiogroup", { name: "Largura da prévia", exact: true }).getByRole("radio", { name: "Celular", exact: true }).click();
  await page.waitForFunction((name) => {
    const region = [...document.querySelectorAll("section[aria-label]")].find((el) => el.getAttribute("aria-label") === name);
    const iframe = region?.querySelector("iframe");
    return !!iframe && Math.round(iframe.getBoundingClientRect().width) === 375;
  }, "Template: boarding-pass-01");
  await expect(frame.getByRole("button", { name: "Share" })).toBeVisible();
  expect(await frame.locator("html").evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
});
