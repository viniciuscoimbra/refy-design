import { test, expect } from "@playwright/test";
import type { Frame, Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { showPreview } from "./support/preview";
test.use({ screenshot: "off", trace: "off" });
const axe = readFileSync("node_modules/axe-core/axe.min.js", "utf8");
const money = (n: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(n);

async function axeViolations(frame: Frame | Page, selector = "body") {
  await frame.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => undefined))));
  await frame.addScriptTag({ content: axe });
  return frame.evaluate(async (sel) => {
    const result = await (window as unknown as { axe: { run: (el: Element, opts: object) => Promise<{ violations: { id: string; nodes: unknown[] }[] }> } }).axe.run(document.querySelector(sel)!, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] } });
    return result.violations.map((v) => `${v.id} (${v.nodes.length})`);
  }, selector);
}
async function open(page: Page, id: string, mode: "light" | "dark" = "light") {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(`/iframe.html?id=fundamentos-playground--blocks&viewMode=story&globals=theme:refy;mode:${mode}`);
  const root = page.getByTestId("playground");
  await root.getByRole("navigation", { name: "Escolher template" }).locator(`[data-block-target="${id}"]`).click();
  const block = root.getByRole("region", { name: `Template: ${id}`, exact: true });
  const frame = block.locator("iframe").contentFrame();
  await expect(frame.locator("[data-refy-scope]")).toBeVisible({ timeout: 30000 });
  await showPreview(block);
  const inner = (await (await block.locator("iframe").elementHandle())!.contentFrame())!;
  return { page, block, frame, inner };
}
async function phone(page: Page, block: ReturnType<Page["getByRole"]>) {
  await page.getByRole("radiogroup", { name: "Largura da prévia", exact: true }).getByRole("radio", { name: "Celular", exact: true }).click();
  await expect.poll(() => block.locator("iframe").evaluate((el) => Math.round(el.getBoundingClientRect().width))).toBe(375);
}
const noSideScroll = (inner: Frame) => inner.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);

test("pix-01: chave inválida com o texto do Banco Central, quem recebe sem agência nem conta, conferir e autorizar", async ({ page }) => {
  const { frame } = await open(page, "pix-01");
  const key = frame.getByRole("textbox", { name: "Pix key" });
  await key.fill("12345");
  await frame.getByRole("button", { name: "Continue" }).click();
  await expect(frame.getByText("Transaction not completed. Invalid key format")).toBeVisible();
  await key.fill("marina.costa@example.com");
  await frame.getByRole("button", { name: "Continue" }).click();
  await expect(frame.getByRole("heading", { name: "How much?" })).toBeFocused();
  await expect(frame.getByText("CPF ***.777.888-** · Banco Aurora S.A.")).toBeVisible();
  await expect(frame.getByText(/agência|branch|account number/i)).toHaveCount(0);
  await frame.getByRole("button", { name: "Continue" }).click();
  await expect(frame.getByText("Type an amount above zero.")).toBeVisible();
  // Saldo insuficiente só aparece no fim, nunca enquanto digita o valor.
  const amount = frame.getByRole("spinbutton", { name: "Amount" });
  await amount.fill("5000");
  await amount.press("Tab");
  await expect(frame.getByText(/Insufficient balance/)).toHaveCount(0);
  await frame.getByRole("button", { name: "Continue" }).click();
  await expect(frame.getByRole("heading", { name: "Check and confirm" })).toBeFocused();
  await frame.getByRole("button", { name: `Send ${money(5000)}` }).click();
  await frame.getByRole("button", { name: "Use biometrics" }).click();
  await expect(frame.getByText("Insufficient balance. The Pix was not sent and nothing left your account.")).toBeVisible();
  await frame.getByRole("button", { name: "Edit" }).click();
  await amount.fill("150");
  await amount.press("Tab");
  await frame.getByRole("button", { name: "Continue" }).click();
  await frame.getByRole("radio", { name: "Schedule" }).click();
  await frame.getByRole("button", { name: "Schedule Pix" }).click();
  await frame.getByRole("button", { name: "Authorize" }).click();
  await expect(frame.getByText("Type your app password, 4 to 6 digits.")).toBeVisible();
  await frame.getByLabel("App password").fill("2468");
  await frame.getByRole("button", { name: "Authorize" }).click();
  await expect(frame.getByRole("heading", { name: "Pix scheduled" })).toBeFocused();
});

test("pix-01: respostas do banco nos estados de verificação", async ({ page }) => {
  const cases: [string, string][] = [
    ["chave-indisponivel", "Transaction not completed. Key unavailable."],
    ["falha-de-comunicacao", "Transaction not completed. Communication failure. Try again."],
    ["bloqueado", "Pix cannot be made."],
  ];
  for (const [id, text] of cases) {
    await page.goto(`/iframe.html?id=verification-pix-states--${id}&viewMode=story&globals=theme:refy;mode:light`);
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.getByText(text, { exact: true })).toBeVisible();
  }
  await page.goto("/iframe.html?id=verification-pix-states--chave-mudou-de-dono&viewMode=story&globals=theme:refy;mode:light");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Attention! This key changed owner.")).toBeVisible();
  expect(await axeViolations(page, "#storybook-root")).toEqual([]);
});

test("pix-receipt-01: título, segundos no horário de Brasília, EndToEndID e só Compartilhar; agendado e em análise", async ({ page }) => {
  const { frame, inner } = await open(page, "pix-receipt-01");
  await expect(frame.getByRole("heading", { name: "PIX CONFIRMED" })).toBeVisible();
  await expect(frame.getByText(/18:42:07/)).toBeVisible();
  await expect(frame.getByText("Brasília time")).toBeVisible();
  await expect(frame.getByText("E12345678202612231842a7Q3xK9mP2vL")).toBeVisible();
  await expect(frame.getByRole("link")).toHaveCount(0);
  await expect(frame.getByRole("button", { name: "Share" })).toBeVisible();
  expect(await axeViolations(inner)).toEqual([]);
  await page.goto("/iframe.html?id=verification-pix-states--comprovante-agendado&viewMode=story&globals=theme:refy;mode:dark");
  await expect(page.getByRole("heading", { name: "PIX SCHEDULED" })).toBeVisible();
  expect(await axeViolations(page, "#storybook-root")).toEqual([]);
  await page.goto("/iframe.html?id=verification-pix-states--comprovante-em-analise&viewMode=story&globals=theme:refy;mode:light");
  await expect(page.getByRole("heading", { name: "PIX UNDER REVIEW" })).toBeVisible();
});

test("menu-01: categoria esgotada some, busca vazia, sacola soma e, no celular, a faixa acompanha a seção", async ({ page }) => {
  const { block, frame, inner } = await open(page, "menu-01");
  const nav = frame.getByRole("navigation", { name: "Categories" });
  await expect(nav).toHaveAttribute("data-orientation", "vertical");
  await expect(nav.getByRole("link")).toHaveText(["Most ordered", "Burgers", "Sides", "Drinks"]);
  await expect(frame.getByRole("button", { name: "Add Mushroom burger" })).toBeDisabled();
  const search = frame.getByRole("searchbox", { name: "Search the menu" });
  await search.fill("pizza");
  await expect(frame.getByText('Nothing for "pizza"')).toBeVisible();
  await frame.getByRole("button", { name: "Clear search" }).click();
  await frame.getByRole("button", { name: "Add Lemonade" }).click();
  await frame.getByRole("button", { name: "Add Onion rings" }).click();
  await expect(frame.getByText("2 items in the bag")).toBeVisible();
  await expect(frame.getByText(money(27))).toBeVisible();
  expect(await axeViolations(inner)).toEqual([]);
  await phone(page, block);
  await expect(nav).toHaveAttribute("data-orientation", "horizontal");
  await inner.evaluate(() => document.getElementById("menu-burgers")!.scrollIntoView());
  await expect(nav.getByRole("link", { name: "Burgers" })).toHaveAttribute("aria-current", "location");
  await inner.evaluate(() => document.getElementById("menu-drinks")!.scrollIntoView());
  await expect(nav.getByRole("link", { name: "Drinks" })).toHaveAttribute("aria-current", "location");
  // O item ativo fica dentro da faixa, que rolou de lado sozinha.
  await expect.poll(() => nav.getByRole("link", { name: "Drinks" }).evaluate((link) => {
    const row = link.closest("ul")!.getBoundingClientRect();
    const own = link.getBoundingClientRect();
    return own.left >= row.left - 1 && own.right <= row.right + 1;
  })).toBe(true);
  expect(await noSideScroll(inner)).toBe(true);
});

test("menu-01: loja fechada desliga o Adicionar; carregando com Skeleton", async ({ page }) => {
  await page.goto("/iframe.html?id=verification-menu-states--fechada&viewMode=story&globals=theme:refy;mode:light");
  await expect(page.getByText("Closed now")).toBeVisible();
  await expect(page.getByRole("button", { name: "Add Lemonade" })).toBeDisabled();
  expect(await axeViolations(page, "#storybook-root")).toEqual([]);
  await page.goto("/iframe.html?id=verification-menu-states--carregando&viewMode=story&globals=theme:refy;mode:light");
  await expect(page.locator("[aria-busy='true']")).toBeVisible();
  await expect(page.getByRole("status")).toHaveText("Loading the menu");
});

// interação: TableOfContents
test("TableOfContents horizontal: rola de lado, o item ativo vem para a vista e a página não rola de lado", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto("/iframe.html?id=components-molecules-tableofcontents--horizontal&viewMode=story&globals=theme:refy;mode:light");
  const nav = page.getByRole("navigation", { name: "Categories" });
  await expect(nav).toHaveAttribute("data-orientation", "horizontal");
  await nav.getByRole("link", { name: "Drinks" }).click();
  await expect(nav.getByRole("link", { name: "Drinks" })).toHaveAttribute("aria-current", "location");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect(await axeViolations(page, "#storybook-root")).toEqual([]);
});
