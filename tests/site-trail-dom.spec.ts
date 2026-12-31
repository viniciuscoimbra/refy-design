import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { serveBuiltSite, siteDist, siteMounted } from "./support/builtSite";
// @ts-expect-error módulo .mjs sem tipos: o mesmo leitor de trilha do seo-check.
import { readTrail, SITE } from "../scripts/site-trail-check.mjs";

// Trilha, H1 e sobretítulo conferidos no DOM que o navegador desenha, não no HTML estático.
// Por quê: na rodada 1 da hierarquia (12/2026) o seo-check lia o HTML estático e passava, e no
// navegador a trilha das telas de template e das coleções recolhia a indústria em "···" a 390 px,
// /para-ias mostrava "Para IAs / Composição" como se fosse trilha, /componentes tinha H1 "As peças
// do seu produto." e /temas/criar-tema ficava sem H1 depois que o React montava a página.
// Regras, em pt, en e es, a 390 e a 1440:
//   1. O H1 visível é o nome do último nível da BreadcrumbList. Só a home fica de fora.
//   2. Abaixo do primeiro nível, a trilha visível tem todos os níveis à vista, sem "···", na
//      largura da tela, com os mesmos nomes da BreadcrumbList; cada nível anterior é link com o
//      endereço certo, inteiro e clicável. Só o último pode ser cortado, e aí leva title.
//   3. Antes do H1, no cabeçalho dele, não há texto fora da trilha: nada de sobretítulo que imite
//      trilha (com "/", ">" ou "›") nem rótulo que dê à página um segundo nome.
// Lê o site montado (npm run build:site), como sai para o ar.

let site: Awaited<ReturnType<typeof serveBuiltSite>>;
test.beforeAll(async () => { site = await serveBuiltSite(); });
test.afterAll(async () => { await site?.close(); });

/** Um endereço em português por tipo de página. O en e o es saem do hreflang do HTML estático. */
const sample = [
  "/templates",
  "/templates/viagem",
  "/templates/delivery-e-restaurantes/rastreio-de-entrega",
  "/templates/conta-e-acesso/cadastro-em-duas-colunas",
  "/componentes",
  "/componentes/button",
  "/componentes/colecoes",
  "/componentes/colecoes/componentes-essenciais",
  "/docs",
  "/docs/cor",
  "/docs/versoes",
  "/temas",
  "/temas/cobalt",
  "/temas/criar-tema",
  "/temas/tipografia",
  "/para-ias",
  "/para-ias/mcp",
  "/para-ias/playground-a2ui",
  "/blog",
  "/blog/design-system-mcp-para-agentes-de-ia",
  "/contribuir",
  "/quem-mantem",
  "/playground",
];

const htmlOf = (route: string) => readFileSync(resolve(siteDist, `${route.replace(/^\//, "") || "index"}.html`), "utf8");

function localized(route: string) {
  const html = htmlOf(route);
  const alt = (lang: string) => new RegExp(`<link rel="alternate" hreflang="${lang}" href="${SITE}([^"]*)"`).exec(html)?.[1];
  return [route, alt("en"), alt("es")].map((path, index) => {
    if (!path) throw new Error(`${route}: falta o hreflang ${index === 1 ? "en" : "es"}`);
    return path;
  });
}

interface Crumb { name: string; path: string }

async function problemsOf(page: Page, route: string, width: number) {
  const { crumbs } = readTrail(htmlOf(route)) as { crumbs: Crumb[] | null };
  if (!crumbs?.length) return [`${route}: sem BreadcrumbList`];
  await page.setViewportSize({ width, height: 900 });
  await page.goto(new URL(route, site.url).href);
  await siteMounted(page);
  const trail = page.locator('nav[aria-label="Trilha de navegação"]:visible, nav[aria-label="Breadcrumb"]:visible, nav[aria-label="Ruta de navegación"]:visible').first();
  if (crumbs.length > 1) await trail.waitFor({ state: "visible", timeout: 15000 }).catch(() => undefined);
  await page.locator("h1:visible").first().waitFor({ timeout: 5000 }).catch(() => undefined);
  // O editor de tema carrega fontes sob demanda: fonts.ready pode não resolver. Espera no máximo 3 s.
  await page.evaluate(() => Promise.race([document.fonts.ready, new Promise((done) => setTimeout(done, 3000))]));
  await page.waitForTimeout(400);
  const found = await page.evaluate(({ crumbs }) => {
    const problems: string[] = [];
    const text = (el: Element | null) => (el?.textContent ?? "").replace(/\s+/g, " ").trim();
    const shown = (el: Element) => {
      const box = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      return box.width > 0 && box.height > 0 && style.visibility !== "hidden" && style.display !== "none";
    };
    const h1 = [...document.querySelectorAll("h1")].find(shown) ?? null;
    const last = crumbs[crumbs.length - 1];
    if (!h1) problems.push("sem H1 visível");
    else if (text(h1) !== last.name) problems.push(`H1 "${text(h1)}" diferente do último nível "${last.name}"`);
    const nav = [...document.querySelectorAll("nav")].find((el) => /^(Trilha de navegação|Breadcrumb|Ruta de navegación)$/.test(el.getAttribute("aria-label") ?? "") && shown(el)) ?? null;
    if (crumbs.length > 1) {
      if (!nav) problems.push("sem trilha visível");
      else {
        if (nav.querySelector('[aria-haspopup="menu"]')) problems.push(`trilha com nível escondido em "···": ${text(nav)}`);
        const items = [...nav.querySelectorAll("li")].filter(shown);
        const names = items.map((li) => text(li).replace(/\s*\/$/, ""));
        if (names.join(" > ") !== crumbs.map((c) => c.name).join(" > ")) problems.push(`trilha visível "${names.join(" > ")}" diferente da BreadcrumbList "${crumbs.map((c) => c.name).join(" > ")}"`);
        const vw = document.documentElement.clientWidth;
        items.forEach((li, index) => {
          const crumb = crumbs[index];
          if (!crumb) return;
          const box = li.getBoundingClientRect();
          if (box.left < -0.5 || box.right > vw + 0.5) problems.push(`o nível "${crumb.name}" sai da tela (${Math.round(box.left)} a ${Math.round(box.right)} px em ${vw})`);
          if (index === crumbs.length - 1) {
            const current = li.querySelector('[aria-current="page"]');
            if (!current) problems.push("o último nível sem aria-current=\"page\"");
            else if (current.scrollWidth > current.clientWidth + 1 && current.getAttribute("title") !== crumb.name) problems.push(`o último nível foi cortado sem title: "${crumb.name}"`);
            return;
          }
          const link = li.querySelector("a[href]") as HTMLAnchorElement | null;
          if (!link) { problems.push(`o nível "${crumb.name}" não é link`); return; }
          if (new URL(link.href).pathname !== crumb.path) problems.push(`o nível "${crumb.name}" leva a ${new URL(link.href).pathname}, e a BreadcrumbList a ${crumb.path}`);
          if (link.scrollWidth > link.clientWidth + 1) problems.push(`o nível "${crumb.name}" está cortado (${link.scrollWidth} px em ${link.clientWidth})`);
          const lb = link.getBoundingClientRect();
          const hit = document.elementFromPoint(lb.left + lb.width / 2, lb.top + lb.height / 2);
          if (lb.top < 0 || lb.bottom > innerHeight || !hit || !link.contains(hit)) problems.push(`o nível "${crumb.name}" não recebe o clique no lugar em que aparece`);
        });
      }
    }
    if (h1) {
      const header = h1.closest("header") ?? h1.parentElement?.parentElement ?? h1.parentElement;
      if (header) {
        const walker = document.createTreeWalker(header, NodeFilter.SHOW_TEXT);
        const before: string[] = [];
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          if (!(h1.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_PRECEDING)) continue;
          const el = node.parentElement;
          if (!el || (nav && nav.contains(el)) || !shown(el)) continue;
          const value = (node.textContent ?? "").trim();
          if (value) before.push(value);
        }
        const overline = before.join(" ");
        if (/\S\s*[/›>»]\s*\S/.test(overline)) problems.push(`sobretítulo que imita trilha antes do H1: "${overline}"`);
        else if (overline) problems.push(`sobretítulo antes do H1: "${overline}"`);
      }
    }
    return problems;
  }, { crumbs });
  return found.map((problem: string) => `${route} a ${width}: ${problem}`);
}

for (const width of [390, 1440]) {
  for (const route of sample) {
    test(`trilha, H1 e sobretítulo no DOM: ${route} a ${width} px, em pt, en e es`, async ({ page }) => {
      test.setTimeout(120000);
      const problems: string[] = [];
      for (const path of localized(route)) problems.push(...(await problemsOf(page, path, width)));
      expect(problems).toEqual([]);
    });
  }
}
