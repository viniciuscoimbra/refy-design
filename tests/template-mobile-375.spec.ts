import { expect, test } from "@playwright/test";
import type { FrameLocator, Locator, Page } from "@playwright/test";
import { serveBuiltSite } from "./support/builtSite";

// Templates dos lotes 1 a 6 no celular (375 px), no notebook (1100 px) e no monitor (1440 px), no
// site em português: os textos da prévia passam pelo dicionário de demo (scripts/vite-demo-text.mjs)
// só no site, e é em português que os rótulos ficam mais longos. Reprova rolagem lateral, texto
// visível cortado (reticências ou overflow escondido com texto próprio maior que a caixa) e palavra
// partida em mais de uma linha. Os nove primeiros são os de tests/site-template-locale.spec.ts
// (lotes 1 a 3); depois vêm os dos lotes 5 e 6.
// O site construído, como sai para o ar: o servidor de desenvolvimento demorava mais de 30 s
// na primeira carga no CI público e reprovava o teste sem defeito no site.
let site: Awaited<ReturnType<typeof serveBuiltSite>>;

// Roda só no Chromium. Cada worker serve o site numa porta livre; sem modo serial, um template
// reprovado não esconde o resultado dos outros.
test.use({ viewport: { width: 1280, height: 900 }, locale: "pt-BR", screenshot: "off", trace: "off" });

test.beforeAll(async () => { site = await serveBuiltSite(); });
test.afterAll(async () => { await site?.close(); });

/** Abre a página do template e põe a prévia na largura de celular (375 px). */
async function openMobile(page: Page, id: string): Promise<FrameLocator> {
  await page.goto(new URL(`/templates/${id}`, site.url).href);
  await page.getByRole("radiogroup", { name: `Viewport ${id}`, exact: true }).getByRole("radio", { name: "Celular", exact: true }).click();
  const iframe = page.locator("iframe").first();
  await expect.poll(() => iframe.evaluate((el) => Math.round(el.getBoundingClientRect().width))).toBe(375);
  const frame = iframe.contentFrame();
  await expect(frame.locator("[data-refy-scope]").first()).toBeVisible({ timeout: 15000 });
  await frame.locator("body").evaluate(() => document.fonts.ready.then(() => undefined));
  return frame;
}

/**
 * Rolagem lateral do documento da prévia, textos visíveis cortados e palavras quebradas no meio
 * (uma coluna estreita demais partia "Salário" letra a letra no bank-01 com 1100 px).
 */
function problems(target: { locator: (selector: string) => Locator }) {
  return target.locator("body").evaluate((body) => {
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
      // Evento da agenda (WeekCalendar): o corte em eventos curtos ou lado a lado é o desenho da agenda.
      // O texto inteiro fica no nome acessível do botão e abre ao clicar.
      if (el.closest("[data-event-id]")) continue;
      if (clips && el.scrollWidth > el.clientWidth + 1) found.push(`${el.tagName.toLowerCase()} "${el.textContent!.trim().slice(0, 48)}" ${el.scrollWidth}/${el.clientWidth}px`);
    }
    // Palavra que ocupa mais de uma linha: cada linha vira um retângulo com topo próprio.
    const walker = doc.createTreeWalker(body, NodeFilter.SHOW_TEXT);
    const range = doc.createRange();
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const parent = node.parentElement;
      if (!parent || !parent.checkVisibility() || parent.closest("svg, [aria-hidden='true']")) continue;
      for (const match of node.textContent!.matchAll(/[\p{L}\p{N}]{2,}/gu)) {
        range.setStart(node, match.index!);
        range.setEnd(node, match.index! + match[0].length);
        const tops = new Set(Array.from(range.getClientRects()).filter((rect) => rect.width > 0).map((rect) => Math.round(rect.top)));
        if (tops.size > 1) found.push(`palavra "${match[0]}" quebrada em ${tops.size} linhas`);
      }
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
  // Lote 6.
  "week-01",
  "spreadsheet-01",
  "deploy-01",
  "issue-01",
  "team-chat-01",
  // Lote 10.
  "flight-search-01",
  "reviews-01",
  "lab-results-01",
  // Lote 3 por indústria.
  "ride-01",
  "product-search-01",
  // Imóveis por indústria.
  "listing-01",
  "mortgage-01",
  "compare-homes-01",
  "rent-offer-01",
  "offer-review-01",
  "workout-01",
  "activity-01",
  // Mobilidade por indústria.
  "place-search-01",
  "ride-tracking-01",
  "ride-rating-01",
  "ride-history-01",
  // Saúde por indústria.
  "doctor-search-01",
  "medications-01",
  "health-goals-01",
  "feed-01",
  "profile-01",
  "notifications-01",
  // Banco por indústria.
  "card-bill-01",
  "investments-01",
  // Delivery por indústria.
  "order-rating-01",
  // Viagem por indústria.
  "stay-01",
  "trips-01",
  "customer-01",
  "delivery-home-01",
  "stories-01",
  "challenge-01",
  "streaming-home-01",
  "title-01",
  "player-01",
  "profiles-01",
];

for (const id of templates) {
  test(`${id} em 375 px e português: sem rolagem lateral nem texto cortado ou palavra quebrada`, async ({ page }) => {
    test.setTimeout(90000);
    const frame = await openMobile(page, id);
    await expect.poll(() => problems(frame), { message: id, timeout: 5000 }).toEqual([]);
  });
}

// A prévia do template direto na janela: 320 px é o celular pequeno e também a largura que a
// prévia ganha dentro do site aberto num celular de 375 px (o bank-01 partia nomes ali); 1100 e
// 1440 px são notebook e monitor.
for (const width of [320, 1100, 1440]) {
  for (const id of templates) {
    test(`${id} em ${width} px e português: sem rolagem lateral, texto cortado ou palavra quebrada`, async ({ page }) => {
      test.setTimeout(90000);
      await page.setViewportSize({ width, height: 900 });
      await page.goto(new URL(`/block-preview.html?refy-block=${id}&lang=pt`, site.url).href);
      await expect(page.locator("[data-refy-scope]").first()).toBeVisible({ timeout: 15000 });
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      await expect.poll(() => problems(page), { message: `${id} ${width}`, timeout: 5000 }).toEqual([]);
    });
  }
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
