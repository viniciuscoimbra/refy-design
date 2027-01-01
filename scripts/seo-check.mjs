// Gate do SEO do site: reprova o build quando uma página indexável perde título, descrição,
// canonical, hreflang recíproco, idioma do <html>, JSON-LD válido ou entrada no sitemap.
// Uso: node scripts/seo-check.mjs <pasta-do-build>   (roda no fim de npm run build:site)
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { INDEXNOW_KEY, SITE } from "./seo-config.mjs";
import { checkCollectionSlugs, checkTemplateHierarchy, checkTemplateSlugs, collectionRouteWithId, readLegacyTemplateSlugs, readTemplateIndustries, readCollectionIds, readCollectionSlugs, readTemplateIds, readTemplateSeo, readTemplateSlugs } from "./template-slugs-check.mjs";
import { checkHiddenTemplates, checkTemplateIndustries, checkLinkGraph } from "./site-links-check.mjs";
import { checkTemplateIndex } from "./template-index.mjs";
import { checkTrails } from "./site-trail-check.mjs";
import { checkSplatRules } from "./redirect-rules.mjs";

const out = resolve(process.argv[2] ?? "dist-site");
const LANG = { "": "pt-BR", en: "en", es: "es" };
const files = [];
const walk = (dir) => readdirSync(dir).forEach((name) => {
  const path = join(dir, name);
  if (statSync(path).isDirectory()) { if (name !== "assets") walk(path); } else if (name.endsWith(".html")) files.push(path);
});
walk(out);

const errors = [], warnings = [];
const fail = (file, message) => errors.push(`${file}: ${message}`);
const warn = (file, message) => warnings.push(`${file}: ${message}`);
const pages = new Map(); // url -> { file, alternates }
const outgoing = new Map(); // rota -> links internos da página
const links = []; // [arquivo, href interno]
const templateIds = readTemplateIds();
const idSet = new Set(templateIds);
const collectionIds = readCollectionIds();
// Página de template e ficha de componente: endereço do item, fora a lista e as coleções.
const isTemplatePage = (route) => /^(?:\/(?:en|es))?\/(?:templates|plantillas)\/[^/]+\/[^/]+$/.test(route);
const isFamilyPage = (route) => /^(?:\/(?:en|es))?\/(?:componentes|components)\/[^/]+$/.test(route);
const titles = new Map();
const attr = (html, re) => re.exec(html)?.[1];

for (const path of files) {
  const file = relative(out, path);
  if (file === "404.html" || file === "block-preview.html") continue;
  const html = readFileSync(path, "utf8");
  const route = file === "index.html" ? "/" : `/${file.replace(/\.html$/, "")}`;
  const url = SITE + route;
  const title = attr(html, /<title>([^<]*)<\/title>/);
  const description = attr(html, /<meta name="description" content="([^"]*)"/);
  const canonical = attr(html, /<link rel="canonical" href="([^"]*)"/);
  const lang = attr(html, /<html lang="([^"]*)"/);
  const expectedLang = LANG[route.split("/")[1] === "en" || route.split("/")[1] === "es" ? route.split("/")[1] : ""];
  // Caminho de fonte do servidor de desenvolvimento (/src/...) não existe no ar: dá 404.
  for (const [, attr, value] of html.matchAll(/\b(src|href|srcset|poster)="(\/src\/[^"]*)"/g)) fail(file, `${attr}="${value}" aponta para o código-fonte e dá 404 no ar`);
  if (!title) fail(file, "sem <title>");
  else if (/[—–]/.test(title)) fail(file, `título com travessão: ${title}`);
  else titles.set(`${lang} ${title}`, [...(titles.get(`${lang} ${title}`) ?? []), file]);
  // Endereço que termina em código interno (-01) ou carrega o id do template não é endereço de busca.
  const last = route.split("/").pop();
  if (/-\d\d$/.test(last) || idSet.has(last)) fail(file, `endereço indexável com código interno: ${route}`);
  if (collectionRouteWithId(route, collectionIds)) fail(file, `endereço de coleção com o id em inglês, sem o slug do idioma: ${route}`);
  const shown = (description ?? "").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
  if ((isTemplatePage(route) || isFamilyPage(route)) && description && (shown.length < 70 || shown.length > 160)) fail(file, `descrição com ${shown.length} caracteres (template e ficha: 70 a 160): ${shown}`);
  const own = [];
  for (const [, href] of html.matchAll(/<a [^>]*href="(\/[^"#?]*)/g)) { const to = href.replace(/\/+$/, "") || "/"; links.push([file, to]); own.push(to); }
  outgoing.set(route, own);
  if (!description) fail(file, "sem meta description");
  else if (description.length < 25) fail(file, `descrição com ${description.length} caracteres: ${description}`);
  else if (description.length < 50 || description.length > 200) warn(file, `descrição com ${description.length} caracteres (o Google mostra de 50 a ~160)`);
  if (canonical !== url) fail(file, `canonical ${canonical} devia ser ${url}`);
  if (lang !== expectedLang) fail(file, `<html lang="${lang}"> devia ser ${expectedLang}`);
  // Cada página tem o seu cartão (scripts/site-og-cards.mjs); a imagem citada tem de existir no build.
  const ogImage = attr(html, /<meta property="og:image" content="([^"]*)"/);
  if (!ogImage) fail(file, "sem og:image");
  else if (!ogImage.startsWith(`${SITE}/og/`)) fail(file, `og:image genérica (${ogImage}): a página não ganhou cartão próprio`);
  else if (!existsSync(join(out, ogImage.slice(SITE.length)))) fail(file, `og:image ${ogImage} não existe no build`);
  if (!/<div data-static[^>]*>[\s\S]*<h1>/.test(html)) fail(file, "sem texto estático com <h1> para robô sem JS");
  for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(json); } catch (error) { fail(file, `JSON-LD inválido: ${error.message}`); }
  }
  const alternates = Object.fromEntries([...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1], m[2]]));
  for (const lang of ["pt-BR", "en", "es", "x-default"]) if (!alternates[lang]) fail(file, `sem hreflang ${lang}`);
  if (alternates[lang] !== url) fail(file, `hreflang ${lang} não aponta para a própria página`);
  pages.set(url, { file, alternates, og: ogImage });
}
for (const { file, alternates } of pages.values()) {
  for (const [lang, href] of Object.entries(alternates)) {
    const other = pages.get(href);
    if (!other) { fail(file, `hreflang ${lang} aponta para ${href}, que não existe no build`); continue; }
    const back = Object.values(other.alternates);
    if (!back.includes(SITE + (file === "index.html" ? "/" : `/${file.replace(/\.html$/, "")}`))) fail(file, `hreflang ${lang} sem volta em ${other.file}`);
  }
}
for (const [title, list] of titles) if (list.length > 1) fail(list.join(", "), `título repetido no mesmo idioma: ${title}`);

const sitemap = readFileSync(join(out, "sitemap.xml"), "utf8");
const listed = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
for (const [url, { file }] of pages) if (!listed.has(url)) fail(file, "fora do sitemap.xml");
for (const url of listed) if (!pages.has(url)) fail("sitemap.xml", `${url} não existe no build`);
const robots = readFileSync(join(out, "robots.txt"), "utf8");
// Cada página com imagem de compartilhar leva a mesma imagem no sitemap de imagens, e o arquivo existe.
let sitemapImages = 0;
for (const m of sitemap.matchAll(/<url><loc>([^<]+)<\/loc>.*?<\/url>/g)) {
  const block = m[0];
  const image = block.match(/<image:loc>([^<]+)<\/image:loc>/)?.[1];
  const og = pages.get(m[1])?.og;
  if (!image) { if (og && og.startsWith(`${SITE}/og/`)) fail("sitemap.xml", `${m[1]} sem a imagem de compartilhar no sitemap de imagens`); continue; }
  if (og && image !== og) fail("sitemap.xml", `${m[1]}: imagem do sitemap (${image}) difere do og:image (${og})`);
  if (!image.startsWith(`${SITE}/og/`) || !existsSync(join(out, image.slice(SITE.length)))) fail("sitemap.xml", `${image} não existe no build`);
  sitemapImages++;
}
if (!robots.includes(`Sitemap: ${SITE}/sitemap.xml`)) fail("robots.txt", "não aponta o sitemap");
if (/Disallow:\s*\/\s*$/m.test(robots)) fail("robots.txt", "bloqueia o site inteiro");
for (const name of ["og.png", "llms.txt", "_headers", `${INDEXNOW_KEY}.txt`]) if (!existsSync(join(out, name))) fail(name, "não existe no build");
// Todo 301 (e o 302 de template fora da vitrine) cai numa página que existe, e nenhum tira do ar uma página do sitemap.
const redirectLines = readFileSync(join(out, "_redirects"), "utf8").split("\n").filter(Boolean).map((line) => line.split(/\s+/));
// Limite do Cloudflare Pages: 2.000 regras fixas e 100 com * ou :placeholder; o que passa é ignorado em silêncio.
const dynamicRules = redirectLines.filter(([from]) => from.includes("*") || from.includes(":")).length;
if (redirectLines.length - dynamicRules > 2000) fail("_redirects", `${redirectLines.length - dynamicRules} regras fixas; o Cloudflare Pages lê só 2.000`);
if (dynamicRules > 100) fail("_redirects", `${dynamicRules} regras dinâmicas; o Cloudflare Pages lê só 100`);
const redirectFrom = new Map(redirectLines.filter(([from]) => !from.includes("*")).map(([from, to]) => [from, to]));
const exists = (to) => (to.endsWith(".md") ? existsSync(join(out, to)) : pages.has(SITE + to));
// Regra com :splat só na forma A/* B/:splat, depois das linhas fixas, e sem corrente possível (redirect-rules.mjs).
for (const problem of checkSplatRules(redirectLines, new Set([...pages.keys()].map((url) => url.slice(SITE.length) || "/")))) fail("_redirects", problem);
for (const [from, to] of redirectLines) {
  if (to.includes(":splat")) continue;
  if (!exists(to)) fail("_redirects", `${from} vai para ${to}, que não existe no build`);
  if (redirectFrom.has(to)) fail("_redirects", `corrente: ${from} → ${to} → ${redirectFrom.get(to)}; aponte direto para o destino final`);
  if (from.includes("*")) continue;
  if (pages.has(SITE + from)) fail("_redirects", `${from} é página do sitemap e está sendo redirecionada`);
}
// Link interno para endereço que redireciona custa um 301 a cada clique e a cada robô.
const linked = new Map();
for (const [file, href] of links) if (redirectFrom.has(href) && !linked.has(href)) linked.set(href, file);
for (const [href, file] of linked) fail(file, `link interno para ${href}, que redireciona para ${redirectFrom.get(href)}`);
// Link interno quebrado, página órfã e página a mais de 3 cliques da home (site-links-check.mjs).
const routes = new Set([...pages.keys()].map((url) => url.slice(SITE.length) || "/"));
for (const problem of checkLinkGraph({ routes, outgoing, redirects: redirectFrom, fileExists: (path) => existsSync(join(out, decodeURIComponent(path))) })) fail(problem.file ?? "links", problem.message);
// Todo template do catálogo tem indústria, e o índice leve do site bate com o catálogo e o CHANGELOG.
for (const problem of checkTemplateIndustries(templateIds)) fail("templateIndustries.json", problem);
// Template fora da vitrine: sem página, sitemap nem llms.txt, e o endereço com 302 para a indústria.
for (const problem of checkHiddenTemplates({ slugs: readTemplateSlugs(), redirects: redirectLines, routes, llms: readFileSync(join(out, "llms.txt"), "utf8") })) fail("templateIndustries.json", problem);
for (const problem of checkTemplateIndex()) fail("templateIndex.json", problem);
// O mapa de endereços dos templates: slug nos três idiomas, sem colisão, sem número e na língua de cada idioma.
for (const problem of checkTemplateSlugs(readTemplateSlugs(), templateIds, readTemplateSeo())) fail("templateSlugs.json", problem);
// Tela com slug e indústria (o endereço é /templates/<indústria>/<tela>), sem o slug de indústria no endereço solto.
for (const problem of checkTemplateHierarchy({ slugs: readTemplateSlugs(), ids: templateIds, industries: readTemplateIndustries(), legacy: readLegacyTemplateSlugs() })) fail("templateIndustries.json", problem);
// O mapa de endereços das coleções, com as mesmas regras, e nenhum link interno para o endereço com o id.
for (const problem of checkCollectionSlugs(readCollectionSlugs(), collectionIds)) fail("collectionSlugs.json", problem);
for (const [file, href] of links) if (collectionRouteWithId(href, collectionIds)) fail(file, `link interno para coleção pelo id: ${href}`);
// Trilha visível, BreadcrumbList, endereço, nome e <h1> contam a mesma hierarquia (site-trail-check.mjs).
const trails = checkTrails(out);
for (const problem of trails.problems) fail("trilha", problem);

// O refy.design tira nota máxima na auditoria do próprio refy: tokens 100 e acessibilidade 100,
// lidos do build como o refy_audit lê o site no ar (site-self-audit.mjs).
const { selfAudit, belowMax } = await import("./site-self-audit.mjs");
for (const problem of belowMax(await selfAudit(out))) fail("auditoria da home", problem);

if (warnings.length) console.warn(`seo-check: ${warnings.length} aviso(s), sem reprovar\n${warnings.join("\n")}`);
if (errors.length) {
  console.error(`seo-check: ${errors.length} problema(s)\n${errors.slice(0, 50).join("\n")}`);
  process.exit(1);
}
console.log(`seo-check: ${pages.size} páginas indexáveis, ${listed.size} no sitemap (${sitemapImages} com imagem), ${redirectLines.length} redirecionamentos com destino, hreflang recíproco, JSON-LD válido, ${trails.pages} trilhas iguais ao endereço`);
