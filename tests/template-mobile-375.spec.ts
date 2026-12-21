import { expect, test } from "@playwright/test";
import type { FrameLocator, Page } from "@playwright/test";
import { spawn } from "node:child_process";
import type { ChildProcess } from "node:child_process";

// Templates dos lotes 1 a 3 no celular (375 px), no site em português: os textos da prévia passam
// pelo dicionário de demo (scripts/vite-demo-text.mjs) só no site, e é em português que os rótulos
// ficam mais longos. Reprova rolagem lateral e texto visível cortado (reticências ou overflow
// escondido com texto próprio maior que a caixa). Mesmos nove templates de
// tests/site-template-locale.spec.ts: files-01 e inspiration-01 (lote 1, com a sacola do store-01
// que passou a usar NumberInput), stay-search-01 e checkout-01 (lote 2), product-page-01,
// status-page-01, roadmap-01 e seat-select-01 (lote 3).
const port = Number(process.env.REFY_SITE_TEST_PORT_MOBILE || 5393);
const siteURL = `http://127.0.0.1:${port}`;
let server: ChildProcess | undefined;

// Roda só no Chromium: um servidor por arquivo, numa porta própria.
test.describe.configure({ mode: "serial" });
test.use({ baseURL: siteURL, viewport: { width: 1280, height: 900 }, locale: "pt-BR", screenshot: "off", trace: "off" });

test.beforeAll(async () => {
  test.setTimeout(120000);
  server = spawn("node_modules/.bin/vite", ["--config", "vite.site.config.ts", "--host", "127.0.0.1", "--port", String(port), "--strictPort"], { stdio: "ignore" });
  for (let started = Date.now(); Date.now() - started < 90000; await new Promise((done) => setTimeout(done, 500))) {
    if (await fetch(siteURL).then((response) => response.ok, () => false)) return;
  }
  throw Error(`O site não subiu em ${siteURL}.`);
});
test.afterAll(() => {
  server?.kill();
});

/** Abre a página do template e põe a prévia na largura de celular (375 px). */
async function openMobile(page: Page, id: string): Promise<FrameLocator> {
  await page.goto(`/templates/${id}`, { waitUntil: "networkidle" });
  await page.getByRole("radiogroup", { name: `Viewport ${id}`, exact: true }).getByRole("radio", { name: "Celular", exact: true }).click();
  const iframe = page.locator("iframe").first();
  await expect.poll(() => iframe.evaluate((el) => Math.round(el.getBoundingClientRect().width))).toBe(375);
  const frame = iframe.contentFrame();
  await expect(frame.locator("[data-refy-scope]").first()).toBeVisible({ timeout: 15000 });
  await frame.locator("body").evaluate(() => document.fonts.ready.then(() => undefined));
  return frame;
}

/** Rolagem lateral do documento da prévia e textos visíveis cortados. */
function problems(frame: FrameLocator) {
  return frame.locator("body").evaluate((body) => {
    const doc = body.ownerDocument;
    const found: string[] = [];
    const overflow = doc.documentElement.scrollWidth - doc.documentElement.clientWidth;
    if (overflow > 0) found.push(`rolagem lateral de ${overflow}px`);
    for (const el of Array.from(body.querySelectorAll<HTMLElement>("*"))) {
      const ownText = Array.from(el.childNodes).some((node) => node.nodeType === Node.TEXT_NODE && node.textContent!.trim());
      if (!ownText || !el.checkVisibility()) continue;
      const box = el.getBoundingClientRect();
      // sr-only e afins: caixa de 1px, texto só para leitor de tela.
      if (box.width <= 1 || box.height <= 1) continue;
      const style = getComputedStyle(el);
      const clips = style.textOverflow === "ellipsis" || /hidden|clip/.test(style.overflowX);
      if (clips && el.scrollWidth > el.clientWidth + 1) found.push(`${el.tagName.toLowerCase()} "${el.textContent!.trim().slice(0, 48)}" ${el.scrollWidth}/${el.clientWidth}px`);
    }
    return found;
  });
}

const templates = [
  "files-01",
  "inspiration-01",
  "store-01",
  "stay-search-01",
  "checkout-01",
  "product-page-01",
  "status-page-01",
  "roadmap-01",
  "seat-select-01",
  // Lote 5.
  "document-01",
  "account-setup-01",
  "bank-01",
  "delivery-01",
];

for (const id of templates) {
  test(`${id} em 375 px e português: sem rolagem lateral nem texto cortado`, async ({ page }) => {
    test.setTimeout(90000);
    const frame = await openMobile(page, id);
    await expect.poll(() => problems(frame), { message: id, timeout: 5000 }).toEqual([]);
  });
}

// interação: Breadcrumb
test("files-01 em 375 px: a trilha recolhe o meio no menu e mostra o nível atual inteiro", async ({ page }) => {
  test.setTimeout(90000);
  const frame = await openMobile(page, "files-01");
  const trail = frame.getByRole("navigation", { name: "Trilha de navegação", exact: true });
  const current = trail.locator('[aria-current="page"]');
  await expect(current).toHaveText("Lançamento de primavera");
  expect(await current.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  await expect(trail.getByRole("button", { name: "Meus arquivos", exact: true })).toBeVisible();
  const more = trail.locator('[aria-haspopup="menu"]');
  await expect(more).toHaveCount(1);
  await expect(more).toHaveAccessibleName("Mostrar 1 nível oculto");
  await more.click();
  const menu = frame.getByRole("menu");
  await expect(menu.getByRole("menuitem", { name: "Projetos", exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toHaveCount(0);
  await expect(more).toBeFocused();
  // De volta à largura de computador, a trilha inteira volta, sem o "…".
  await page.getByRole("radiogroup", { name: "Viewport files-01", exact: true }).getByRole("radio", { name: "Desktop", exact: true }).click();
  await expect(trail.getByRole("button", { name: "Projetos", exact: true })).toBeVisible();
  await expect(trail.locator('[aria-haspopup="menu"]')).toHaveCount(0);
});
