// Depois do build do site: uma página HTML por rota e por idioma (português na raiz, /en e /es),
// com título, descrição, canonical, hreflang, Open Graph e JSON-LD próprios, mais robots.txt,
// sitemap.xml com as versões de idioma, llms.txt, llms-full.txt, 404.html, _redirects e _headers.
// Por quê: o site é SPA e o HTML servido era só <div id="root">. Robôs de IA não rodam JS
// e liam página vazia; toda rota tinha a mesma descrição. O texto estático fica dentro do
// #root, oculto na tela e trocado pelo React no primeiro render, então quem tem JS não vê
// diferença e quem não tem lê o conteúdo.
// Uso: node scripts/site-seo.mjs <pasta-do-build>   (ex.: dist-site)
import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { createServer } from "vite";
import { renderToStaticMarkup as render } from "react-dom/server";
import { INDEXNOW_KEY, SITE } from "./seo-config.mjs";
import { badgeSvg } from "../tools/refy-agent/audit.mjs";

const out = resolve(process.argv[2] ?? "dist-site");
if (!existsSync(join(out, "index.html"))) throw Error(`${out}/index.html não existe; rode o build do site antes.`);
const template = readFileSync(join(out, "index.html"), "utf8");
if (template.includes("data-static")) throw Error("index.html já passou por este script; rode o build do site de novo.");

// Cada idioma carrega os módulos num servidor próprio: texto de nível de módulo (templates, coleções)
// nasce no idioma que initLocale definiu antes do primeiro import.
const LOCALES = ["pt", "en", "es"];
const HTML_LANG = { pt: "pt-BR", en: "en", es: "es" };
const OG_LOCALE = { pt: "pt_BR", en: "en_US", es: "es_ES" };
async function load(locale) {
  const vite = await createServer({
    configFile: false, root: process.cwd(), logLevel: "error", appType: "custom",
    server: { middlewareMode: true, hmr: false }, optimizeDeps: { noDiscovery: true, include: [] },
    esbuild: { jsx: "automatic" },
  });
  try {
    const i18n = await vite.ssrLoadModule("/src/pages/RefySitePage/i18n.tsx");
    i18n.initLocale(locale);
    await i18n.loadLocaleText(locale);
    const { componentCatalog: catalog } = await vite.ssrLoadModule("/src/pages/PlaygroundPage/catalog.ts");
    const { blockRegistry: blocks } = await vite.ssrLoadModule("/src/pages/PlaygroundPage/blockRegistry.tsx");
    const { collectionDefinitions: collections } = await vite.ssrLoadModule("/src/pages/PlaygroundPage/collections.ts");
    const { homeSeo } = await vite.ssrLoadModule("/src/pages/RefySitePage/seo.ts");
    const docs = await vite.ssrLoadModule("/src/pages/RefySitePage/SiteDocs.tsx");
    const project = await vite.ssrLoadModule("/src/pages/RefySitePage/SiteProject.tsx");
    const ai = await vite.ssrLoadModule("/src/pages/RefySitePage/SiteAI.tsx");
    const blog = await vite.ssrLoadModule("/src/pages/RefySitePage/SiteBlog.tsx");
    const { familySlug, familyIdSlug } = await vite.ssrLoadModule("/src/pages/RefySitePage/SiteCatalog.tsx");
    const slugs = await vite.ssrLoadModule("/src/pages/RefySitePage/templateSlugs.ts");
    const templateSeo = await vite.ssrLoadModule("/src/pages/RefySitePage/templateSeo.ts");
    const industries = await vite.ssrLoadModule("/src/pages/RefySitePage/templateIndustries.ts");
    const templateIndex = await vite.ssrLoadModule("/src/pages/RefySitePage/templateIndex.ts");
    const collectionSlugs = await vite.ssrLoadModule("/src/pages/RefySitePage/collectionSlugs.ts");
    const themes = await vite.ssrLoadModule("/src/pages/RefySitePage/themeEntries.ts");
    // Citação de componente com link para a ficha: a mesma função do navegador (FamilyLinks.tsx). As
    // versões a aplicam dentro do próprio corpo, por familyLinksHost, que precisa do pedaço já baixado.
    const { linkFamilies } = await vite.ssrLoadModule("/src/pages/RefySitePage/FamilyLinks.tsx");
    await (await vite.ssrLoadModule("/src/pages/RefySitePage/familyLinksHost.tsx")).loadFamilyLinks();
    // A Instalação mostra Web ou Mobile na tela; o HTML estático leva os dois.
    docs.renderAllPlatforms(true);
    // O texto das versões baixa sob demanda no navegador; aqui ele entra antes de renderizar.
    await project.loadReleaseNotes();
    await docs.loadMotionDocs();
    await docs.loadNativeComponents();
    // O corpo dos Fundamentos também baixa sob demanda no navegador.
    await docs.loadFoundations();
    await docs.loadPatterns();
    return {
      catalog, blocks, collections, docs, project, ai, blog, familySlug, familyIdSlug, slugs, templateSeo, industries, templateIndex, collectionSlugs, themes, localePath: i18n.localePath, pageHasOwnText: i18n.pageHasOwnText, home: homeSeo[locale], tr: (text) => i18n.translate(locale, text),
      projectHtml: Object.fromEntries(project.projectTopics.map((t) => [t, render(project.projectBody(locale, t))])),
      docHtml: Object.fromEntries(docs.docTopics.map((t) => [t, render(linkFamilies(docs.localizedDocPages[locale][t].body))])),
      aiHtml: Object.fromEntries(ai.aiTopics.map((t) => [t, render(linkFamilies(ai.localizedAiPages[locale][t].body))])),
      blogHtml: Object.fromEntries(blog.blogTopics.map((t) => [t, render(linkFamilies(blog.localizedBlogPosts[locale][t].body))])),
    };
  } finally {
    await vite.close();
  }
}

const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const cells = (row) => [...row.matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/g)].map((m) => m[1].replace(/<[^>]+>/g, "").replace(/\|/g, "\\|").trim());
// HTML renderizado da página → Markdown legível (as .md por página e o llms-full.txt): tabela, cartão de próxima página, link e código.
const fence = (code, lang = "", label = "") => `\n\n${label ? `${label}\n\n` : ""}\`\`\`${lang}\n${code.replace(/<[^>]+>/g, "")}\n\`\`\`\n\n`;
const text = (html) => html
  .replace(/<span class="_label_[^"]*">([^<]*)<\/span>(?:<span class="_language_[^"]*">([^<]*)<\/span>)?[\s\S]*?<pre[^>]*>([\s\S]*?)<\/pre>/g, (_, label, lang, c) => fence(c, lang, label))
  .replace(/<span class="_language_[^"]*">([^<]*)<\/span>[\s\S]*?<pre[^>]*>([\s\S]*?)<\/pre>/g, (_, lang, c) => fence(c, lang))
  .replace(/<pre[^>]*>([\s\S]*?)<\/pre>/g, (_, c) => fence(c))
  .replace(/<table[^>]*>([\s\S]*?)<\/table>/g, (_, t) => {
    const rows = [...t.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map((m) => cells(m[1]));
    if (!rows.length) return "";
    return `\n\n${rows.map((r, i) => `| ${r.join(" | ")} |${i === 0 ? `\n|${r.map(() => " --- |").join("")}` : ""}`).join("\n")}\n\n`;
  })
  .replace(/<a [^>]*href="([^"]+)"[^>]*>\s*<span[^>]*>\s*<span[^>]*>([\s\S]*?)<\/span>\s*<span[^>]*>([\s\S]*?)<\/span>\s*<\/span>[\s\S]*?<\/a>/g, "\n- [$2]($1): $3\n")
  .replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g, (_, href, label) => `[${label.replace(/<[^>]+>/g, "")}](${href})`)
  .replace(/<code[^>]*>([\s\S]*?)<\/code>/g, "`$1`")
  .replace(/<h2[^>]*>/g, "\n\n## ").replace(/<h3[^>]*>/g, "\n\n### ").replace(/<li[^>]*>/g, "\n- ").replace(/<\/(p|h2|h3|ul|ol)>/g, "\n")
  .replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, "&")
  .replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
// Descrição de busca da ficha entre 70 e 160 caracteres: as primeiras frases da documentação (cortadas
// em ponto, dois-pontos ou ponto e vírgula) até passar de 70, e o convite do site. A frase que não
// cabe inteira corta na última vírgula ou palavra que cabe. O texto inteiro continua no corpo da página.
const fitDescription = (summary, suffix, min = 70, max = 160) => {
  const room = max - suffix.length - 2;
  const shorten = (piece, limit) => {
    if (piece.length <= limit) return piece;
    // Mesma regra da frase do cartão: vírgula logo depois de "e" abre aposto ("sempre à vista e, na tela
    // estreita"), e cortar ali deixa a oração pela metade.
    const cut = piece.slice(0, limit);
    const end = (w) => w.toLowerCase().replace(/[,;:(]$/, "");
    for (let at = cut.lastIndexOf(", "); at > limit / 2; at = cut.lastIndexOf(", ", at - 1)) {
      const left = cut.slice(0, at);
      if (!left.split(", ").some((seg) => LINKING.has(end(seg.split(" ").at(-1))))) return left;
    }
    const join = Math.max(-1, ...[...cut.matchAll(/\s(?:e|and|y|como|tipo|like|such as|as in|as on)[\s,]/g)].map((m) => m.index));
    const words = (join > 30 ? cut.slice(0, join) : cut.slice(0, cut.lastIndexOf(" "))).split(" ");
    while (words.length > 4 && LINKING.has(end(words.at(-1)))) words.pop();
    return words.join(" ").replace(/[,;:]$/, "");
  };
  let text = "";
  for (const part of summary.split(/(?<=[.;:])\s+/)) {
    const piece = part.replace(/[.;:,]\s*$/, "");
    const limit = room - (text ? text.length + 2 : 0);
    if (limit < 20) break;
    const next = shorten(piece, limit);
    text = text ? `${text}. ${next.charAt(0).toUpperCase()}${next.slice(1)}` : next;
    if (text.length + suffix.length + 2 >= min) break;
  }
  return `${text}. ${suffix}`;
};
// Frase do cartão: no celular ela tem ~26 letras por linha e três linhas. Fica a primeira frase e, se
// ela passar de 88 caracteres, a oração até o ponto e vírgula ou dois-pontos; sem eles, até a vírgula
// que não abre aposto nem deixa parêntese aberto. "Para seleção exclusiva" sozinho dizia o contrário do ToggleGroup.
// Reticências não entram: site-og-cards.mjs recusa frase acima de 90.
// Palavra de ligação não fecha frase: o corte no espaço recua até a última palavra que carrega sentido.
const LINKING = new Set("a o as os um uma de do da dos das e com para por em no na nos nas que ao à se sem the an of to for with and or in on by at from el la los las un una del al con por y en sin que su sus that which num numa nuns numas pelo pela pelos pelas dum duma aos às sobre entre como tipo até cada such like as".split(" "));
const cardLine = (text = "") => {
  const first = text.split(/(?<=[.!?])\s+/)[0].trim();
  if (first.length <= 90) return first;
  const cut = first.slice(0, 88);
  const end = (w) => w.toLowerCase().replace(/[,;:(]$/, "");
  const tidy = (words) => { while (words.length > 4 && LINKING.has(end(words.at(-1)))) words.pop(); return words.join(" ").replace(/[,;:]$/, ""); };
  const open = (s) => (s.match(/\(/g) ?? []).length > (s.match(/\)/g) ?? []).length;
  const clause = Math.max(cut.lastIndexOf("; "), cut.lastIndexOf(": "));
  if (clause > 30 && !open(cut.slice(0, clause))) return `${cut.slice(0, clause)}.`;
  for (let at = cut.lastIndexOf(", "); at > 30; at = cut.lastIndexOf(", ", at - 1)) {
    const left = cut.slice(0, at);
    if (open(left) || left.split(", ").slice(0, -1).some((seg) => LINKING.has(end(seg.split(" ").at(-1))))) continue;
    return `${tidy(left.split(" "))}.`;
  }
  // Sem oração nem vírgula, o corte recua até antes do último "e", "como" ou "tipo": cortar na palavra
  // perdia a última de um nome ("tipo Figma e Google" no lugar de "Google Docs").
  const join = Math.max(-1, ...[...cut.matchAll(/\s(?:e|and|y|como|tipo|like|such as|as in|as on|antes|before)[\s,]/g)].map((m) => m.index));
  const word = join > 30 ? cut.slice(0, join) : cut.slice(0, cut.lastIndexOf(" "));
  const paren = word.lastIndexOf(" (");
  const base = open(word) && paren > 20 ? word.slice(0, paren) : word;
  return `${tidy(base.split(" "))}.`;
};
const aiDoc = (id) => {
  const file = `ai/components/${id}.json`;
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
};
const REPO = "https://github.com/viniciuscoimbra/refy-design";
// Slug solto de cada tela em /templates/<slug>, como esteve no ar até 12/2026: só para os 301.
const legacySlugs = JSON.parse(readFileSync("scripts/template-legacy-slugs.json", "utf8"));
const native = new Set(JSON.parse(readFileSync("src/pages/RefySitePage/nativeComponents.json", "utf8")));
const author = { "@type": "Person", name: "Vinícius Coimbra", url: "https://github.com/viniciuscoimbra" };
/** Endereço no idioma, com o caminho na língua dele (i18n.tsx: localePath). Definido no primeiro load. */
let at;
/** Endereço antigo (até 09/11): caminho em português com o prefixo do idioma. Só para os 301. */
const oldAt = (locale, path) => (locale === "pt" ? path : `/${locale}${path === "/" ? "" : path}`);
const prefixLinks = (html, locale) => html.replace(/href="\/(?!\/)([^"]*)"/g, (all, rest) => {
  const [path, tail = ""] = rest.split(/(?=[?#])/);
  return /\.[a-z0-9]+$/i.test(path) ? all : `href="${at(locale, "/" + path)}${tail}"`;
});

// Texto fixo das páginas estáticas que não vem de módulo do site.
const W = {
  pt: { mobileYes: "Também em @refy-design/mobile, com as mesmas props.", mobileNo: "Só web: ainda não existe em @refy-design/mobile.", start: "Início", components: "Componentes", templates: "Templates", themes: "Temas", ai: "Para IAs", collections: "Coleções", others: "Outras páginas", when: "Quando usar", avoid: "Quando evitar", keyboard: "Teclado", props: "Propriedades de", example: "Exemplo", charts: "Gráficos D3", typography: "Tipografia", nav: "Site", more: "Exemplos, propriedades e código no Refy.", inCollection: "Componentes do Refy nesta coleção.",
    componentsDesc: (n) => `${n} famílias de componentes do Refy, de átomos a organismos, com API, exemplos e código.`,
    templatesDesc: (n) => `${n} telas inteiras prontas para uma finalidade, montadas só com componentes do Refy.`,
    chartsDesc: "Gráficos D3 do Refy com eixos, legenda, tooltip, zoom e streaming, lidos do tema.",
    themesDesc: "Temas prontos do Refy, cada um na tela onde se mostra melhor. Cada tema é um arquivo que muda cor, fonte, cantos e sombra da interface inteira.",
    createThemeDesc: "Editor de tema do Refy: comece de uma cor, ajuste cor, fonte, forma, espaço e movimento e exporte um arquivo com claro e escuro.", createTheme: "Criar tema",
    typographyDesc: "Escala tipográfica do tema Refy aplicada a títulos, texto e código.",
    aiDesc: "Catálogo, contratos e CLI que agentes de código consultam antes de montar uma tela com o Refy.",
    mdNote: "Cada página tem uma versão em Markdown no mesmo endereço terminado em .md; o llms.txt lista as páginas por intenção.",
    playgroundDesc: "Escolha um componente, troque tema e propriedades e copie o código.",
    docsDesc: "Instalação, fundamentos, padrões, guias por tarefa e referência do Refy, na ordem da barra lateral.",
    collectionsDesc: (n) => `As ${n} coleções do Refy: os componentes agrupados pelo tipo de produto que eles ajudam a montar.`,
    categories: "Categorias", categoriesDesc: "Templates React por indústria: social, mobilidade, saúde, finanças, imóveis, viagem, delivery, e-commerce, educação e SaaS, com o código aberto do Refy.", categoriesIntro: (t, i) => `${t} telas em ${i} indústrias. Cada indústria tem a própria página, com todas as telas dela prontas para trocar o tema e copiar o código.`, screens: (n) => (n === 1 ? "1 tela" : `${n} telas`), otherIndustries: "Outras categorias", industryLabel: "Indústria", trail: "Trilha", related: (name) => `Mais telas de ${name}`, previous: "Anterior", next: "Próxima", fresh: "Novos", featured: "Categorias em destaque", usedIn: "Aparece nas telas", usedInText: "Templates que usam este componente, cada um com a tela inteira para mexer e copiar o código.", themeList: "Temas do Refy", themeEditor: "O editor de temas, na mesma página, começa de um tema ou de uma cor e exporta o arquivo do tema.", brand: "Criar o tema da sua marca", file: "Tema por arquivo", allCategories: "Todas as categorias",
    homeFacts: (c, b) => `Biblioteca React e TypeScript sob licença Apache 2.0, com ${c} famílias de componentes organizadas em átomos, moléculas e organismos, ${b} templates e pacote nativo para celular.`,
    family: (label, level) => `${label}: componente do Refy (${level}).`,
    headline: (label) => `${label}, componente do Refy`,
    notFound: "Página não encontrada", notFoundDesc: "Este endereço não existe no refy.design.", back: "Voltar ao início" },
  en: { mobileYes: "Also in @refy-design/mobile, with the same props.", mobileNo: "Web only: not in @refy-design/mobile yet.", start: "Home", components: "Components", templates: "Templates", themes: "Themes", ai: "For AI", collections: "Collections", others: "Other pages", when: "When to use", avoid: "When to avoid", keyboard: "Keyboard", props: "Props of", example: "Example", charts: "D3 charts", typography: "Typography", nav: "Site", more: "Examples, props and code in Refy.", inCollection: "Refy components in this collection.",
    componentsDesc: (n) => `${n} Refy component families, from atoms to organisms, with API, examples and code.`,
    templatesDesc: (n) => `${n} full screens ready for one purpose, built only with Refy components.`,
    chartsDesc: "refy D3 charts with axes, legend, tooltip, zoom and streaming, read from the theme.",
    themesDesc: "Ready-made Refy themes, each on the screen where it looks its best. Each theme is one file that changes color, font, corners and shadow across the whole interface.",
    createThemeDesc: "The Refy theme editor: start from a color, adjust color, font, shape, spacing and motion, and export one file with light and dark.", createTheme: "Create a theme",
    typographyDesc: "The Refy theme type scale applied to headings, text and code.",
    aiDesc: "Catalog, contracts and CLI that coding agents check before they build a screen with Refy.",
    mdNote: "Every page has a Markdown version at the same address ending in .md; llms.txt lists the pages by intent.",
    playgroundDesc: "Pick a component, change theme and props, and copy the code.",
    docsDesc: "Installation, foundations, patterns, task guides and reference for Refy, in sidebar order.",
    collectionsDesc: (n) => `The ${n} Refy collections: components grouped by the kind of product they help build.`,
    categories: "Categories", categoriesDesc: "React templates by industry: social, mobility, healthcare, finance, real estate, travel, food delivery, ecommerce, education and SaaS, with open Refy code.", categoriesIntro: (t, i) => `${t} screens in ${i} industries. Each industry has its own page, with all of its screens ready to change the theme and copy the code.`, screens: (n) => (n === 1 ? "1 screen" : `${n} screens`), otherIndustries: "Other categories", industryLabel: "Industry", trail: "Breadcrumb", related: (name) => `More ${name} screens`, previous: "Previous", next: "Next", fresh: "New", featured: "Featured categories", usedIn: "Used in these screens", usedInText: "Templates that use this component, each one a whole screen to change and copy the code.", themeList: "Refy themes", themeEditor: "The theme editor, on the same page, starts from a theme or a color and exports the theme file.", brand: "Create your brand theme", file: "Theme by file", allCategories: "All categories",
    homeFacts: (c, b) => `React and TypeScript library under the Apache 2.0 license, with ${c} component families organized as atoms, molecules and organisms, ${b} templates and a native package for mobile.`,
    family: (label, level) => `${label}: Refy component (${level}).`,
    headline: (label) => `${label}, a Refy component`,
    notFound: "Page not found", notFoundDesc: "This address does not exist on refy.design.", back: "Back to home" },
  es: { mobileYes: "También en @refy-design/mobile, con las mismas props.", mobileNo: "Solo web: todavía no existe en @refy-design/mobile.", start: "Inicio", components: "Componentes", templates: "Plantillas", themes: "Temas", ai: "Para IAs", collections: "Colecciones", others: "Otras páginas", when: "Cuándo usarlo", avoid: "Cuándo evitarlo", keyboard: "Teclado", props: "Propiedades de", example: "Ejemplo", charts: "Gráficos D3", typography: "Tipografía", nav: "Sitio", more: "Ejemplos, propiedades y código en Refy.", inCollection: "Componentes de Refy en esta colección.",
    componentsDesc: (n) => `${n} familias de componentes de Refy, de átomos a organismos, con API, ejemplos y código.`,
    templatesDesc: (n) => `${n} pantallas completas listas para una finalidad, hechas solo con componentes de Refy.`,
    chartsDesc: "Gráficos D3 de Refy con ejes, leyenda, tooltip, zoom y streaming, leídos del tema.",
    themesDesc: "Temas listos de Refy, cada uno en la pantalla donde mejor se ve. Cada tema es un archivo que cambia color, fuente, esquinas y sombra de toda la interfaz.",
    createThemeDesc: "El editor de temas de Refy: empieza con un color, ajusta color, fuente, forma, espacio y movimiento, y exporta un archivo con claro y oscuro.", createTheme: "Crear tema",
    typographyDesc: "Escala tipográfica del tema Refy aplicada a títulos, texto y código.",
    aiDesc: "Catálogo, contratos y CLI que los agentes de código consultan antes de montar una pantalla con Refy.",
    mdNote: "Cada página tiene una versión en Markdown en la misma dirección terminada en .md; llms.txt lista las páginas por intención.",
    playgroundDesc: "Elige un componente, cambia tema y propiedades y copia el código.",
    docsDesc: "Instalación, fundamentos, patrones, guías por tarea y referencia de Refy, en el orden de la barra lateral.",
    collectionsDesc: (n) => `Las ${n} colecciones de Refy: los componentes agrupados por el tipo de producto que ayudan a montar.`,
    categories: "Categorías", categoriesDesc: "Plantillas React por industria: social, movilidad, salud, finanzas, inmobiliaria, viajes, delivery, ecommerce, educación y SaaS, con el código abierto de Refy.", categoriesIntro: (t, i) => `${t} pantallas en ${i} industrias. Cada industria tiene su propia página, con todas sus pantallas listas para cambiar el tema y copiar el código.`, screens: (n) => (n === 1 ? "1 pantalla" : `${n} pantallas`), otherIndustries: "Otras categorías", industryLabel: "Industria", trail: "Ruta", related: (name) => `Más pantallas de ${name}`, previous: "Anterior", next: "Siguiente", fresh: "Nuevas", featured: "Categorías destacadas", usedIn: "Aparece en estas pantallas", usedInText: "Plantillas que usan este componente, cada una una pantalla entera para cambiar y copiar el código.", themeList: "Temas de Refy", themeEditor: "El editor de temas, en la misma página, empieza de un tema o de un color y exporta el archivo del tema.", brand: "Crear el tema de tu marca", file: "Tema por archivo", allCategories: "Todas las categorías",
    homeFacts: (c, b) => `Biblioteca React y TypeScript con licencia Apache 2.0, con ${c} familias de componentes organizadas en átomos, moléculas y organismos, ${b} plantillas y paquete nativo para móvil.`,
    family: (label, level) => `${label}: componente de Refy (${level}).`,
    headline: (label) => `${label}, componente de Refy`,
    notFound: "Página no encontrada", notFoundDesc: "Esta dirección no existe en refy.design.", back: "Volver al inicio" },
};

// Texto do cartão de compartilhamento (scripts/site-og-cards.mjs). "built" vai nas páginas que mostram
// uma tela feita com o Refy; "about" nas que falam do Refy.
const C = {
  pt: { built: ["Feito com Refy", "Design system agêntico"], about: ["refy.design", "Design system agêntico"], hero: "Seu design, do seu jeito.", heroLine: "O agente de IA lê o catálogo do Refy, monta a tela e o MCP confere o código.", theme: "Tema", component: "Componente", template: "Template", collection: "Coleção", web: "Web", both: "Web e Mobile", level: { Átomos: "Átomo", Moléculas: "Molécula", Organismos: "Organismo" },
    themesLine: "Cada tema é um arquivo. Troque o arquivo e a interface inteira muda.",
    agent: { "account-home-01": ["Monte a tela inicial de um banco, com saldo, Pix e cartão.", "banco, saldo, Pix"], "dashboard-01": ["Monte um painel de projetos com as entregas da equipe.", "painel, projetos"], "checkout-01": ["Monte o checkout com cartão, Pix e o resumo do pedido.", "checkout, pagamento"] }, checked: "conferido",
    alt: { theme: (name, screen, file) => `Tema ${name} do Refy aplicado à tela ${screen}. Arquivo ${file}.`, template: (title, industry) => `Tela ${title}, template de ${industry} feito com o Refy.`, component: (label) => `Componente ${label} do Refy, como aparece na ficha.`, page: (title) => `A página ${title} do refy.design.`, agent: (screen) => `Um agente de IA pede uma tela, chama refy_search, refy_template e refy_validate e recebe a tela ${screen}, feita com o Refy.`, screens: (title) => `${title}: telas feitas com o Refy.`, themes: (names) => `Quatro temas do Refy, cada um um arquivo, vestindo telas diferentes: ${names.join(", ")}.`, pieces: () => "Quatro componentes do Refy como aparecem nas fichas: calendário, botões, caixa de seleção e nota em estrelas." }, themeTitle: (name, industry) => `${name}, tema para ${industry.toLowerCase()}`, themeDesc: (text) => `${text} Um arquivo veste todas as telas, no computador e no celular.`,
    components: () => "Átomos, moléculas e organismos para web e mobile. Código aberto.", templates: () => "Telas inteiras por finalidade, montadas só com componentes do Refy." },
  en: { built: ["Built with Refy", "Agentic design system"], about: ["refy.design", "Agentic design system"], hero: "Your design, your way.", heroLine: "Your AI agent reads the Refy catalog, builds the screen and the MCP checks the code.", theme: "Theme", component: "Component", template: "Template", collection: "Collection", web: "Web", both: "Web and Mobile", level: { Átomos: "Atom", Moléculas: "Molecule", Organismos: "Organism" },
    themesLine: "Each theme is one file. Change the file and the whole interface changes.",
    agent: { "account-home-01": ["Build a bank home screen with the balance, transfers and the card.", "bank, balance"], "dashboard-01": ["Build a project dashboard with the team's deliveries.", "dashboard, projects"], "checkout-01": ["Build a checkout with card payment and the order summary.", "checkout, payment"] }, checked: "checked",
    alt: { theme: (name, screen, file) => `refy ${name} theme applied to the ${screen} screen. File ${file}.`, template: (title, industry) => `${title} screen, a ${industry} template built with Refy.`, component: (label) => `refy ${label} component, as shown on its page.`, page: (title) => `The ${title} page on refy.design.`, agent: (screen) => `An AI agent asks for a screen, calls refy_search, refy_template and refy_validate, and gets the ${screen} screen built with Refy.`, screens: (title) => `${title}: screens built with Refy.`, themes: (names) => `Four Refy themes, each one a file, dressing different screens: ${names.join(", ")}.`, pieces: () => "Four Refy components as shown on their pages: calendar, buttons, checkbox and star rating." }, themeTitle: (name, industry) => `${name}, a theme for ${industry.toLowerCase()}`, themeDesc: (text) => `${text} One file dresses every screen, on desktop and on mobile.`,
    components: () => "Atoms, molecules and organisms for web and mobile. Open source.", templates: () => "Full screens by purpose, built only with Refy components." },
  es: { built: ["Hecho con Refy", "Design system agéntico"], about: ["refy.design", "Design system agéntico"], hero: "Tu diseño, a tu manera.", heroLine: "Tu agente de IA lee el catálogo de Refy, arma la pantalla y el MCP revisa el código.", theme: "Tema", component: "Componente", template: "Plantilla", collection: "Colección", web: "Web", both: "Web y Mobile", level: { Átomos: "Átomo", Moléculas: "Molécula", Organismos: "Organismo" },
    themesLine: "Cada tema es un archivo. Cambia el archivo y cambia toda la interfaz.",
    agent: { "account-home-01": ["Arma la pantalla de inicio de un banco, con saldo, transferencias y tarjeta.", "banco, saldo"], "dashboard-01": ["Arma un panel de proyectos con las entregas del equipo.", "panel, proyectos"], "checkout-01": ["Arma el checkout con tarjeta y el resumen del pedido.", "checkout, pago"] }, checked: "revisado",
    alt: { theme: (name, screen, file) => `Tema ${name} de Refy aplicado a la pantalla ${screen}. Archivo ${file}.`, template: (title, industry) => `Pantalla ${title}, plantilla de ${industry} hecha con Refy.`, component: (label) => `Componente ${label} de Refy, como aparece en su ficha.`, page: (title) => `La página ${title} de refy.design.`, agent: (screen) => `Un agente de IA pide una pantalla, llama a refy_search, refy_template y refy_validate y recibe la pantalla ${screen}, hecha con Refy.`, screens: (title) => `${title}: pantallas hechas con Refy.`, themes: (names) => `Cuatro temas de Refy, cada uno un archivo, vistiendo pantallas distintas: ${names.join(", ")}.`, pieces: () => "Cuatro componentes de Refy como aparecen en sus fichas: calendario, botones, casilla y valoración con estrellas." }, themeTitle: (name, industry) => `${name}, tema para ${industry.toLowerCase()}`, themeDesc: (text) => `${text} Un archivo viste todas las pantallas, en computadora y en móvil.`,
    components: () => "Átomos, moléculas y organismos para web y Mobile. Código abierto.", templates: () => "Pantallas completas por finalidad, hechas solo con componentes de Refy." },
};

// Texto das páginas de template. "Quando usar" vem da categoria do registro: diz o tipo de produto
// em que a tela entra, sem inventar nada que a tela não faz.
const T = {
  pt: {
    solves: "O que a tela resolve", when: "Quando usar", pieces: "Componentes usados", install: "Como instalar", code: "Trecho do código",
    installText: "Instale o pacote web do Refy e copie os arquivos do template para o seu projeto. Textos, dados e tema são seus para trocar.",
    mcpText: (id) => `Pelo MCP do Refy, peça à sua IA a ferramenta refy_template com o id ${id}: ela devolve os arquivos prontos. Pela linha de comando:`,
    codeNote: (file) => `Começo de ${file}, o componente principal. Os arquivos completos estão no refy_template e no repositório.`,
    piecesText: "Cada componente abaixo tem ficha própria, com propriedades, exemplos e acessibilidade.",
    use: {
      media: "Use em apps de música, podcast ou vídeo, onde a pessoa ouve, organiza e controla o que está tocando.",
      discovery: "Use em produtos de busca e escolha, como imóveis, viagens, transporte e saúde, onde a pessoa filtra, compara e decide.",
      store: "Use em loja virtual, delivery ou venda de serviços, do produto ao pagamento e ao acompanhamento do pedido.",
      education: "Use em plataforma de cursos, app de estudo ou treinamento interno, onde a pessoa segue aulas e vê o próprio progresso.",
      productivity: "Use em ferramentas de trabalho em equipe: tarefas, documentos, agenda e planejamento.",
      dashboards: "Use quando a tela resume números e estados para a pessoa acompanhar e agir: painéis, contas e acompanhamento pessoal.",
      operations: "Use em ferramentas internas e de engenharia, onde a equipe edita dados ou acompanha um processo em andamento.",
      conversation: "Use quando a pessoa conversa com outra pessoa, com a equipe ou com um assistente dentro do produto.",
      content: "Use em produtos de conteúdo e rede social: publicações, perfis, leitura e avisos de atividade.",
      account: "Use nas telas de conta: configuração inicial, preferências, pagamentos e documentos da pessoa.",
      access: "Use na entrada do produto: login, cadastro, recuperação de senha e verificação de identidade.",
      navigation: "Use como estrutura de um app com várias páginas, com menu lateral, topo e conta.",
    },
  },
  en: {
    solves: "What the screen does", when: "When to use it", pieces: "Components used", install: "How to install", code: "Code excerpt",
    installText: "Install the Refy web package and copy the template files into your project. Texts, data and theme are yours to change.",
    mcpText: (id) => `Through the Refy MCP server, ask your AI for the refy_template tool with the id ${id}: it returns the ready files. From the command line:`,
    codeNote: (file) => `Start of ${file}, the main component. The full files are in refy_template and in the repository.`,
    piecesText: "Each component below has its own page, with props, examples and accessibility.",
    use: {
      media: "Use it in music, podcast or video apps, where people listen, organize and control what is playing.",
      discovery: "Use it in search and choice products, such as real estate, travel, rides and health, where people filter, compare and decide.",
      store: "Use it in an online store, food delivery or service sales, from the product to payment and order tracking.",
      education: "Use it in a course platform, study app or internal training, where people follow lessons and see their progress.",
      productivity: "Use it in team work tools: tasks, documents, calendar and planning.",
      dashboards: "Use it when the screen sums up numbers and states for people to follow and act on: dashboards, accounts and personal tracking.",
      operations: "Use it in internal and engineering tools, where the team edits data or follows a running process.",
      conversation: "Use it when people talk to another person, to their team or to an assistant inside the product.",
      content: "Use it in content and social products: posts, profiles, reading and activity alerts.",
      account: "Use it on account screens: first setup, preferences, payments and personal documents.",
      access: "Use it at the product entrance: login, sign-up, password recovery and identity checks.",
      navigation: "Use it as the frame of an app with several pages, with a side menu, top bar and account.",
    },
  },
  es: {
    solves: "Qué resuelve la pantalla", when: "Cuándo usarla", pieces: "Componentes usados", install: "Cómo instalar", code: "Fragmento del código",
    installText: "Instala el paquete web de Refy y copia los archivos de la plantilla en tu proyecto. Textos, datos y tema son tuyos para cambiar.",
    mcpText: (id) => `Por el MCP de Refy, pide a tu IA la herramienta refy_template con el id ${id}: devuelve los archivos listos. Por la línea de comandos:`,
    codeNote: (file) => `Inicio de ${file}, el componente principal. Los archivos completos están en refy_template y en el repositorio.`,
    piecesText: "Cada componente de abajo tiene su propia ficha, con propiedades, ejemplos y accesibilidad.",
    use: {
      media: "Úsala en apps de música, podcast o video, donde la persona escucha, organiza y controla lo que suena.",
      discovery: "Úsala en productos de búsqueda y elección, como inmuebles, viajes, transporte y salud, donde la persona filtra, compara y decide.",
      store: "Úsala en tienda online, delivery o venta de servicios, del producto al pago y al seguimiento del pedido.",
      education: "Úsala en plataforma de cursos, app de estudio o capacitación interna, donde la persona sigue clases y ve su progreso.",
      productivity: "Úsala en herramientas de trabajo en equipo: tareas, documentos, agenda y planificación.",
      dashboards: "Úsala cuando la pantalla resume números y estados para seguir y actuar: paneles, cuentas y seguimiento personal.",
      operations: "Úsala en herramientas internas y de ingeniería, donde el equipo edita datos o sigue un proceso en curso.",
      conversation: "Úsala cuando la persona conversa con otra persona, con su equipo o con un asistente dentro del producto.",
      content: "Úsala en productos de contenido y red social: publicaciones, perfiles, lectura y avisos de actividad.",
      account: "Úsala en las pantallas de cuenta: configuración inicial, preferencias, pagos y documentos de la persona.",
      access: "Úsala en la entrada del producto: inicio de sesión, registro, recuperación de contraseña y verificación de identidad.",
      navigation: "Úsala como estructura de una app con varias páginas, con menú lateral, barra superior y cuenta.",
    },
  },
};
// Começo do componente principal do template: o arquivo que page.tsx importa.
const templateExcerpt = (files) => {
  const main = /import \{ (\w+) \} from '\.\/(\w+)'/.exec(files["page.tsx"] ?? "")?.[2];
  const file = main && files[`${main}.tsx`] ? `${main}.tsx` : Object.keys(files).find((name) => name.endsWith(".tsx") && name !== "page.tsx");
  if (!file) return null;
  return { file, code: files[file].split("\n").slice(0, 24).join("\n") };
};

const routes = [];
// Template fora da vitrine (hidden em templateIndustries.json): sem página, sitemap nem llms.txt, e o
// endereço dele vai para a página da indústria com 302, porque a tela volta quando o conteúdo chegar.
const temporary = [];
let pt; // dados em português, usados por llms.txt
for (const L of LOCALES) {
  const d = await load(L);
  if (L === "pt") pt = d;
  at = d.localePath;
  const w = W[L], tr = d.tr, { catalog, collections, docs, project, ai, blog } = d;
  const blocks = d.blocks.filter((b) => !d.industries.isHiddenTemplate(b.id));
  const fam = (id) => `/componentes/${d.familySlug(id)}`;
  const tpath = d.slugs.templatePath;
  // Indústria de cada template (templateIndustries.json): o segundo nível da trilha e das páginas
  // de categoria. Só indústria com template publicado ganha página.
  const ind = d.industries, tix = d.templateIndex;
  const ofIndustry = (key) => blocks.filter((b) => ind.templateIndustry[b.id] === key);
  const published = ind.industries.filter((i) => ofIndustry(i.key).length);
  const order = published.flatMap((i) => ofIndustry(i.key));
  // Endereço repete a trilha: /templates/<indústria> e /templates/<indústria>/<tela> (templateSlugs.ts).
  const ipath = (key) => `/templates/${key}`;
  const iname = (i) => i.name[L];
  const titleOf = new Map(blocks.map((b) => [b.id, b.title]));
  // Trilha visível do HTML estático: os mesmos níveis da BreadcrumbList, e o último é a página atual.
  const trailNav = (items) => `<nav aria-label="${w.trail}"><ol>${items.map(([label, path], i) => (i < items.length - 1 ? `<li><a href="${at(L, path)}">${esc(label)}</a></li>` : `<li aria-current="page">${esc(label)}</li>`)).join("")}</ol></nav>`;
  const itemList = (items) => ({ "@type": "ItemList", numberOfItems: items.length, itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, url: SITE + at(L, path) })) });
  const collection = (name, description, path, items) => ({ "@type": "CollectionPage", name, description, url: SITE + at(L, path), inLanguage: HTML_LANG[L], isPartOf: { "@id": `${SITE}/#website` }, mainEntity: itemList(items) });
  // Peça da composição (CardHeader, D3Chart) → família que tem a ficha.
  const memberFamily = new Map(catalog.map((c) => [c.id, c.id]));
  for (const c of catalog) for (const member of aiDoc(c.id).api ?? []) if (!memberFamily.has(member.name)) memberFamily.set(member.name, c.id);
  const link = (path, label) => `<li><a href="${at(L, path)}">${esc(label)}</a></li>`;
  const crumbs = (items) => ({
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE + at(L, path) })),
  });
  const article = (headline, description) => ({ "@type": "TechArticle", headline, description, inLanguage: HTML_LANG[L], author, isPartOf: { "@id": `${SITE}/#website` } });
  const nav = `<nav aria-label="${w.nav}"><ul>${[
    link("/", w.start), link("/docs", "Docs"), link("/componentes", w.components),
    link("/templates", w.templates), link("/temas", w.themes), link("/para-ias", w.ai), link(ai.aiHref("design-system-agentico"), ai.localizedAiPages[L]["design-system-agentico"].label), link("/playground", "Playground"),
    link("/contribuir", project.projectLabel(L, "contribuir")), link("/quem-mantem", project.projectLabel(L, "quem-mantem")), link("/blog", "Blog"),
  ].join("")}</ul></nav>`;
  const c = C[L];
  const themeRef = (id, block) => { const e = d.themes.entries.find((x) => x.id === id); return { theme: id, block: block ?? e.block, mode: e.mode, lang: L }; };
  const section = (key) => (key.startsWith("/docs") ? "Docs" : key.startsWith("/para-ias") ? w.ai : key.startsWith("/blog") ? "Blog" : "");
  const tref = (template) => ({ template, lang: L });
  const fref = (id) => ({ family: d.familySlug(id), page: at(L, fam(id)) });
  // O agente pede uma tela, o Refy responde pelas ferramentas do MCP e a tela sai: o cartão de quem fala do Refy.
  const agentCard = (block) => ({ layout: "agent", images: [tref(block)], agent: { prompt: c.agent[block][0], calls: [["refy_search", c.agent[block][1]], ["refy_template", block], ["refy_validate", c.checked]] }, alt: c.alt.agent(titleOf.get(block)) });
  // `trail`: os níveis da página, do primeiro até ela, como [nome, caminho em português]. Vira a
  // BreadcrumbList e, com mais de um nível, a trilha visível no topo do corpo (site-trail-check.mjs).
  const add = (r) => {
    const trail = r.trail ? r.trail : null;
    if (trail && trail.at(-1)[1] !== r.path) throw Error(`${r.path}: o último nível da trilha aponta para ${trail.at(-1)[1]}`);
    const body = trail && trail.length > 1 ? trailNav(trail) + r.body : r.body;
    const ld = trail ? [...(r.ld ?? []), crumbs(trail)] : r.ld;
    const title = r.title.replace(/ · Refy$/, "");
    // Sem cartão próprio, a página mostra a si mesma, como abre no computador.
    const card = { theme: "refy-site", mode: "light", layout: "screen", eyebrow: [section(r.path)].filter((e) => e && e !== title), title, images: [{ page: at(L, r.path) }], alt: c.alt.page(title), footer: c.about, ...r.card };
    card.line = cardLine(r.card?.line ?? r.description);
    routes.push({ ...r, body, ld, card, locale: L, key: r.path, path: at(L, r.path), nav });
  };

  add({
    path: "/", title: d.home.title, description: d.home.description,
    card: { title: c.hero, line: c.heroLine, ...agentCard("account-home-01") },
    body: `<h1>Refy</h1><p>${esc(d.home.description)}</p><p>${esc(w.homeFacts(catalog.length, blocks.length))}</p>
<h2>${w.components}</h2><ul>${catalog.map((c) => link(fam(c.id), c.label)).join("")}</ul>
<h2>${w.templates}</h2><ul>${blocks.map((b) => link(tpath(b.id), b.title)).join("")}</ul>
<h2>${w.categories}</h2><ul>${published.map((i) => link(ipath(i.key), `${iname(i)} (${w.screens(ofIndustry(i.key).length)})`)).join("")}</ul>`,
    ld: [
      { "@type": "WebSite", "@id": `${SITE}/#website`, name: "Refy", alternateName: "refy.design", url: SITE + "/", inLanguage: LOCALES.map((l) => HTML_LANG[l]), publisher: author },
      { "@type": "SoftwareSourceCode", name: "Refy", description: d.home.description, url: SITE + at(L, "/"), codeRepository: REPO, programmingLanguage: ["TypeScript", "React"], runtimePlatform: ["Web", "React Native"], license: "https://www.apache.org/licenses/LICENSE-2.0", author, sameAs: [REPO, "https://www.npmjs.com/package/@refy-design/web", "https://www.npmjs.com/package/@refy-design/mobile"] },
    ],
  });
  // Docs: a página das Docs lista as páginas por grupo, na ordem da barra lateral; cada página é Docs > Nome.
  const docGroups = docs.docIndexGroups(L);
  add({
    path: "/docs", title: `Docs · Refy`, description: w.docsDesc, fresh: true, trail: [["Docs", "/docs"]],
    md: `# Docs\n\n${w.docsDesc}\n\n${docGroups.map((g) => `## ${g.title}\n\n${g.items.map((i) => `- [${i.label}](${at(L, i.href)}.md)`).join("\n")}`).join("\n\n")}`,
    body: `<h1>Docs</h1><p>${esc(w.docsDesc)}</p>${docGroups.map((g) => `<h2>${esc(g.title)}</h2><ul>${g.items.map((i) => link(i.href, i.label)).join("")}</ul>`).join("")}`,
  });
  for (const topic of docs.docTopics) {
    const page = docs.localizedDocPages[L][topic];
    const html = prefixLinks(d.docHtml[topic], L);
    add({
      path: `/docs/${topic}`, title: `${page.label} · Refy`, description: page.description, md: `# ${page.label}\n\n${page.description}\n\n${text(html)}`,
      body: `<h1>${esc(page.label)}</h1><p>${esc(page.description)}</p>${html}<h2>${w.others}</h2><ul>${docs.docTopics.map((t) => link(`/docs/${t}`, docs.localizedDocPages[L][t].label)).join("")}</ul>`,
      ld: [article(page.label, page.description)], trail: [["Docs", "/docs"], [page.label, `/docs/${topic}`]],
      // Até 12/2026 o trecho depois de /docs/ era o português nos três idiomas (/en/docs/cor).
      mdOld: [oldAt(L, `/docs/${topic}`)],
      old: { "primeiros-passos": "/docs/comecar", versoes: "/releases" }[topic],
      // Endereço curto do selo Feito com Refy, o que o trecho para colar leva.
      also: topic === "feito-com-refy" ? [{ pt: "/feito-com-refy", en: "/en/built-with-refy", es: "/es/hecho-con-refy" }[L]] : undefined,
    });
  }
  add({
    path: "/componentes", title: `${w.components} · Refy`, description: w.componentsDesc(catalog.length),
    card: { line: c.components(catalog.length), layout: "grid", pieces: true, images: ["Calendar", "Button", "Checkbox", "Rating"].map(fref), alt: c.alt.pieces(w.components), footer: c.built },
    body: `<h1>${w.components}</h1>${["Átomos", "Moléculas", "Organismos"].map((level) => `<h2>${esc(tr(level))}</h2><ul>${catalog.filter((c) => c.level === level).map((c) => link(fam(c.id), c.label)).join("")}</ul>`).join("")}
<h2><a href="${at(L, "/componentes/colecoes")}">${w.collections}</a></h2><ul>${collections.map((c) => link(d.collectionSlugs.collectionPath(c.id), tr(c.label))).join("")}</ul>`,
    trail: [[w.components, "/componentes"]],
  });
  for (const c of catalog) {
    const doc = aiDoc(c.id);
    const level = tr(c.level ?? "");
    const summary = tr(doc.description) || w.family(c.label, level.toLowerCase());
    const description = fitDescription(summary, w.more);
    const api = Array.isArray(doc.api) ? doc.api : [];
    const example = doc.examples?.[0]?.code;
    const usage = doc.usage ?? {};
    const body = `<h1>${esc(c.label)}</h1><p>${esc(summary)}</p><p>${esc(level)}</p>
<p>${native.has(c.id) ? w.mobileYes : w.mobileNo}</p>
<pre><code>${esc(doc.import ?? `import { ${c.id} } from '@refy-design/web';`)}</code></pre>
${usage.whenToUse ? `<h2>${w.when}</h2><p>${esc(tr(usage.whenToUse))}</p>` : ""}${usage.avoidWhen ? `<h2>${w.avoid}</h2><p>${esc(tr(usage.avoidWhen))}</p>` : ""}${usage.keyboard ? `<h2>${w.keyboard}</h2><p>${esc(tr(usage.keyboard))}</p>` : ""}
${api.filter((a) => a.props?.length).map((a) => `<h2>${w.props} ${esc(a.name)}</h2><ul>${a.props.map((p) => `<li><code>${esc(p.name)}</code>: <code>${esc(p.type)}</code>${p.description ? `. ${esc(tr(p.description))}` : ""}</li>`).join("")}</ul>`).join("")}
${example ? `<h2>${w.example}</h2><pre><code>${esc(example)}</code></pre>` : ""}
${(() => { const used = tix.templatesUsing(c.id).filter((id) => titleOf.has(id)); return used.length ? `<h2>${w.usedIn}</h2><p>${esc(w.usedInText)}</p><ul>${used.map((id) => link(tpath(id), titleOf.get(id))).join("")}</ul>` : ""; })()}`;
    add({
      // Endereços antigos: o nome colado (visitschedulepicker) e o slug do id, quando o nome que a ficha mostra é outro.
      path: fam(c.id), title: `${c.label} · Refy`, description, body, md: text(body), old: [`/componentes/${c.id.toLowerCase()}`, `/componentes/${d.familyIdSlug(c.id)}`], family: c.id,
      card: { layout: "piece", pieces: true, eyebrow: [C[L].component, C[L].level[c.level] ?? level, native.has(c.id) ? C[L].both : C[L].web], title: c.label, line: summary, images: [fref(c.id)], alt: C[L].alt.component(c.label), footer: C[L].built },
      // Em inglês, /en/componentes/<id>.md cairia na regra /en/componentes/* e daria corrente: linha fixa.
      mdOld: d.familyIdSlug(c.id) !== d.familySlug(c.id) ? [at(L, `/componentes/${d.familyIdSlug(c.id)}`), ...(L === "en" ? [`/en/componentes/${d.familyIdSlug(c.id)}`] : [])] : [],
      ld: [article(w.headline(c.label), description)], trail: [[w.components, "/componentes"], [c.label, fam(c.id)]],
    });
  }
  // Coleções: Componentes > Coleções > Nome, no endereço /componentes/colecoes/<slug>.
  const collectionsTrail = [[w.components, "/componentes"], [w.collections, "/componentes/colecoes"]];
  add({
    path: "/componentes/colecoes", title: `${w.collections} · Refy`, description: w.collectionsDesc(collections.length), fresh: true, trail: collectionsTrail,
    body: `<h1>${w.collections}</h1><p>${esc(w.collectionsDesc(collections.length))}</p>${collections.map((c) => `<h2><a href="${at(L, d.collectionSlugs.collectionPath(c.id))}">${esc(tr(c.label))}</a></h2><p>${esc(tr(c.description))}</p>`).join("")}`,
    ld: [collection(w.collections, w.collectionsDesc(collections.length), "/componentes/colecoes", collections.map((c) => [tr(c.label), d.collectionSlugs.collectionPath(c.id)]))],
  });
  for (const col of collections) {
    const label = tr(col.label), description = `${tr(col.description)} ${w.inCollection}`;
    const body = `<h1>${esc(label)}</h1><p>${esc(description)}</p><ul>${catalog.filter((c) => (aiDoc(c.id).collections ?? []).includes(col.id)).map((c) => link(fam(c.id), c.label)).join("")}</ul>`;
    add({
      path: d.collectionSlugs.collectionPath(col.id), title: `${label} · Refy`, description, body, md: text(body),
      card: { eyebrow: [C[L].collection], title: label, line: tr(col.description), footer: C[L].built, layout: "piece", pieces: true, alt: C[L].alt.pieces(label), images: catalog.filter((x) => (aiDoc(x.id).collections ?? []).includes(col.id)).slice(0, 1).map((x) => fref(x.id)) },
      trail: [...collectionsTrail, [label, d.collectionSlugs.collectionPath(col.id)]],
      // Endereço com o id em inglês, que valeu até 12/2026 nos três idiomas, e a .md.
      // /en/componentes/collections/<id> cairia na regra /en/componentes/* e daria corrente: tem linha fixa.
      moved: { pt: [`/componentes/colecoes/${col.id}`], en: [`/en/components/collections/${col.id}`, `/en/componentes/collections/${col.id}`, `/en/componentes/colecoes/${col.id}`], es: [`/es/componentes/colecciones/${col.id}`, `/es/componentes/colecoes/${col.id}`] }[L],
      movedMd: { pt: [`/componentes/colecoes/${col.id}.md`], en: [`/en/components/collections/${col.id}.md`, `/en/componentes/collections/${col.id}.md`], es: [`/es/componentes/colecciones/${col.id}.md`] }[L],
    });
  }
  // A mesma ordem da tela: as indústrias logo depois do título e os novos (templateRoutes.json). A
  // lista das telas fica nas páginas de indústria; a home e a lista lateral levam a cada uma.
  const fresh = tix.newTemplates().filter((id) => titleOf.has(id));
  add({
    path: "/templates", title: `${w.templates} · Refy`, description: w.templatesDesc(blocks.length),
    card: { line: c.templates(blocks.length), layout: "grid", images: ["dashboard-01", "account-home-01", "album-01", "checkout-01"].map(tref), alt: c.alt.screens(w.templates), footer: c.built },
    body: `<h1>${w.templates}</h1><p>${esc(w.templatesDesc(blocks.length))}</p>
<h2>${w.categories}</h2><ul>${published.map((i) => link(ipath(i.key), `${iname(i)} (${w.screens(ofIndustry(i.key).length)})`)).join("")}</ul>
${fresh.length ? `<h2>${esc(w.fresh)}</h2><ul>${fresh.map((id) => link(tpath(id), titleOf.get(id))).join("")}</ul>` : ""}`,
    ld: [collection(w.templates, w.templatesDesc(blocks.length), "/templates", order.map((b) => [b.title, tpath(b.id)]))], trail: [[w.templates, "/templates"]],
  });
  for (const i of published) {
    const list = ofIndustry(i.key);
    add({
      path: ipath(i.key), title: ind.industryPageTitle(L, i), description: i.description[L], fresh: true,
      card: { eyebrow: [c.template, w.screens(list.length)], title: iname(i), line: i.summary[L], images: [tref(i.cover && list.some((b) => b.id === i.cover) ? i.cover : list[0].id)], alt: c.alt.screens(iname(i)), footer: c.built },
      body: `<h1>${esc(iname(i))}</h1><p>${esc(i.description[L])}</p><p>${esc(w.screens(list.length))}</p>
${list.map((b) => `<h2><a href="${at(L, tpath(b.id))}">${esc(b.title)}</a></h2><p>${esc(d.templateSeo.templateDescription(L, b.id, b.description))}</p>`).join("\n")}
<h2>${w.otherIndustries}</h2><ul>${published.filter((o) => o !== i).map((o) => link(ipath(o.key), `${iname(o)} (${w.screens(ofIndustry(o.key).length)})`)).join("")}</ul>`,
      ld: [collection(iname(i), i.description[L], ipath(i.key), list.map((b) => [b.title, tpath(b.id)]))], trail: [[w.templates, "/templates"], [iname(i), ipath(i.key)]],
      // Até 12/2026 a indústria morava em /templates/categorias/<indústria>, com o mesmo slug.
      // Em inglês valia também a chave em português (/en/templates/categorias/viagem), já com 301 em 1.45.1.
      also: [`${{ pt: "/templates/categorias", en: "/en/templates/categories", es: "/es/plantillas/categorias" }[L]}/${at(L, ipath(i.key)).split("/").pop()}`, ...(L === "en" ? [`/en/templates/categorias/${i.key}`] : [])],
    });
  }
  for (const b of blocks) {
    const t = T[L], path = tpath(b.id), url = SITE + at(L, path);
    const title = d.templateSeo.templateTitle(L, b.id, b.title);
    const description = d.templateSeo.templateDescription(L, b.id, b.description);
    const pieces = [...new Set(b.composition.split("·").map((name) => name.trim()).filter(Boolean))];
    const pieceLink = (name) => {
      const family = memberFamily.get(name.replace(/\s*\(.*\)$/, ""));
      return family ? `<li><a href="${at(L, fam(family))}">${esc(name)}</a></li>` : `<li>${esc(name)}</li>`;
    };
    const excerpt = templateExcerpt(b.files);
    const cli = `npx -p @refy-design/web refy template ${b.id}`;
    const industry = ind.industryOf(b.id);
    if (!industry) throw Error(`${b.id} sem indústria em templateIndustries.json`);
    const at_ = order.indexOf(b), previous = order[at_ - 1], next = order[at_ + 1];
    const related = ofIndustry(industry.key).filter((o) => o !== b);
    const body = `<h1>${esc(b.title)}</h1><p>${esc(description)}</p>
<h2>${t.solves}</h2><p>${esc(b.description)}</p>
<h2>${t.when}</h2><p>${esc(t.use[b.category] ?? "")}</p><p>${w.industryLabel}: <a href="${at(L, ipath(industry.key))}">${esc(iname(industry))}</a>. ${esc(industry.description[L])}</p>
<h2>${t.pieces}</h2><p>${esc(t.piecesText)}</p><ul>${pieces.map(pieceLink).join("")}</ul>
<h2>${t.install}</h2><p>${esc(t.installText)}</p><pre><code>npm i @refy-design/web</code></pre><p>${esc(t.mcpText(b.id))}</p><pre><code>${esc(cli)}</code></pre>
${excerpt ? `<h2>${t.code}</h2><p>${esc(t.codeNote(excerpt.file))}</p><pre><code>${esc(excerpt.code)}</code></pre>` : ""}
${related.length ? `<h2>${esc(w.related(iname(industry)))}</h2><ul>${related.map((o) => link(tpath(o.id), o.title)).join("")}</ul>` : ""}
<ul>${previous ? `<li>${w.previous}: <a href="${at(L, tpath(previous.id))}">${esc(previous.title)}</a></li>` : ""}${next ? `<li>${w.next}: <a href="${at(L, tpath(next.id))}">${esc(next.title)}</a></li>` : ""}</ul>`;
    // Endereços que já estiveram no ar: o slug solto em /templates (até 12/2026, template-legacy-slugs.json)
    // e o id. /blocks/<id> e /es/templates/<id> (antes de 09/11) caem na regra de /blocks/* e /es/templates/*,
    // que leva à lista: o Cloudflare lê só 2.000 regras fixas.
    const flat = legacySlugs[b.id]?.[L];
    const root = { pt: "/templates", en: "/en/templates", es: "/es/plantillas" }[L];
    // Tela que estreou com slug solto numa versão que não chegou ao refy.design (foraDoAr, as sete da
    // 1.46.0): nem o id nem a .md foram endereço no ar, e só a página do slug solto ganha 301, por
    // precaução. O Cloudflare lê só 2.000 regras fixas.
    const offAir = legacySlugs[b.id]?.foraDoAr;
    // Tela que estreou já com o endereço descritivo (fora de template-legacy-slugs.json) nunca teve o id
    // nem o slug solto no ar: 301 ali só gastaria regras do limite de 2.000.
    const legacyForms = b.id in legacySlugs ? [...new Set([flat, offAir ? undefined : b.id].filter(Boolean))] : [];
    add({
      path, title, description, body, md: `# ${b.title}\n\n${description}\n\n${text(body.replace(/^<h1>[\s\S]*?<\/p>/, ""))}`,
      card: { eyebrow: [c.template, iname(industry)], title: b.title, line: b.description, images: [tref(b.id)], alt: c.alt.template(b.title, iname(industry)), footer: c.built },
      moved: legacyForms.map((slug) => `${root}/${slug}`),
      movedMd: offAir ? [] : legacyForms.map((slug) => `${root}/${slug}.md`),
      trail: [[w.templates, "/templates"], [iname(industry), ipath(industry.key)], [b.title, path]],
      ld: [
        { "@type": "WebPage", name: title, description, url, inLanguage: HTML_LANG[L], isPartOf: { "@id": `${SITE}/#website` } },
        { "@type": "SoftwareSourceCode", name: b.title, description, url, programmingLanguage: "TypeScript", runtimePlatform: "React", codeRepository: REPO, license: "https://www.apache.org/licenses/LICENSE-2.0", inLanguage: HTML_LANG[L], author },
      ],
    });
  }
  for (const id of Object.keys(ind.hiddenTemplates)) {
    const industry = ind.industryOf(id);
    if (!industry) throw Error(`${id}, fora da vitrine, sem indústria em templateIndustries.json`);
    const to = at(L, ipath(industry.key));
    const root = { pt: "/templates", en: "/en/templates", es: "/es/plantillas" }[L];
    const from = [...new Set([legacySlugs[id]?.[L], id].filter(Boolean))].map((slug) => `${root}/${slug}`);
    for (const path of new Set([at(L, tpath(id)), ...from])) temporary.push([path, to]);
  }
  const themeList = d.themes.entries.map((e) => ({ id: e.id, mode: e.mode, name: d.themes.themeName(e.id), slug: d.themes.themeSlug(e.id), text: e.text[L], segment: e.segment[L], industry: ind.industries.find((i) => i.key === e.industry.pt) }));
  add({ path: "/temas", title: `${w.themes} · Refy`, description: w.themesDesc, card: { line: c.themesLine, layout: "grid", images: ["onyx", "nocturne", "terracota", "cobalto"].map((id) => themeRef(id)), alt: c.alt.themes(["onyx", "nocturne", "terracota", "cobalto"].map((id) => d.themes.themeName(id))), footer: c.built }, body: `<h1>${w.themes}</h1><p>${esc(w.themesDesc)}</p><ul>${themeList.map((x) => `<li><a href="${at(L, `/temas/${x.slug}`)}">${esc(x.name)}</a>: ${esc(x.text)}</li>`).join("")}</ul><ul>${link("/temas/criar-tema", w.createTheme)}${link("/temas/tipografia", w.typography)}</ul>`, trail: [[w.themes, "/temas"]] });
  for (const x of themeList) {
    add({
      path: `/temas/${x.slug}`, title: `${c.themeTitle(x.name, x.industry ? iname(x.industry) : x.segment)} · Refy`, description: c.themeDesc(x.text), md: `# ${x.name}\n\n${x.segment}. ${x.text}`,
      // O cartão do tema sai vestido com o próprio tema, com a tela dele e o arquivo que muda tudo.
      card: { theme: x.id, mode: x.mode, eyebrow: [c.theme, x.industry ? iname(x.industry) : x.segment], title: x.name, line: x.text, file: `${x.slug}.json`, images: [themeRef(x.id)], alt: c.alt.theme(x.name, titleOf.get(themeRef(x.id).block) ?? x.name, `${x.slug}.json`), footer: c.built },
      body: `<h1>${esc(x.name)}</h1><p>${esc(x.segment)}. ${esc(x.text)}</p>`,
      ld: [{ "@type": "WebPage", name: x.name, description: x.text, inLanguage: HTML_LANG[L] }], trail: [[w.themes, "/temas"], [x.name, `/temas/${x.slug}`]],
    });
  }
  add({ path: "/temas/criar-tema", title: `${w.createTheme} · Refy`, description: w.createThemeDesc, body: `<h1>${w.createTheme}</h1><p>${esc(w.createThemeDesc)}</p>`, trail: [[w.themes, "/temas"], [w.createTheme, "/temas/criar-tema"]], fresh: true,
    also: { pt: ["/temas/criar"], en: ["/en/themes/create", "/en/temas/criar"], es: ["/es/temas/crear", "/es/temas/criar"] }[L] });
  add({ path: "/temas/tipografia", title: `${w.typography} · Refy`, description: w.typographyDesc, body: `<h1>${w.typography}</h1><p>${esc(w.typographyDesc)}</p>`, trail: [[w.themes, "/temas"], [w.typography, "/temas/tipografia"]] });
  add({ path: "/para-ias", title: `${w.ai} · Refy`, description: w.aiDesc, card: { ...agentCard("dashboard-01") }, md: L === "pt" ? readFileSync("ai/instructions.md", "utf8") : undefined, trail: [[w.ai, "/para-ias"]],
    body: `<h1>${w.ai}</h1><p>${esc(w.aiDesc)}</p><ul>${ai.aiNavLinks(L).slice(1).map((l) => link(l.href, l.label)).join("")}</ul><p>${esc(w.mdNote)}</p><p><a href="/llms.txt">llms.txt</a> · <a href="/llms-full.txt">llms-full.txt</a></p>` });
  for (const topic of ai.aiTopics) {
    const page = ai.localizedAiPages[L][topic];
    const html = prefixLinks(d.aiHtml[topic], L);
    add({
      path: ai.aiHref(topic), ...(topic === "design-system-agentico" ? ai.agenticSeo[L] : { title: `${page.label} · Refy`, description: page.description }),
      card: topic === "design-system-agentico" ? { title: page.label, ...agentCard("checkout-01") } : undefined, md: `# ${page.label}\n\n${page.description}\n\n${text(html)}`,
      body: `<h1>${esc(page.label)}</h1><p>${esc(page.description)}</p>${html}`,
      ld: [
        article(page.label, page.description),
        ...(topic === "design-system-agentico" ? [{ "@type": "FAQPage", inLanguage: HTML_LANG[L], mainEntity: ai.agenticFaq[L].items.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })) }] : []),
      ],
      old: topic === "mcp" ? "/docs/mcp" : undefined, trail: [[w.ai, "/para-ias"], [page.label, ai.aiHref(topic)]],
      ...(topic === "playground-a2ui" ? { fresh: true, also: { pt: ["/para-ias/a2ui"], en: ["/en/for-ai/a2ui", "/en/para-ias/a2ui"], es: ["/es/para-ias/a2ui"] }[L] } : {}),
    });
  }
  for (const topic of project.projectTopics) {
    const label = project.projectLabel(L, topic), description = project.projectDescription(L, topic);
    const html = prefixLinks(d.projectHtml[topic], L);
    add({
      path: project.projectHref(topic), title: `${label} · Refy`, description, md: `# ${label}\n\n${description}\n\n${text(html)}`,
      body: `<h1>${esc(label)}</h1><p>${esc(description)}</p>${html}`,
      trail: [[label, project.projectHref(topic)]], also: topic === "quem-mantem" && L === "en" ? ["/en/maintainer"] : undefined,
    });
  }
  // Blog: índice com a lista de artigos (Blog no JSON-LD) e um BlogPosting por artigo, com data e autor.
  const bt = blog.blogText[L];
  // Título longo de post vira título curto no cartão: o que vem antes de ": " ou de ", e" (", and", ", y"),
  // e o resto vira a frase. Assim o título cabe inteiro, sem reticências cortando a marca.
  const postCard = (label) => {
    const m = label.length > 56 && label.match(/^(.{12,56}?)(?::\s|,\s(?:e|and|y)\s)(.+)$/);
    return m ? { title: m[1], line: `${m[2].startsWith("Refy") ? m[2] : m[2][0].toUpperCase() + m[2].slice(1)}.` } : undefined;
  };
  const posts = blog.blogTopics.map((topic) => ({ topic, path: blog.blogHref(topic), ...blog.localizedBlogPosts[L][topic] }));
  const posting = (p) => ({
    "@type": "BlogPosting", headline: p.label, description: p.description, datePublished: p.published, dateModified: p.published,
    inLanguage: HTML_LANG[L], author, publisher: author, url: SITE + at(L, p.path), mainEntityOfPage: SITE + at(L, p.path), image: `${SITE}/og${at(L, p.path)}.jpg`,
    isPartOf: { "@id": `${SITE + at(L, "/blog")}#blog` },
  });
  add({
    path: "/blog", title: `${bt.title} · Refy`, description: bt.description,
    md: `# ${bt.title}\n\n${bt.description}\n\n${posts.map((p) => `- [${p.label}](${at(L, p.path)}.md): ${p.description}`).join("\n")}`,
    body: `<h1>${bt.title}</h1><p>${esc(bt.description)}</p><ul>${posts.map((p) => `<li><a href="${at(L, p.path)}">${esc(p.label)}</a>: ${esc(p.description)}</li>`).join("")}</ul>`,
    ld: [
      { "@type": "Blog", "@id": `${SITE + at(L, "/blog")}#blog`, name: `${bt.title} · Refy`, description: bt.description, url: SITE + at(L, "/blog"), inLanguage: HTML_LANG[L], publisher: author, blogPost: posts.map(posting) },
    ], trail: [[bt.title, "/blog"]],
  });
  for (const p of posts) {
    const html = prefixLinks(d.blogHtml[p.topic], L);
    const date = blog.blogDate(L, p.published);
    add({
      path: p.path, title: `${p.label} · Refy`, description: p.description, og: { type: "article", published: p.published }, card: postCard(p.label),
      md: `# ${p.label}\n\n${p.description}\n\n${bt.by} ${blog.blogAuthor}, ${date}.\n\n${text(html)}`,
      body: `<h1>${esc(p.label)}</h1><p>${esc(p.description)}</p><p>${esc(bt.by)} ${esc(blog.blogAuthor)} · <time datetime="${p.published}">${esc(date)}</time></p>${html}<h2>${bt.list}</h2><ul>${posts.filter((o) => o !== p).map((o) => link(o.path, o.label)).join("")}</ul>`,
      ld: [posting(p)], trail: [[bt.title, "/blog"], [p.label, p.path]],
    });
  }
  add({ path: "/playground", title: "Playground · Refy", description: w.playgroundDesc, body: `<h1>Playground</h1><p>${esc(w.playgroundDesc)}</p>`, trail: [["Playground", "/playground"]] });
}

// Mesma página nos três idiomas, pela chave sem prefixo: vira hreflang no HTML e no sitemap.
const byKey = new Map();
for (const r of routes) byKey.set(r.key, [...(byKey.get(r.key) ?? []), r]);
const alternates = (r) => [
  ...byKey.get(r.key).map((x) => [HTML_LANG[x.locale], SITE + x.path]),
  // x-default em inglês: quem busca em outra língua sem versão própria recebe a página em inglês.
  ["x-default", SITE + byKey.get(r.key).find((x) => x.locale === "en").path],
];
const verify = [
  process.env.REFY_GOOGLE_VERIFICATION && `<meta name="google-site-verification" content="${esc(process.env.REFY_GOOGLE_VERIFICATION)}" />`,
  process.env.REFY_BING_VERIFICATION && `<meta name="msvalidate.01" content="${esc(process.env.REFY_BING_VERIFICATION)}" />`,
].filter(Boolean);
// Cada página tem o seu cartão, gerado por scripts/site-og-cards.mjs a partir de og-cards.json.
const ogFile = (path) => `/og${path === "/" ? "/index" : path}.jpg`;

// Versão em Markdown de cada página com texto, ao lado do HTML: /docs/x.md (a home vira /index.md).
const mdPath = (r) => (r.path === "/" ? "/index.md" : `${r.path}.md`);
// O dicionário do idioma e, fora da home, a ficha dos componentes chegam antes de a página aparecer
// (site/main.tsx). Declarados no HTML, saem junto com a entrada em vez de esperar o JS pedir.
const assets = readdirSync(join(out, "assets"));
const chunk = (prefix) => {
  const found = assets.filter((name) => name.startsWith(prefix) && name.endsWith(".js"));
  if (found.length !== 1) throw Error(`assets/${prefix}*.js: esperado 1 arquivo, há ${found.length}; mudou o nome dos dicionários (vite.site.config.ts)?`);
  return `/assets/${found[0]}`;
};
// A ficha de um componente pede, depois do app, a página de catálogo e então a documentação e os
// exemplos da família: duas idas e voltas a mais antes do exemplo, que é o maior elemento da tela.
// O manifesto do Vite diz que arquivos são esses; o que o index.html já declara não se repete.
const manifestFile = join(out, ".vite", "manifest.json");
if (!existsSync(manifestFile)) throw Error(`${manifestFile} não existe; o build do site precisa de build.manifest (vite.site.config.ts).`);
const manifest = JSON.parse(readFileSync(manifestFile, "utf8"));
const declared = new Set([...template.matchAll(/href="\/([^"]+)"/g)].map((m) => m[1]));
const graph = (keys) => {
  const files = new Set(), styles = new Set();
  const visit = (key) => {
    const entry = manifest[key];
    if (!entry || files.has(entry.file)) return;
    files.add(entry.file);
    entry.css?.forEach((file) => styles.add(file));
    entry.imports?.forEach(visit);
  };
  keys.forEach(visit);
  return [
    ...[...files].filter((file) => !declared.has(file)).map((file) => `<link rel="modulepreload" crossorigin href="/${file}" />`),
    ...[...styles].filter((file) => !declared.has(file)).map((file) => `<link rel="preload" as="style" crossorigin href="/${file}" />`),
  ];
};
const catalogPages = Object.keys(manifest).filter((key) => manifest[key].isDynamicEntry && manifest[key].name === "SiteCatalogPages");
if (catalogPages.length !== 1) throw Error(`manifesto: esperado 1 pedaço SiteCatalogPages, há ${catalogPages.length}.`);
// Docs e páginas do projeto baixam o texto ao abrir (31/12/2026, fora da primeira carga da home):
// quem chega direto numa delas pede o pedaço junto com o app, e não depois que ele monta.
const dynamicEntry = (name) => {
  const keys = Object.keys(manifest).filter((key) => manifest[key].isDynamicEntry && manifest[key].name === name);
  if (keys.length !== 1) throw Error(`manifesto: esperado 1 pedaço ${name}, há ${keys.length}.`);
  return keys;
};
const docsChunks = graph(dynamicEntry("SiteDocs"));
const projectChunks = graph(dynamicEntry("SiteProject"));
const pageChunks = (key = "") => (key === "/docs" || key.startsWith("/docs/") ? docsChunks : key === "/contribuir" || key === "/quem-mantem" ? projectChunks : []);
const familyChunks = (id) => graph([...catalogPages, `../src/pages/PlaygroundPage/documentation/${id}.json`, `../src/components/${id}/${id}.stories.tsx`]);
// Só a fonte do texto corrido do tema do site (Inter, conjunto "legible" de refy-site.json) entra
// na cadeia crítica. Títulos e código chegam pelo @font-face com swap, sem preload.
const bodyFont = assets.filter((name) => /^inter-latin-[^.]+\.woff2$/.test(name));
if (bodyFont.length !== 1) throw Error(`assets/inter-latin-*.woff2: esperado 1 arquivo, há ${bodyFont.length}.`);
const preloads = (r) => [
  `<link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/${bodyFont[0]}" />`,
  ...[
    r.locale !== "pt" && chunk(`locale-site-${r.locale}-`),
    r.key !== "/" && !pt.pageHasOwnText(r.key ?? "") && chunk(`locale-reference-${r.locale}-`),
  ].filter(Boolean).map((href) => `<link rel="modulepreload" crossorigin href="${href}" />`),
  ...(r.family ? familyChunks(r.family) : []),
  ...pageChunks(r.key),
];
// O servidor de desenvolvimento devolve o caminho de fonte de uma imagem importada (/src/...), que
// não existe no ar. Troca pelo arquivo que o build gerou, lido do manifesto; imagem pequena que o
// build embutiu no JS (fora do manifesto) vai embutida também aqui.
const MIME = { svg: "image/svg+xml", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", gif: "image/gif", avif: "image/avif" };
const builtAsset = (source) => {
  const entry = Object.entries(manifest).find(([key]) => resolve("site", key) === resolve(source.slice(1)));
  if (entry) return `/${entry[1].file}`;
  const ext = source.split(".").pop().toLowerCase();
  if (!MIME[ext]) throw Error(`${source}: nem no manifesto do build, nem imagem que dê para embutir.`);
  return `data:${MIME[ext]};base64,${readFileSync(resolve(source.slice(1))).toString("base64")}`;
};
const builtAssets = (markup) => markup.replace(/\b(src|href|srcset|poster)="(\/src\/[^"]+)"/g, (_, attr, source) => `${attr}="${builtAsset(source)}"`);
const ogImage = (r) => (r.card ? SITE + ogFile(r.path) : `${SITE}/og.png`);
const ogAlt = (r) => r.card?.alt ?? "Refy";
const page = (r, { noindex = false } = {}) => {
  const url = SITE + r.path;
  const ld = r.ld?.length ? `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": r.ld }).replace(/</g, "\\u003c")}</script>` : "";
  const head = [
    `<title>${esc(r.title)}</title>`,
    `<meta name="description" content="${esc(r.description)}" />`,
    noindex ? `<meta name="robots" content="noindex" />` : `<link rel="canonical" href="${url}" />`,
    ...(noindex ? [] : alternates(r).map(([lang, href]) => `<link rel="alternate" hreflang="${lang}" href="${href}" />`)),
    !noindex && r.md && `<link rel="alternate" type="text/markdown" href="${mdPath(r)}" />`,
    `<meta property="og:type" content="${r.og?.type ?? "website"}" />`,
    r.og?.published && `<meta property="article:published_time" content="${r.og.published}" />`, `<meta property="og:site_name" content="Refy" />`, `<meta property="og:locale" content="${OG_LOCALE[r.locale]}" />`,
    ...LOCALES.filter((l) => l !== r.locale).map((l) => `<meta property="og:locale:alternate" content="${OG_LOCALE[l]}" />`),
    `<meta property="og:title" content="${esc(r.title)}" />`, `<meta property="og:description" content="${esc(r.description)}" />`, `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${ogImage(r)}" />`, `<meta property="og:image:type" content="image/jpeg" />`, `<meta property="og:image:width" content="1200" />`, `<meta property="og:image:height" content="630" />`, `<meta property="og:image:alt" content="${esc(ogAlt(r))}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`, `<meta name="twitter:image" content="${ogImage(r)}" />`, `<meta name="twitter:image:alt" content="${esc(ogAlt(r))}" />`,
    ...verify, ld, ...preloads(r),
  ].filter(Boolean).join("\n    ");
  // Oculto só na tela: o React troca este conteúdo no primeiro render, e robô sem JS lê o texto.
  const stat = builtAssets(`<div data-static style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap">${r.nav}<main>${r.body}</main></div>`);
  let html = template.replace(/<title>[\s\S]*?<\/title>\s*/, "").replace(/<meta name="description"[^>]*>\s*/, "").replace(/<html lang="[^"]*">/, `<html lang="${HTML_LANG[r.locale]}">`);
  html = html.replace("</head>", `  ${head}\n  </head>`).replace('<div id="root"></div>', `<div id="root">${stat}</div>`);
  if (!html.includes("data-static")) throw Error('index.html sem <div id="root"></div>; o template mudou.');
  return html;
};

// A lista dos cartões sai do build pela mão do site-og-cards.mjs, que a apaga depois de gerar as imagens.
writeFileSync(join(out, "og-cards.json"), JSON.stringify(routes.map((r) => ({ out: ogFile(r.path), spec: r.card }))));
for (const r of routes) {
  // Cloudflare Pages serve /x a partir de x.html sem barra final; x/index.html redirecionaria para /x/.
  const file = r.path === "/" ? join(out, "index.html") : join(out, `${r.path}.html`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, page(r));
  if (r.md) writeFileSync(join(out, mdPath(r)), `${r.md.trim()}\n`);
}
const ptNav = routes.find((r) => r.locale === "pt").nav;
writeFileSync(join(out, "404.html"), page({ path: "/404", locale: "pt", nav: ptNav, title: `${W.pt.notFound} · Refy`, description: W.pt.notFoundDesc, body: `<h1>${W.pt.notFound}</h1><p><a href="/">${W.pt.back}</a></p>` }, { noindex: true }));
// 301 de todo endereço que já existiu: o de antes de 09/11 (caminho em português em todos os idiomas,
// nome de componente colado), os apelidos antigos e, desde 12/2026, as formas que o endereço tinha antes
// de repetir a trilha. scripts/seo-check.mjs confere que cada destino existe e não redireciona de novo.
const legacy = [
  ["/docs/primeira-tela", "/docs/primeiros-passos"], ["/docs/celular", "/docs/instalacao"],
  ["/docs/mobile", "/docs/instalacao"], ["/componentes/graficos", "/componentes/charts"], ["/charts", "/componentes/charts"], ["/blocks", "/templates"],
];
// A página de categorias saiu: /templates já mostra as indústrias. Cada /templates/categorias/<indústria>
// tem linha fixa (o `also` da página da indústria): uma regra com splat ali casaria também com os slugs
// antigos de tela, que redirecionam de novo, e viraria corrente.
const categoriesAt = { pt: "/templates/categorias", en: "/en/templates/categories", es: "/es/plantillas/categorias" };
const redirects = new Map();
const redirect = (from, to) => { if (from !== to && !byKey.has(from) && !routes.some((r) => r.path === from)) redirects.set(from, to); };
for (const L of LOCALES) {
  for (const [from, to] of legacy) redirect(oldAt(L, from), at(L, to));
  redirect(categoriesAt[L], at(L, "/templates"));
  if (L === "en") redirect("/en/templates/categorias", at(L, "/templates"));
}
for (const r of routes) {
  if (r.moved) {
    for (const from of r.moved) redirect(from, r.path);
    for (const from of r.movedMd) redirects.set(from, mdPath(r));
    continue;
  }
  // Página nova desde 12/2026 não teve a forma de antes de 09/11.
  if (!r.fresh) redirect(oldAt(r.locale, r.key), r.path);
  for (const old of [r.old].flat().filter(Boolean)) {
    redirect(oldAt(r.locale, old), r.path);
    // A forma antiga também no caminho de cada idioma (/en/components/qrcode), que é a que estava no ar.
    redirect(at(r.locale, old), r.path);
  }
  for (const from of r.also ?? []) redirect(from, r.path);
  // A .md acompanha a página: o endereço antigo que tinha .md leva à .md nova (`also` e `mdOld`).
  for (const from of [...(r.md ? r.also ?? [] : []), ...(r.mdOld ?? [])]) if (`${from}.md` !== mdPath(r)) redirects.set(`${from}.md`, mdPath(r));
}
// /en/componentes/<família> → /en/components/<família>, com o mesmo trecho: uma regra com splat no lugar
// de uma linha por família. A família com nome antigo (colado ou pelo id) tem linha fixa, que vem antes.
// O mesmo para os temas e Para IAs em inglês de antes de 09/11 (/en/temas/cobalt, /en/para-ias/mcp):
// o trecho depois do prefixo é igual ao do endereço novo. O nome que mudou (criar, a2ui) tem linha
// fixa, que vence; /en/temas/create entra fixa porque /en/themes/create redireciona de novo.
const splatRules = [
  ["/en/componentes/*", "/en/components/:splat"],
  ["/en/temas/*", "/en/themes/:splat"],
  ["/en/para-ias/*", "/en/for-ai/:splat"],
];
redirect("/en/temas/create", at("en", "/temas/criar-tema"));
for (const [from, to] of [...redirects]) {
  for (const [source, target] of splatRules) {
    const rest = from.startsWith(source.slice(0, -1)) ? from.slice(source.length - 1) : undefined;
    if (rest && to === `${target.slice(0, -":splat".length)}${rest}`) redirects.delete(from);
  }
}
// Os ids sob /blocks/ e o /es/templates/<id> de antes de 09/11 levam à lista de templates do idioma.
const fallbackRules = [
  ...LOCALES.map((L) => [`${oldAt(L, "/blocks")}/*`, at(L, "/templates")]),
  ["/es/templates/*", at("es", "/templates")],
];
for (const [from] of temporary) if (redirects.has(from) || routes.some((r) => r.path === from)) throw Error(`${from}: template fora da vitrine com 301 ou página no build`);
writeFileSync(join(out, "_redirects"), `${[...temporary].map(([from, to]) => `${from} ${to} 302`).join("\n")}\n${[...redirects].map(([from, to]) => `${from} ${to} 301`).join("\n")}\n${[...splatRules, ...fallbackRules].map(([from, to]) => `${from} ${to} 301`).join("\n")}\n`);
// Arquivo com hash muda de nome a cada build: pode ficar um ano no cache. HTML revalida sempre.
writeFileSync(join(out, "_headers"), `/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n\n/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n\n/version.json\n  Cache-Control: no-cache\n\n/.well-known/mcp-registry-auth\n  Content-Type: text/plain; charset=utf-8\n\n/.well-known/openai-apps-challenge\n  Content-Type: text/plain; charset=utf-8\n\n/.well-known/agent-phonebook.json\n  Content-Type: application/json; charset=utf-8\n\n/.well-known/glama.json\n  Content-Type: application/json; charset=utf-8\n\n/auditorias/*\n  Cache-Control: public, max-age=3600\n  Access-Control-Allow-Origin: *\n`);
copyFileSync("site/og.png", join(out, "og.png"));
// Auditorias de conformidade (#23): o selo e o relatório em JSON saem do mesmo arquivo guardado em
// site/audits/, em endereço fixo e sem idioma, para outros sites embutirem.
mkdirSync(join(out, "auditorias"), { recursive: true });
for (const file of readdirSync("site/audits").filter((name) => name.endsWith(".json"))) {
  const report = JSON.parse(readFileSync(join("site/audits", file), "utf8"));
  copyFileSync(join("site/audits", file), join(out, "auditorias", file));
  if (report.grade) writeFileSync(join(out, "auditorias", file.replace(/\.json$/, ".svg")), badgeSvg(report));
}
// Chave pública que prova ao registro oficial de servidores MCP que refy.design publica design.refy/refy.
mkdirSync(join(out, ".well-known"), { recursive: true });
copyFileSync("site/well-known/mcp-registry-auth", join(out, ".well-known", "mcp-registry-auth"));
// Token público que prova ao portal de plugins do OpenAI que refy.design serve o MCP remoto.
copyFileSync("site/well-known/openai-apps-challenge", join(out, ".well-known", "openai-apps-challenge"));
// Listagem no Agent Phonebook (directory.banksyai.com): o arquivo no domínio prova que o MCP é nosso.
copyFileSync("site/well-known/agent-phonebook.json", join(out, ".well-known", "agent-phonebook.json"));
// Glama: token público que prova que refy.design é dono do conector design.refy/refy (rechecado todo dia).
copyFileSync("site/well-known/glama.json", join(out, ".well-known", "glama.json"));
// IndexNow: Bing e Yandex aceitam aviso de página nova com esta chave pública (scripts/indexnow.mjs).
writeFileSync(join(out, `${INDEXNOW_KEY}.txt`), INDEXNOW_KEY);
writeFileSync(join(out, "robots.txt"), `User-agent: *\nAllow: /\nDisallow: /block-preview.html\n\nSitemap: ${SITE}/sitemap.xml\n`);
// Sem lastmod: a data do build não diz quando a página mudou, e o Google ignora lastmod que não confere.
// A imagem de compartilhar só aparece em meta tag, e o Google Imagens acha imagem por <img> ou pelo
// sitemap de imagens. Sem esta entrada, as imagens de cada página não chegam à busca de imagens.
writeFileSync(join(out, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${routes.map((r) => `  <url><loc>${SITE}${r.path}</loc>${alternates(r).map(([lang, href]) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${href}"/>`).join("")}${r.card ? `<image:image><image:loc>${ogImage(r)}</image:loc></image:image>` : ""}</url>`).join("\n")}\n</urlset>\n`);

const ptRoutes = routes.filter((r) => r.locale === "pt");
const homeDescription = pt.home.description;
const project = pt.project;
const section = (title, list) => `## ${title}\n\n${list.map((r) => `- [${r.title.replace(/ · Refy$/, "")}](${SITE}${r.md ? mdPath(r) : r.path}): ${r.description}`).join("\n")}\n`;
const by = (prefix) => ptRoutes.filter((r) => r.path.startsWith(prefix));
const docRoutes = (...topics) => topics.map((t) => ptRoutes.find((r) => r.key === `/docs/${t}`)).filter(Boolean);
const grouped = ["primeiros-passos", "instalacao", "quando-usar", "como-funciona", "cor", "espaco", "densidade", "forma", "elevacao", "estados", "acessibilidade", "conteudo", "direcao", "movimento", "formularios", "carregamento", "avisos", "dados", "tela-de-entrada", "tema-da-marca", "nextjs", "expo", "a2ui"];
// Por intenção: quem chega quer começar, fazer uma tarefa, ligar a própria IA ou consultar uma peça.
writeFileSync(join(out, "llms.txt"), `# Refy

> ${homeDescription} Biblioteca React e TypeScript, licença Apache 2.0, pacote \`@refy-design/web\` (web) e \`@refy-design/mobile\` (React Native).

Cada página do site tem uma versão em Markdown no mesmo endereço com \`.md\` no fim (a home é ${SITE}/index.md); os links abaixo já apontam para ela. O texto completo de docs, componentes e templates está em ${SITE}/llms-full.txt. Agentes de código que já instalaram o pacote consultam o catálogo local com \`npm exec --offline -- refy-agent catalog <necessidade>\` ou pelo servidor MCP (${SITE}/para-ias/mcp).

${section("Começar", docRoutes("primeiros-passos", "instalacao", "quando-usar", "como-funciona"))}
${section("Fundamentos", docRoutes("cor", "espaco", "densidade", "forma", "elevacao", "estados", "acessibilidade", "conteudo", "direcao", "movimento"))}
${section("Padrões", docRoutes("formularios", "carregamento", "avisos", "dados"))}
${section("Guias por tarefa", docRoutes("tela-de-entrada", "tema-da-marca", "nextjs", "expo"))}
${section("Ligar a sua IA", [...by("/para-ias"), ...docRoutes("a2ui")])}
${section("Referência", [ptRoutes.find((r) => r.key === "/docs"), ...by("/docs/").filter((r) => !grouped.includes(r.key.slice("/docs/".length)))])}
${section("Componentes", by("/componentes/").filter((r) => !r.path.startsWith("/componentes/colecoes")))}
${section("Coleções", by("/componentes/colecoes"))}
${section("Templates por indústria", ptRoutes.filter((r) => /^\/templates\/[^/]+$/.test(r.path)))}
${section("Templates", ptRoutes.filter((r) => /^\/templates\/[^/]+\/[^/]+$/.test(r.path)))}
${section("Blog", [ptRoutes.find((r) => r.key === "/blog"), ...by("/blog/")])}
## Opcional

- [Playground](${SITE}/playground): componente ao vivo, tema e código.
${project.projectTopics.map((t) => `- [${project.projectLabel("pt", t)}](${SITE}${project.projectHref(t)}): ${project.projectDescription("pt", t)}`).join("\n")}
`);
// Versão que o site publicado declara: docs-sync --live compara com o npm (release só fica pronta quando bate).
const readPkg = (file) => JSON.parse(readFileSync(file, "utf8"));
writeFileSync(join(out, "version.json"), `${JSON.stringify({
  web: readPkg("package.json").version,
  mobile: readPkg("packages/native/package.json").version,
  a2ui: readPkg("packages/a2ui/package.json").version,
}, null, 2)}\n`);
writeFileSync(join(out, "llms-full.txt"), `# refy\n\n> ${homeDescription}\n\n${ptRoutes.filter((r) => r.md).map((r) => `---\nURL: ${SITE}${r.path}\n\n${r.md.trim()}\n`).join("\n")}`);
console.log(`site-seo: ${routes.length} rotas (${LOCALES.join(", ")}), ${redirects.size} redirecionamentos, ${temporary.length} temporários (302), 404.html, robots.txt, sitemap.xml, llms.txt, llms-full.txt, .md por página, version.json, _redirects em ${out}`);
// O manifesto só servia aos preloads acima; fora do ar ele não tem uso.
rmSync(join(out, ".vite"), { recursive: true, force: true });
