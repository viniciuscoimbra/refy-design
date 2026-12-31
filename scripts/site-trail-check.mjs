// Trilha, endereço e nome contam a mesma hierarquia em toda página indexável, nos três idiomas.
// Por quê: em 12/2026 a tela "Escolher assento" morava em /templates/escolha-de-assento com a trilha
// Templates > Categorias > Viagem > Escolher assento. O endereço não repetia a trilha (a tela ficava
// solta em /templates e a indústria em /templates/categorias/viagem) e o nome não batia com o slug.
// O build não conferia nada disso; agora reprova.
// Regras, lidas do HTML estático de cada página:
//   1. A BreadcrumbList tem um nível por trecho do endereço, e cada nível é o endereço até ali.
//   2. O nome do último nível, normalizado, é o último trecho do endereço.
//   3. A trilha visível (<nav> da trilha) diz os mesmos nomes e endereços da BreadcrumbList.
//      Página de primeiro nível não mostra trilha: o nome dela já é o título.
//   4. O <h1> é o nome do último nível.
//   5. O mesmo endereço tem o mesmo nome em todas as trilhas do idioma.
// Exceção só pela lista abaixo, com o motivo.
// Uso: node scripts/site-trail-check.mjs <pasta-do-build>   (roda dentro do seo-check)
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const SITE = "https://refy.design";

/** Página sem trilha, com o motivo. */
export const TRAIL_EXCEPTIONS = {
  "/": "a home é a raiz: não tem nível acima nem trilha",
  "/en": "a home em inglês é a raiz do idioma",
  "/es": "a home em espanhol é a raiz do idioma",
};

/** Página em que só a regra 2 (nome = slug) não vale, com o motivo. As outras regras continuam. */
export const SLUG_EXCEPTIONS = [
  { pattern: /^(?:\/(?:en|es))?\/blog\/[^/]+$/, reason: "artigo do blog: a manchete é a frase inteira, e o slug guarda só as palavras de busca" },
];

const entities = { amp: "&", lt: "<", gt: ">", quot: '"', "#x27": "'", "#39": "'", nbsp: " " };
const decode = (text) => text.replace(/&(amp|lt|gt|quot|#x27|#39|nbsp);/g, (_, name) => entities[name]);
const plain = (html) => decode(html.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();

/** Nome ou trecho de endereço reduzido ao que importa: sem acento, sem caixa e só letras e números. */
export const normalizeName = (text) => decodeURIComponent(text).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "");

/** Endereço sem o prefixo de idioma, em trechos: /en/templates/travel/seat-map → ["templates", "travel", "seat-map"]. */
const segments = (route) => route.split("/").filter(Boolean).filter((part, index) => index > 0 || (part !== "en" && part !== "es"));
const prefixOf = (route) => (/^\/(en|es)(\/|$)/.test(route) ? route.slice(0, 3) : "");

/** Lê a BreadcrumbList, a trilha visível e o <h1> do HTML estático de uma página. */
export function readTrail(html) {
  let crumbs = null;
  for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    let data;
    try { data = JSON.parse(json); } catch { continue; }
    const nodes = Array.isArray(data["@graph"]) ? data["@graph"] : [data];
    const list = nodes.find((node) => node?.["@type"] === "BreadcrumbList");
    if (list) crumbs = list.itemListElement.map((item) => ({ name: item.name, path: String(item.item ?? "").replace(SITE, "") || "/" }));
  }
  const staticPart = /<div data-static[^>]*>([\s\S]*)<\/div>/.exec(html)?.[1] ?? "";
  const navHtml = /<nav aria-label="(?:Trilha|Breadcrumb|Ruta)"><ol>([\s\S]*?)<\/ol><\/nav>/.exec(staticPart)?.[1];
  const visible = navHtml === undefined ? null : [...navHtml.matchAll(/<li([^>]*)>([\s\S]*?)<\/li>/g)].map(([, attrs, inner]) => {
    const href = /<a href="([^"]+)"/.exec(inner)?.[1];
    return { name: plain(inner), path: href ?? null, current: /aria-current="page"/.test(attrs) };
  });
  const h1 = /<main>[\s\S]*?<h1>([\s\S]*?)<\/h1>/.exec(staticPart)?.[1];
  return { crumbs, visible, h1: h1 === undefined ? null : plain(h1) };
}

/** Problemas de uma página. `route` é o endereço sem domínio (/es/plantillas/viajes). */
export function checkTrail(route, { crumbs, visible, h1 }, exceptions = TRAIL_EXCEPTIONS, slugExceptions = SLUG_EXCEPTIONS) {
  if (exceptions[route]) return [];
  const problems = [];
  if (!crumbs?.length) return ["sem BreadcrumbList"];
  const parts = segments(route), prefix = prefixOf(route);
  if (crumbs.length !== parts.length) problems.push(`a trilha tem ${crumbs.length} nível(is) e o endereço ${parts.length}: ${crumbs.map((c) => c.name).join(" > ")} em ${route}`);
  crumbs.forEach((crumb, index) => {
    const expected = `${prefix}/${parts.slice(0, index + 1).join("/")}`;
    if (index < parts.length && crumb.path !== expected) problems.push(`o nível ${index + 1} (${crumb.name}) aponta para ${crumb.path}, e o endereço até ali é ${expected}`);
  });
  const last = crumbs[crumbs.length - 1];
  const slug = parts[parts.length - 1] ?? "";
  if (!slugExceptions.some((rule) => rule.pattern.test(route)) && normalizeName(last.name) !== normalizeName(slug)) problems.push(`o último nível "${last.name}" não casa com o slug "${slug}"`);
  if (h1 === null) problems.push("sem <h1> no HTML estático");
  else if (h1 !== last.name) problems.push(`o <h1> "${h1}" é diferente do último nível "${last.name}"`);
  if (crumbs.length > 1 && !visible) problems.push("sem trilha visível no HTML estático");
  if (visible) {
    const names = visible.map((v) => v.name).join(" > "), expected = crumbs.map((c) => c.name).join(" > ");
    if (names !== expected) problems.push(`a trilha visível (${names}) diverge da BreadcrumbList (${expected})`);
    visible.forEach((step, index) => {
      const crumb = crumbs[index];
      if (!crumb) return;
      if (index === visible.length - 1) {
        if (step.path) problems.push(`o último nível da trilha visível é link (${step.path}); devia ser a página atual`);
        if (!step.current) problems.push("o último nível da trilha visível sem aria-current=\"page\"");
      } else if (step.path !== crumb.path) problems.push(`a trilha visível leva "${step.name}" a ${step.path}, e a BreadcrumbList a ${crumb.path}`);
    });
  }
  return problems;
}

/** Confere o build inteiro: cada página e o nome de cada endereço igual em todas as trilhas. */
export function checkTrails(out, exceptions = TRAIL_EXCEPTIONS) {
  const files = [];
  const walk = (dir) => readdirSync(dir).forEach((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) { if (name !== "assets") walk(path); } else if (name.endsWith(".html")) files.push(path);
  });
  walk(out);
  const problems = [], names = new Map();
  let pages = 0;
  for (const path of files) {
    const file = relative(out, path);
    if (file === "404.html" || file === "block-preview.html") continue;
    const html = readFileSync(path, "utf8");
    if (/<meta name="robots" content="noindex/.test(html)) continue;
    pages++;
    const route = file === "index.html" ? "/" : `/${file.replace(/\.html$/, "")}`;
    const trail = readTrail(html);
    for (const problem of checkTrail(route, trail, exceptions)) problems.push(`${route}: ${problem}`);
    for (const crumb of trail.crumbs ?? []) {
      const seen = names.get(crumb.path);
      if (!seen) names.set(crumb.path, { name: crumb.name, route });
      else if (seen.name !== crumb.name) problems.push(`${route}: ${crumb.path} se chama "${crumb.name}" aqui e "${seen.name}" em ${seen.route}`);
    }
  }
  return { pages, problems };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { pages, problems } = checkTrails(resolve(process.argv[2] ?? "dist-site"));
  if (problems.length) {
    console.error(`site-trail-check: ${problems.length} problema(s) em ${pages} páginas\n${problems.slice(0, 80).join("\n")}`);
    process.exit(1);
  }
  console.log(`site-trail-check: ${pages} páginas com trilha, endereço, nome e <h1> iguais`);
}
