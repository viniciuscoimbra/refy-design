// Núcleo do servidor MCP do Refy, comum ao stdio (mcp.mjs) e ao remoto por HTTP (remote.mjs). Lê só o que vem no pacote instalado (ai/, dist/ e a fundação de
// tokens) e o que o agente passa na chamada. Não escreve no projeto e não executa IA: busca,
// validação e tema são determinísticos. Só refy_theme_extract com url fala com a rede, e só com
// o endereço público que a pessoa passou; refy_compare grava a imagem de diferença na pasta temporária.
// No remoto não há projeto nem computador da pessoa: saem refy_compare e validate por files, e o tema
// de site lê pelo fetch do servidor, sem navegador.
import { readFileSync, readdirSync, realpathSync, mkdtempSync, mkdirSync, symlinkSync, writeFileSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { dirname, join, resolve, relative, isAbsolute, sep, basename } from "node:path";
import { tmpdir } from "node:os";
import { buildIndex, searchCatalog, normalize } from "./search.mjs";
import { checkContract, loadTypeScript, readTypeAliases, readRuntimeExports } from "./contract.mjs";
import { generateTheme, validateTheme } from "./theme.mjs";
import { inspectFiles, localFile } from "./check.mjs";
import { typeCheck } from "./typecheck.mjs";
import { comparePng, decodePng, encodePng } from "./compare.mjs";
import { SITE_PROBE, fetchSite, guardedPage, launchGuarded, observeCss, observeHtml, probeWithBrowser, resolvePublic, themeFromObservations } from "./theme-extract.mjs";
import { auditFolder, auditSite, shellArg } from "./audit.mjs";
import { READING_SCHEMA, mergeReadings, readingRequest, translateDescription, translateHtml } from "./translate.mjs";
import { PARTS_APP_HTML, PARTS_APP_MIME, PARTS_APP_URI, partsMarkdown, partsOf } from "./screen-parts.mjs";
// As regras de toda tela iam no fim da ficha, depois de exemplos e tokens (linha 354 de 361 no Chip): quem
// lê a ficha pela metade, como o modelo leve que corta a saída com head, nunca chegava a elas. Em 26/12 uma
// sessão Haiku escreveu h1 solto nas três telas com a regra na ficha. Agora elas vêm logo depois do import.
const withPageRules = (doc, rules) => {
  if (!rules) return doc;
  if (!("import" in doc)) return { ...doc, pageRules: rules };
  return Object.fromEntries(Object.entries(doc).flatMap(([key, value]) => key === "import" ? [[key, value], ["pageRules", rules]] : [[key, value]]));
};

const packageRoot = fileURLToPath(new URL("../../", import.meta.url));
const read = (path) => readFileSync(join(packageRoot, path), "utf8");
// No Worker, arquivo dos estáticos só pode ser lido depois de buscado; no Node não faz nada.
const preload = async (path) => { await globalThis.__refyPreload?.(path); };
const instructions = read("ai/instructions.md");
const foundations = JSON.parse(read("src/tokens/foundations.tokens.json"));

// Um contexto por versão do catálogo: ai/ e os .d.ts de dist/ de uma raiz de pacote. A raiz do
// pacote é a versão deste servidor; o Worker leva também a versão anterior publicada, em
// mcp-versions/<versão>/, para o agente ler a API que o consumidor consegue instalar.
function loadContext(root) {
  const aiRoot = realpathSync(join(root, "ai"));
  const catalog = JSON.parse(readFileSync(join(aiRoot, "catalog.json"), "utf8"));
  const choices = readFileSync(join(aiRoot, "control-choices.md"), "utf8");
  const documents = new Map();
  const documentFor = (component) => {
    if (!documents.has(component.id)) {
      const path = realpathSync(resolve(aiRoot, component.document));
      const local = relative(aiRoot, path);
      if (isAbsolute(local) || local.startsWith(".." + sep)) throw Error(`Documento fora do catálogo: ${component.id}`);
      documents.set(component.id, JSON.parse(readFileSync(path, "utf8")));
    }
    return documents.get(component.id);
  };
  let aliases, runtimeExports, providers;
  // ThemeProvider e LocaleProvider ficam fora das famílias; versões antigas do catálogo não os têm.
  const providerFor = (name) => {
    const entry = (catalog.providers ?? []).find((p) => normalize(p.name) === normalize(name));
    if (!entry) return null;
    providers ??= JSON.parse(readFileSync(join(aiRoot, entry.document), "utf8"));
    return providers.find((p) => p.name === entry.name) ?? null;
  };
  // Template: os arquivos copiáveis de uma tela inteira; versões antigas do catálogo não têm.
  const templateFor = async (id) => {
    const entry = (catalog.templates ?? []).find((t) => normalize(t.id) === normalize(id));
    if (!entry) return null;
    const path = realpathSync(resolve(aiRoot, entry.document));
    const local = relative(aiRoot, path);
    if (isAbsolute(local) || local.startsWith(".." + sep)) throw Error(`Documento fora do catálogo: ${entry.id}`);
    await preload(path);
    return { ...entry, ...JSON.parse(readFileSync(path, "utf8")) };
  };
  // Documento inteiro da família, com os exemplos. No Worker os exemplos ficam nos arquivos
  // estáticos, ao lado do documento (Nome.examples.json); no pacote local já vêm no documento.
  const fullDocumentFor = async (component) => {
    const document = documentFor(component);
    if (document.examples || !globalThis.__refyPreload) return document;
    const path = realpathSync(resolve(aiRoot, component.document)).replace(/\.json$/, ".examples.json");
    await preload(path);
    // Mesma ordem do documento do pacote: os exemplos vêm logo depois de types.
    const examples = JSON.parse(readFileSync(path, "utf8"));
    const entries = Object.entries(document);
    const at = entries.findIndex(([key]) => key === "types") + 1 || entries.length;
    return Object.fromEntries([...entries.slice(0, at), ["examples", examples], ...entries.slice(at)]);
  };
  return {
    catalog,
    templateFor,
    providerFor,
    choices,
    documentFor,
    fullDocumentFor,
    index: buildIndex(catalog, documentFor, choices),
    typeAliases: () => (aliases ??= readTypeAliases(join(root, "dist"))),
    exportedNames: () => (runtimeExports ??= readRuntimeExports(join(root, "dist"))),
    header: { package: catalog.package, packageVersion: catalog.packageVersion, sourceSha256: catalog.sourceSha256 },
  };
}
const current = loadContext(packageRoot);
const { catalog, choices } = current;
const header = current.header;
let others;
function otherVersions() {
  if (others) return others;
  others = new Map();
  const dir = process.env.REFY_MCP_VERSIONS || join(packageRoot, "mcp-versions");
  let names = [];
  try { names = readdirSync(dir); } catch { return others; }
  for (const name of names) {
    try {
      const context = loadContext(join(dir, name));
      if (context.catalog.packageVersion !== catalog.packageVersion) others.set(context.catalog.packageVersion, context);
    } catch {}
  }
  return others;
}
const availableVersions = () => [catalog.packageVersion, ...otherVersions().keys()].sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
function contextFor(version) {
  if (version === undefined || version === null || version === "" || version === catalog.packageVersion) return current;
  const found = otherVersions().get(String(version));
  if (found) return found;
  throw Error(`A versão ${version} não está neste servidor. Versões disponíveis: ${availableVersions().join(", ")}.`);
}
const VERSION = { type: "string", description: "Package version whose API to read, e.g. 1.2.0. Defaults to the version this server ships; an unknown version returns an error listing the available ones." };
// Na extensão do Claude Desktop a pasta do projeto é opcional: sem ela (variável vazia ou com o
// marcador não preenchido), o servidor não lê arquivo nenhum da máquina e usa uma pasta vazia.
let noProject;
const projectRoot = () => {
  const chosen = process.env.REFY_MCP_PROJECT;
  if (chosen === undefined) return realpathSync(process.cwd());
  if (!chosen.trim() || chosen.includes("${")) return (noProject ??= realpathSync(mkdtempSync(join(tmpdir(), "refy-sem-projeto-"))));
  return realpathSync(chosen);
};

function findComponent(name, context = current) {
  const { catalog, documentFor, index } = context;
  const wanted = normalize(name);
  const direct = catalog.components.find((c) => normalize(c.id) === wanted || normalize(c.publicName ?? "") === wanted);
  if (direct) return { component: direct };
  const owners = catalog.components.filter((c) => (documentFor(c).api ?? []).some((m) => normalize(m.name) === wanted));
  if (owners.length === 1) return { component: owners[0], member: name };
  if (owners.length > 1) throw Error(`${name} aparece em mais de uma família: ${owners.map((c) => c.id).join(", ")}. Use o nome da família.`);
  const suggestions = searchCatalog(index, name, { limit: 3 }).results.map((r) => r.id);
  throw Error(`Família desconhecida: ${name}.${suggestions.length ? ` Parecidas: ${suggestions.join(", ")}.` : ""}`);
}

function typeScriptDir(roots) {
  for (const root of roots)
    try { return dirname(createRequire(join(root, "package.json")).resolve("typescript/package.json")); } catch {}
  return null;
}

async function validate({ code, filename = "Tela.tsx", files, version, theme }, mode = LOCAL) {
  const versioned = contextFor(version);
  if (mode.remote && typeof code !== "string") throw Error("No servidor remoto passe o código da tela em code; ele não lê arquivos da sua máquina.");
  const roots = [projectRoot(), packageRoot];
  const ts = await loadTypeScript(roots);
  if (!ts) throw Error("A validação usa o TypeScript do projeto: npm install --save-dev typescript.");
  try {
    return await validateWith(ts, { code, filename, files, theme, version }, versioned, roots, mode);
  } finally {
    ts.close();
  }
}

async function validateWith(ts, { code, filename, files, theme, version }, versioned, roots, mode) {
  const { catalog, documentFor } = versioned;
  const context = { catalog, documentFor, aliases: versioned.typeAliases(), exports: versioned.exportedNames() };
  const contract = [], used = new Set();
  let staticReport;
  if (typeof code === "string") {
    if (!/^[\w.-]+\.(?:tsx|jsx|ts|js|mjs|cjs|css)$/.test(basename(filename))) throw Error("filename precisa terminar em .tsx, .jsx, .ts, .js, .mjs, .cjs ou .css.");
    const name = basename(filename);
    const temp = mkdtempSync(join(tmpdir(), "refy-mcp-"));
    try {
      mkdirSync(join(temp, "node_modules"));
      symlinkSync(typeScriptDir(roots), join(temp, "node_modules", "typescript"), "junction");
      writeFileSync(join(temp, name), code);
      staticReport = await inspectFiles(temp, [name], catalog, theme ? { theme } : {});
    } finally {
      rmSync(temp, { recursive: true, force: true });
    }
    if (!name.endsWith(".css")) {
      const result = checkContract(ts, code, name, context);
      contract.push(...result.findings);
      result.components.forEach((c) => used.add(c));
    }
  } else if (Array.isArray(files) && files.length) {
    const root = projectRoot();
    staticReport = await inspectFiles(root, files, catalog, theme ? { theme } : {});
    for (const file of staticReport.scanned ?? files) {
      if (/\.css$/.test(file)) continue;
      const { absolute, file: rel } = localFile(root, file);
      const result = checkContract(ts, readFileSync(absolute, "utf8"), rel, context);
      contract.push(...result.findings);
      result.components.forEach((c) => used.add(c));
    }
  } else throw Error("Passe code (o código da tela) ou files (caminhos dentro do projeto).");
  const types = await screenTypes({ code, filename, files, version, roots, scanned: staticReport.scanned }, mode);
  const staticFindings = (staticReport.findings ?? []).map((f) => ({ ...f, severity: f.severity ?? "error" }));
  const blocking = [...staticFindings.filter((f) => f.severity === "error" && !f.exception), ...contract.filter((f) => f.severity === "error"), ...(types.errors ?? [])];
  return {
    ...versioned.header,
    passed: blocking.length === 0,
    errors: blocking.length,
    contract: { findings: contract, components: [...used].sort(), aliasesVerified: context.aliases.size > 0, exportsVerified: context.exports.size > 0 },
    static: staticReport,
    types,
    limits: [
      types.ran
        ? "Confere a API documentada, regras estáticas e os tipos com o TypeScript do projeto; não roda o navegador."
        : "Confere a API documentada e regras estáticas; os tipos não foram conferidos (veja types.reason) e o navegador não roda.",
      "Valores vindos de variável, spread ou expressão não são conferidos.",
      ...(catalog.limits ?? []),
    ],
  };
}

// Os tipos só se conferem com o TypeScript da máquina de quem usa: o Worker do plano gratuito tem
// 10 ms de CPU por pedido, e montar o lib.dom leva perto de um segundo.
async function screenTypes({ code, filename, files, version, roots, scanned }, mode) {
  if (mode.remote) return { ran: false, reason: "O servidor remoto não confere tipos. Rode o tsc do projeto, ou use o servidor local (refy-mcp, ou o plugin refy-local), que devolve os erros de tipo aqui." };
  if (version && version !== catalog.packageVersion) return { ran: false, reason: `Os tipos vêm do pacote instalado (${catalog.packageVersion}), não da ${version} pedida.` };
  if (typeof code === "string") {
    if (!/\.tsx?$/.test(filename)) return { ran: false, reason: "Só arquivos .ts e .tsx têm tipos a conferir." };
    return typeCheck({ code, filename, roots });
  }
  const typed = (scanned ?? files).filter((file) => /\.tsx?$/.test(file));
  if (!typed.length) return { ran: false, reason: "Nenhum arquivo .ts ou .tsx entre os conferidos." };
  return typeCheck({ files: typed, root: projectRoot(), roots });
}

const LOCAL = { remote: false };
const themeContext = { catalog, foundations };
const themeUsage = (name) =>
  `import '@refy-design/web/tokens.css';\nimport { ThemeProvider } from '@refy-design/web';\nimport theme from './${name}.theme.json';\n\n<ThemeProvider theme={theme} mode="system">{/* app */}</ThemeProvider>`;

const slug = (text) => String(text).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "meu-tema";
async function extractTheme({ url, html, css, observations, name, label, description, browser = "auto" }, mode = LOCAL) {
  const notes = [];
  let found, source = url, reading;
  if (Array.isArray(observations) && observations.length) {
    found = observations;
    reading = "estilos computados no navegador do agente";
  } else if (typeof html === "string" || typeof css === "string" || Array.isArray(css)) {
    found = [...observeHtml(html ?? ""), ...[].concat(css ?? []).flatMap((c) => observeCss(c))];
    reading = "HTML e CSS passados na chamada";
  } else if (typeof url === "string") {
    if (browser !== "never" && !mode.remote) {
      try {
        const probe = await probeWithBrowser(url, [projectRoot(), packageRoot]);
        if (probe?.observations?.length) { found = probe.observations; reading = "estilos computados no Playwright do projeto"; }
      } catch (error) { notes.push(`O navegador do projeto não abriu o site (${error.message.split("\n")[0]}); li o HTML e o CSS servidos.`); }
    }
    if (!found) {
      const site = await (mode.fetchSite ?? fetchSite)(url);
      found = [...observeHtml(site.html), ...site.css.flatMap((c) => observeCss(c))];
      reading = `HTML e ${site.stylesheets.length} folha(s) de estilo servidas`;
      if (site.failed.length) notes.push(`Folhas que não abriram: ${site.failed.slice(0, 3).join("; ")}.`);
    }
  } else throw Error("Passe url, ou html/css, ou observations (resultado da sonda refy://theme-probe rodada no navegador).");
  const host = (() => { try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return null; } })();
  const themeName = name ? String(name) : slug(host ?? "meu-tema");
  let result;
  try {
    result = themeFromObservations(found, { name: themeName, label: label ?? (host ? `Tema de ${host}` : themeName), description, source: host }, themeContext);
  } catch (error) {
    throw Error(`${error.message} Lido: ${reading}, ${found.length} observações. Se o site monta a tela por JavaScript ou dentro de um iframe, rode a sonda refy://theme-probe no navegador (no frame da tela, quando ela devolver frames) e passe o resultado em observations.`);
  }
  return {
    ...header,
    source: { url: url ?? null, reading, observations: found.length },
    ...result,
    notes: [...notes, ...result.notes],
    file: `${result.theme.name}.theme.json`,
    usage: themeUsage(result.theme.name),
    rights: "Cores, fontes e marca do site pertencem a quem o fez. Use o tema no seu projeto como ponto de partida; não publique como tema do Refy nem como marca de outra pessoa.",
    next: "Grave o tema em <name>.theme.json no projeto, mostre as decisões (evidence) à pessoa e monte uma tela de exemplo com ThemeProvider para ela ver o resultado.",
  };
}
// HTML da página: no computador, o Playwright do projeto devolve o que o navegador montou (sites
// feitos em JavaScript); sem ele, ou no remoto, o HTML servido.
async function pageHtml(url, mode) {
  const notes = [];
  if (!mode.remote)
    for (const root of [projectRoot(), packageRoot]) {
      let playwright;
      for (const name of ["playwright", "@playwright/test"]) {
        try { playwright = await import(createRequire(join(root, "package.json")).resolve(name)); break; } catch {}
      }
      if (!playwright) continue;
      try {
        const chromium = playwright.chromium ?? playwright.default?.chromium;
        const { url: checked } = await resolvePublic(url);
        const browser = await launchGuarded(chromium);
        try {
          const page = await guardedPage(browser, { viewport: { width: 1440, height: 900 } });
          await page.goto(checked.href, { waitUntil: "networkidle", timeout: 30_000 });
          return { html: await page.content(), reading: "página montada no Playwright do projeto", notes };
        } finally { await browser.close(); }
      } catch (error) {
        notes.push(`O navegador do projeto não abriu o site (${error.message.split("\n")[0]}); li o HTML servido.`);
        break;
      }
    }
  const site = await (mode.fetchSite ?? fetchSite)(url);
  return { html: site.html, reading: "HTML servido", notes };
}

function searchTemplatesFor(context, text) {
  return (context.catalog.templates ?? [])
    .filter((t) => normalize(`${t.id} ${t.title} ${Object.values(t.locales ?? {}).map((l) => l.title).join(" ")}`).includes(normalize(text).split(/[-\s]/)[0]))
    .slice(0, 5)
    .map((t) => t.id);
}

async function translate({ url, html, description, reading, version }, mode = LOCAL) {
  const context = contextFor(version);
  let result, observed = true;
  if (typeof html === "string" && html.trim()) result = { ...translateHtml(html, context.index, { url }), reading: "HTML passado na chamada" };
  else if (typeof url === "string" && url.trim()) {
    const page = await pageHtml(url, mode);
    const read = translateHtml(page.html, context.index, { url });
    result = { ...read, reading: page.reading, ...(page.notes.length || read.notes ? { notes: [...page.notes, ...(read.notes ?? [])] } : {}) };
  } else if (typeof description === "string" && description.trim()) {
    // Sem a leitura da IA, descrição em texto só devolve o pedido de leitura: com a montagem da regra
    // na mão, o Haiku a usava ou a ignorava e não mandava a leitura (rodadas de 24/12).
    if (!(reading && typeof reading === "object")) return { ...context.header, ...screenReading(description, context) };
    result = translateDescription(description, context.index);
    observed = false;
  } else throw Error("Passe url (endereço público do site), html (o HTML da página, de preferência o renderizado no navegador) ou description (as partes da tela em texto).");
  if (reading && typeof reading === "object") {
    const merged = mergeReadings(result, reading, context.index, { observed });
    const parts = partsOf(merged.assembly, context.index);
    const CONFIRM = { pt: "É isso? Falta ou sobra alguma parte?", en: "Is this it? Is any part missing or extra?", es: "¿Es esto? ¿Falta o sobra alguna parte?" };
    const show = Object.fromEntries(["pt", "en", "es"].map((l) => [l, partsMarkdown(parts, l, CONFIRM[l])]));
    return { ...context.header, ...result, merged, parts, show, next: SHOW_FIRST + " " + (merged.doubts.length || merged.suggestions.length ? "Build from merged.assembly. Before writing code, list its regions to the person in their words and ask what is missing or extra; then show each doubt (its question and the preview of each option) and each suggestion (a region only your reading saw), and apply only what they confirm. Content they did not give goes in as visible placeholder text, never as a question." : "Both readings agree. Before writing code, list the regions of merged.assembly to the person in their words and ask what is missing or extra; then build with refy_component and refy_template, and run refy_validate.") };
  }
  return { ...context.header, ...result, readingRequest: readingRequest(result.regions, context.index) };
}

// A IA barata chama a busca sempre e o tradutor nunca (benchmark de 24/12: 0 em 12 sessões). Com a
// montagem da regra na resposta, 16 sessões do Haiku aceitaram ou ignoraram a montagem e nenhuma
// mandou a própria leitura, que é a parte que acerta. Para tela inteira a busca pede primeiro a
// leitura (templates e candidatos) e a montagem só sai com ela.
// A pessoa precisa VER as partes: dizer "vou montar com estas partes" sem mostrá-las não serve.
const SHOW_FIRST = "Paste show (in the person's language, as it is: markdown with the parts in order and a preview link each) into your reply before anything else.";

export function screenReading(description, context = contextFor()) {
  const result = translateDescription(description, context.index);
  const quoted = String(description).replace(/"/g, "'");
  // Pergunta pronta, em texto: o modelo barato copia o comando e a frase que vêm prontos e pula a
  // instrução em prosa. Nas conversas medidas contra ficha, o que faltava na tela final eram partes
  // que a pessoa queria e não disse, porque ninguém perguntou.
  const FRAME_WORDS = {
    SiteHeader: { pt: "cabeçalho com menu", en: "header with menu", es: "encabezado con menú" },
    Hero: { pt: "apresentação no topo", en: "opening section at the top", es: "presentación arriba" },
    SiteFooter: { pt: "rodapé", en: "footer", es: "pie de página" },
    AppShell: { pt: "menu do app (se esta tela não estiver dentro de um app que já tem menu)", en: "app menu (unless the screen sits inside an app that already has one)", es: "menú de la app (si la pantalla no está dentro de una app que ya tiene menú)" },
  };
  const parts = (locale) => [...new Set(result.regions.flatMap((r) => r.basis === "frame" ? (FRAME_WORDS[r.refy[0]]?.[locale] ?? []) : [r.region.replace(/[.\s]+$/, "")]))];
  const content = result.regions.some((r) => r.basis !== "frame");
  const ask = !content ? {
    pt: "Que partes esta tela precisa ter? Diga o que a pessoa vê e faz nela, de cima para baixo.",
    en: "Which parts does this screen need? Say what people see and do on it, from top to bottom.",
    es: "¿Qué partes necesita esta pantalla? Di qué ve y qué hace la persona en ella, de arriba abajo.",
  } : {
    pt: `Vou montar a tela com estas partes: ${parts("pt").join("; ")}. Falta alguma parte que você quer, ou sobra alguma?`,
    en: `I will build the screen with these parts: ${parts("en").join("; ")}. Is any part you want missing, or is any extra?`,
    es: `Voy a armar la pantalla con estas partes: ${parts("es").join("; ")}. ¿Falta alguna parte que quieras, o sobra alguna?`,
  };
  const shown = partsOf(result.regions, context.index, { ruleOnly: true });
  const MISSING = { pt: "Falta alguma parte que você quer, ou sobra alguma?", en: "Is any part you want missing, or is any extra?", es: "¿Falta alguna parte que quieras, o sobra alguna?" };
  return {
    step: "reading-required",
    firstQuestion: {
      ask,
      parts: shown,
      show: content ? Object.fromEntries(["pt", "en", "es"].map((l) => [l, partsMarkdown(shown, l, MISSING[l])])) : ask,
      how: "Ask this first, before any other question: paste show in the person's language into your reply exactly as it is (it is markdown, a numbered list of the parts with a preview link each, so the person sees the parts), then stop and wait. Add what they name as regions of your reading.",
    },
    readingRequest: readingRequest(result.regions, context.index),
    next: `Whole screen: before choosing families, pick the template (readingRequest.templates) and the family for each region (readingRequest.candidates), then send that reading in one line to get the assembly: refy_translate with description and reading, or CLI npx -p @refy-design/web refy translate --reading '{"screen":"site|app|form|flow","regions":[{"name":"...","purpose":"...","family":"...","template":"..."}]}' "${quoted}". Build from merged.assembly. Ask the person only about the screen, and start with the parts: list the regions you will build, in their words, and ask what is missing or extra (people leave out parts they want, like testimonials or a 'my bookings' tab, unless asked). Then each doubt, with its plain question and preview links. Content they did not give (prices, policies, payment terms) goes in as visible placeholder text, never as a question.`,
  };
}

const TOOLS = [
  {
    name: "refy_search",
    title: "Search components by need",
    description:
      "Finds the Refy component families that fit a screen need written in plain English, Portuguese or Spanish (\"confirm before deleting\", \"searchable dropdown\"). Returns ranked families, each with the reason it matched, how to use it, when to pick another family and the import line. Use it first, when you know what the screen needs but not which component does it. If you already know the family name, call refy_component instead; to browse whole groups of components, call refy_collections. Read-only and deterministic: it searches the catalog bundled with the server and returns an empty list, not an error, when nothing matches.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "What the screen needs, in natural language, e.g. \"pick a date range\"." },
        limit: { type: "integer", minimum: 1, maximum: 20, default: 5, description: "Maximum number of families to return, 1 to 20." },
        collection: { type: "string", description: "Only search this collection id (core, media, geolocation, conversation, analytics...). Get the ids from refy_collections." },
        version: VERSION,
      },
      required: ["query"],
    },
    run: ({ query, limit, collection, version }) => {
      const context = contextFor(version);
      const wanted = Number.isInteger(Number(limit)) && Number(limit) > 0 ? Number(limit) : 5;
      const result = searchCatalog(context.index, String(query ?? ""), { limit: Math.min(20, wanted), collection });
      if (!result.next) return { ...context.header, ...result, empty: result.results.length === 0, next: "Leia a API da família escolhida com refy_component antes de escrever o código." };
      return { ...context.header, ...result, empty: result.results.length === 0, translation: screenReading(String(query), context) };
    },
  },
  {
    name: "refy_component",
    title: "Read a component's API",
    description:
      "Returns the real API of one Refy component family or documented member (e.g. Button, CardHeader, D3Chart): props with types and which are required, the fields or accepted values of each type the props name (types), code examples, usage guidance, alternatives, keyboard behavior, maturity, AI test results when the family was measured (aiTests) and React Native support. Call it after refy_search picks a family and before writing code, so props come from the API and not from memory. To find a family by need, use refy_search; to check code you already wrote, use refy_validate. Read-only. An unknown name returns an error with the closest family names; a member shared by several families asks for the family name.",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string", description: "Family id, documented member name or provider (ThemeProvider, LocaleProvider), e.g. Button, Combobox, CardHeader. Case-insensitive." },
        version: VERSION,
      },
      required: ["name"],
    },
    run: async ({ name, version }) => {
      const context = contextFor(version);
      const provider = context.providerFor(String(name));
      if (provider) return { ...context.header, ...provider, kind: "provider" };
      const { component, member } = findComponent(String(name), context);
      return withPageRules({ ...context.header, ...(await context.fullDocumentFor(component)), maturity: component.maturity, mobile: component.mobile, ...(member ? { resolution: { family: component.id, apiMember: member } } : {}) }, context.catalog?.pageRules);
    },
  },
  {
    name: "refy_collections",
    title: "List component collections",
    description:
      "Lists the collections of the Refy catalog (core plus specialized ones such as media, geolocation, conversation and analytics) with the id, label, description and the families that belong to each. Use it to see what the library covers or to get a collection id for the collection filter of refy_search. To find a component for a specific need, use refy_search instead; for one family's props, use refy_component. Read-only. With no query it returns every collection; a query that matches nothing returns an empty list.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Optional text to filter collections by id, label, description or keywords, e.g. \"map\". Leave empty to list all." },
        version: VERSION,
      },
    },
    run: ({ query = "", version }) => {
      const { catalog, header } = contextFor(version);
      const wanted = normalize(query);
      const collections = (catalog.collections ?? []).filter((c) => !wanted || normalize([c.id, c.label, c.description, ...(c.keywords ?? [])].join(" ")).includes(wanted));
      return {
        ...header,
        collections: collections.map((c) => ({ ...c, members: catalog.components.filter((m) => (m.collections ?? []).includes(c.id)).map((m) => m.id) })),
      };
    },
  },
  {
    name: "refy_validate",
    title: "Check screen code against Refy",
    description:
      "Checks screen code that uses Refy against the real component API and the library rules: missing required props, values outside an accepted union, props the component does not have, raw HTML controls where a Refy component exists, literal colors or fonts instead of theme tokens, imports from internal paths, and, on the local server, type errors from the project's TypeScript (types.errors, with line and message, such as a method called on a string | Date or a missing field in an item). Returns a list of findings with line, rule and fix; an empty list means the code passed. Call it after writing or changing a screen, and fix every finding before showing the result. It checks code only; to check a theme object, use refy_theme_validate. Read-only: it never edits files. Takes the screen code in code or project paths in files.",
    inputSchema: {
      type: "object",
      properties: {
        code: { type: "string", description: "Source of the screen to check (TSX, JSX, TS, JS or CSS). Required unless files is given." },
        filename: { type: "string", description: "File name for code; its extension sets the language. Defaults to a .tsx file." },
        files: { type: "array", items: { type: "string" }, description: "Paths inside the current project to check instead of code." },
        theme: { type: "object", description: "The project's theme (a RefyTheme, or an object holding several themes). Tokens it declares are not reported as unverified. With files and no theme, the first of theme.json, src/tema.json or src/theme.json is used." },
        version: VERSION,
      },
    },
    run: validate,
  },
  {
    name: "refy_theme_generate",
    title: "Generate a theme",
    description:
      "Generates a complete Refy theme, light and dark, from one primary color plus optional corner radius, density and fonts. Returns the theme object for ThemeProvider, already checked for known tokens, resolvable references and WCAG AA contrast, plus how to use it and its limits. Use it to give a product its own look from a brand color. To copy the look of an existing website, use refy_theme_extract; to check a theme someone wrote by hand, use refy_theme_validate. Read-only: it returns the theme and writes nothing. An invalid name or color returns an error.",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string", description: "Theme id: lowercase letters, digits and hyphens, e.g. acme." },
        label: { type: "string", description: "Display name shown in theme pickers. Defaults to the name." },
        description: { type: "string", description: "One sentence about the theme, shown next to the label." },
        primary: { type: "string", description: "Primary brand color in hex, e.g. #2163ad." },
        radius: { type: "string", enum: ["sharp", "default", "round"], description: "Corner shape: sharp, default or round." },
        density: { type: "string", enum: ["compact", "default", "comfortable"], description: "Spacing and control size: compact, default or comfortable." },
        fontBody: { type: "string", description: "CSS font family for body text, e.g. Inter." },
        fontHeading: { type: "string", description: "CSS font family for headings. Defaults to fontBody." },
        fontMono: { type: "string", description: "CSS font family for code." },
      },
      required: ["name", "primary"],
    },
    run: (input) => {
      const result = generateTheme(input, themeContext);
      return {
        ...header,
        ...result,
        usage: themeUsage(result.theme.name),
        limits: ["Contraste conferido para pares com cor hexadecimal; color-mix e gradientes precisam do navegador.", "Cores de estado (sucesso, erro, info) vêm da fundação."],
      };
    },
  },
  {
    name: "refy_translate",
    title: "Translate a site or screen into Refy",
    // MCP Apps: o Claude e o ChatGPT desenham as partes da tela dentro da conversa.
    _meta: { ui: { resourceUri: PARTS_APP_URI }, "openai/outputTemplate": PARTS_APP_URI },
    description:
      "Reads an existing screen and says, region by region, what Refy uses there: a whole template, a ready family, a composition, the closest family to extend (with what is lost) or a gap. Use it before rebuilding a website or migrating a screen, and when a request describes a whole page (\"clinic site with services and booking\") rather than one control. It compares by behavior, not by name: a select with search becomes Combobox, a field labelled phone becomes PhoneInput, a CPF field is flagged as a gap. Takes url (public address; read with the project's Playwright when available, otherwise the served HTML), html (best: the rendered page) or description (plain text in English, Portuguese or Spanish). For url or html it returns regions with evidence, decision and reason, form fields, templates, gaps, a tree and readingRequest; for a description it returns only readingRequest. Answer readingRequest with your own reading and call again with reading: merged.assembly takes your pieces where the rule only matched words and keeps the rule's fixed choices, with doubts and suggestions to confirm with the person. Read-only. For colors and fonts use refy_theme_extract.",
    inputSchema: {
      type: "object",
      properties: {
        url: { type: "string", description: "Public address of the page to translate, http or https." },
        html: { type: "string", description: "HTML of the page, instead of url. For sites built with JavaScript, pass document.documentElement.outerHTML after the page loads." },
        description: { type: "string", description: "The parts of the screen in plain text, e.g. \"landing page with hero, testimonials, FAQ, plans and footer\"." },
        reading: { ...READING_SCHEMA, description: "Your own reading of the same original, in the closed format of readingRequest. Families and templates only from its candidates." },
        version: VERSION,
      },
    },
    run: translate,
  },
  {
    name: "refy_template",
    title: "Read a whole-screen template",
    description:
      "Returns the files of one refy template, a whole screen built only with Refy families (Pix transfer, checkout, bank home, booking, sign-in, dashboard...), ready to copy into the project and adapt. Use it when refy_search or refy_translate points to a template, instead of composing the same screen piece by piece. Without id it lists every template with its purpose and the families it uses. Read-only. An unknown id returns an error with the closest templates.",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string", description: "Template id, e.g. pix-01, checkout-01, login-02. Leave empty to list all templates." },
        version: VERSION,
      },
    },
    run: async ({ id, version }) => {
      const context = contextFor(version);
      const list = context.catalog.templates ?? [];
      if (!id) return { ...context.header, templates: list.map(({ id, title, description, category, families, url }) => ({ id, title, description, category, families, url })), next: "Call refy_template with the id of the screen that fits." };
      const template = await context.templateFor(String(id));
      if (!template) {
        const close = searchTemplatesFor(context, String(id));
        throw Error(`Template desconhecido: ${id}.${close.length ? ` Parecidos: ${close.join(", ")}.` : ` Ids: ${list.map((t) => t.id).join(", ")}.`}`);
      }
      return { ...context.header, ...template, next: "Copy the files into the project (page.tsx shows how to mount it), keep the imports from @refy-design/web, change texts and data, and check the result with refy_validate. photos.ts, when present, holds sample images to replace." };
    },
  },
  {
    name: "refy_theme_extract",
    title: "Extract a theme from a website",
    description:
      "Reads the colors, fonts and corner radii of a public website and builds a Refy theme, light and dark, checked for WCAG AA contrast, with the evidence behind each choice. Use it when someone wants their product to look like a site they like. To start from a single brand color instead, use refy_theme_generate. Takes url (read with the project's Playwright when available, otherwise from the served HTML and CSS), or html and css, or observations from the refy://theme-probe script run in the agent's browser, which is the most faithful reading for sites built with JavaScript. Read-only: it fetches the page and returns the theme without writing files. The colors and fonts belong to the site's owner, so use the result as a starting point. An unreachable site returns an error.",
    inputSchema: {
      type: "object",
      properties: {
        url: { type: "string", description: "Public address of the site, http or https." },
        html: { type: "string", description: "Page HTML, instead of url." },
        css: { type: "array", items: { type: "string" }, description: "Stylesheet contents, instead of url." },
        observations: { type: "array", items: { type: "object" }, description: "The observations field returned by the refy://theme-probe script." },
        name: { type: "string", description: "Theme id: lowercase letters, digits and hyphens. Defaults to the site's domain." },
        label: { type: "string", description: "Display name shown in theme pickers. Defaults to the name." },
        description: { type: "string", description: "One sentence about the theme, shown next to the label." },
        browser: { type: "string", enum: ["auto", "never"], description: "auto tries the project's Playwright before the served HTML; never reads only the served HTML." },
      },
    },
    run: extractTheme,
  },
  {
    name: "refy_audit",
    title: "Audit conformance with Refy",
    description:
      "Audits how closely a website or project follows Refy and returns a conformance grade built only from published criteria: theme token use for color, font, radius and shadow; Refy component families versus raw controls; and static accessibility checks. Use it when someone asks whether a site or repository conforms to Refy, or wants the grade behind a refy audit badge. To check one screen's code while writing it, use refy_validate instead. Takes url (a public address; the served HTML and its stylesheets are read) or folder (a path inside the project; .css, .html, .jsx and .tsx files are read, node_modules, build output folders and generated pages are skipped, and each identical stylesheet or style block counts once). Read-only: it fetches or reads and writes nothing. Returns each criterion with conforming and total counts, the grade with how many criteria were measured, and hashes of what was read. Anything it cannot measure is reported as not measured, and a site without the Refy token contract gets no grade.",
    inputSchema: {
      type: "object",
      properties: {
        url: { type: "string", description: "Public address of the page to audit, http or https." },
        folder: { type: "string", description: "Folder inside the project to audit, relative to the project root, such as src or a dot for all of it." },
        exclude: { type: "array", items: { type: "string" }, description: "Paths inside the project to leave out of a folder audit, such as a draft folder; the exclude list in refy-agent.config.json also applies." },
        includeGenerated: { type: "boolean", default: false, description: "Also read pages from a site generator (HTML with a generator meta tag), which a folder audit skips by default." },
      },
    },
    run: async ({ url, folder, exclude = [], includeGenerated = false }, mode = LOCAL) => {
      let report;
      if (typeof url === "string" && url) {
        const site = await (mode.fetchSite ?? fetchSite)(url);
        // O Worker tem 10 ms de CPU por pedido: 6 ms medidos em 278 KB, 12 ms em 1,4 MB (30/12/2026).
        const bytes = (text) => new TextEncoder().encode(text).length;
        const size = bytes(site.html) + site.css.reduce((n, c) => n + bytes(c), 0);
        if (mode.remote && size > REMOTE_AUDIT_LIMIT) throw Error(`The page and its stylesheets have ${Math.round(size / 1024)} KB, above the ${REMOTE_AUDIT_LIMIT / 1024} KB the remote server audits. Run it locally: npx -p ${catalog.package} refy audit ${shellArg(url)}`);
        report = await auditSite(site);
      }
      else if (typeof folder === "string" && folder && !mode.remote) report = await auditFolder(mode.root ?? projectRoot(), folder, { exclude: Array.isArray(exclude) ? exclude : [], includeGenerated: includeGenerated === true });
      else throw Error(mode.remote ? "Pass url: the public address of the page to audit." : "Pass url (a public page) or folder (a folder inside the project).");
      const target = report.target.kind === "url" ? report.target.url : report.target.path;
      return {
        ...header,
        ...report,
        date: new Date().toISOString().slice(0, 10),
        measuredWith: { package: catalog.package, version: catalog.packageVersion },
        reproduce: report.reproduce.replace(`npx -p ${catalog.package} `, `npx -p ${catalog.package}@${catalog.packageVersion} `),
        criteriaPage: "https://refy.design/docs/auditoria-de-conformidade",
      };
    },
  },
  {
    name: "refy_compare",
    title: "Compare a screen with the original",
    description:
      "Compares two PNG screenshots of the same size, the original and the screen rebuilt with Refy, and returns the percentage of different pixels, the regions that differ most (pixel positions) and the path of a diff image with the changes in red. Use it in a loop to rebuild an existing screen until it matches. It compares images only; to check the code, use refy_validate. Reads files only inside the project or the temp folder and writes the diff image to the temp folder. Different sizes or a path outside those folders return an error.",
    inputSchema: {
      type: "object",
      properties: {
        original: { type: "string", description: "Path of the original screenshot (PNG), inside the project or the temp folder." },
        candidate: { type: "string", description: "Path of the screenshot of the Refy screen, same size and scale as the original." },
        threshold: { type: "integer", minimum: 0, maximum: 255, default: 24, description: "How much a color channel may vary, 0 to 255, before a pixel counts as different." },
      },
      required: ["original", "candidate"],
    },
    run: ({ original, candidate, threshold }) => {
      const allowed = [projectRoot(), realpathSync(tmpdir())];
      const open = (file) => {
        const path = realpathSync(resolve(projectRoot(), String(file)));
        if (!allowed.some((root) => path === root || path.startsWith(root + sep))) throw Error(`${file} fica fora do projeto e da pasta temporária.`);
        return decodePng(readFileSync(path));
      };
      const result = comparePng(open(original), open(candidate), { threshold: Number.isInteger(threshold) ? threshold : 24 });
      const diffPath = join(mkdtempSync(join(tmpdir(), "refy-compare-")), "diferenca.png");
      writeFileSync(diffPath, encodePng(result.diff));
      const { diff, ...report } = result;
      return {
        ...header,
        ...report,
        diffImage: diffPath,
        next: report.differentPercent === 0 ? "As capturas são iguais." : "Abra diffImage, corrija primeiro a região mais diferente (token do tema, depois composição, depois extensão) e capture de novo.",
      };
    },
  },
  {
    name: "refy_theme_validate",
    title: "Check a theme",
    description:
      "Checks a theme object for Refy's ThemeProvider against the theme contract: every token is one Refy knows, the label exists, references resolve, and text, state and brand colors meet WCAG AA contrast in light and dark mode. Returns whether it passed and each problem with the token and the fix. Use it after editing a theme by hand or before shipping one. Themes from refy_theme_generate and refy_theme_extract are already checked; to check screen code, use refy_validate. Read-only: it never changes the theme.",
    inputSchema: {
      type: "object",
      properties: { theme: { type: "object", description: "The theme object exactly as passed to ThemeProvider." } },
      required: ["theme"],
    },
    run: ({ theme }) => ({ ...header, ...validateTheme(theme, themeContext) }),
  },
];

// Nenhuma ferramenta muda estado de quem chama: leem o pacote e o que vem na chamada. Sem a
// anotação, o protocolo manda o cliente presumir escrita destrutiva e pedir aprovação a cada uso.
// refy_theme_extract, refy_translate e refy_audit leem um site público (mundo aberto); refy_compare grava só na pasta temporária.
for (const tool of TOOLS)
  tool.annotations = { title: tool.title, readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: ["refy_theme_extract", "refy_translate", "refy_audit"].includes(tool.name) };

// Só o remoto confere o npm (o local não tem rede e serve o pacote instalado, que é instalável).
async function withPublished(result, mode) {
  if (!mode.published || !result || typeof result !== "object" || !("packageVersion" in result)) return result;
  const published = await mode.published();
  const warnings = [...(Array.isArray(result.warnings) ? result.warnings : [])];
  if (!published) warnings.push("Não consegui ler o npm agora; a versão publicada não foi conferida.");
  else if (!published.versions.includes(result.packageVersion)) {
    const loaded = availableVersions().includes(published.latest);
    warnings.push(
      `${result.packageVersion} não está publicada no npm; a versão instalável é ${published.latest}.` +
        (loaded ? ` Chame de novo com version: "${published.latest}" para ler a API que o projeto instala.` : ""),
    );
  }
  return { ...result, publishedVersion: published?.latest ?? null, ...(warnings.length ? { warnings } : {}) };
}

const RESOURCES = [
  { uri: "refy://instructions", name: "instructions", title: "Contrato de adoção para agentes", mimeType: "text/markdown", text: () => instructions },
  { uri: "refy://control-choices", name: "control-choices", title: "Escolher e compor controles", mimeType: "text/markdown", text: () => choices },
  { uri: "refy://theme-probe", name: "theme-probe", title: "Sonda de estilos para rodar no navegador", mimeType: "text/javascript", text: () => SITE_PROBE },
  { uri: PARTS_APP_URI, name: "screen-parts", title: "Partes da tela", description: "Draft of the screen, one band per part, drawn inside the conversation.", mimeType: PARTS_APP_MIME, text: () => PARTS_APP_HTML, _meta: { ui: { prefersBorder: true, csp: { resourceDomains: ["https://refy.design"] } } } },
  { uri: "refy://catalog", name: "catalog", title: "Catálogo de famílias", mimeType: "application/json", text: () => JSON.stringify(catalog) },
];
const componentUri = /^refy:\/\/component\/([\w-]+)$/;

const REMOTE_AUDIT_LIMIT = 600 * 1024;
const SERVER_INSTRUCTIONS =
  "Refy is a design system for web and React Native. To build a screen: refy_search with the need, refy_component for the chosen family, write the code, then refy_validate on the result. For a whole page or an existing site: refy_translate first (region by region: template, family, composition or gap), then refy_template for the screen it points to. For the visual identity: refy_theme_generate and refy_theme_validate; to start from a website, refy_theme_extract. To grade how closely a site or project follows Refy, refy_audit. Color, font and radius come from the theme, never from loose CSS.";
const PROTOCOLS = ["2025-06-18", "2025-03-26", "2024-11-05"];

// Ferramenta no remoto: sem as que dependem do computador de quem usa, e sem o campo files.
function toolsFor(mode) {
  if (!mode.remote) return TOOLS;
  return TOOLS.filter((t) => t.name !== "refy_compare").map((t) => {
    if (t.name === "refy_validate") {
      const { files, ...properties } = t.inputSchema.properties;
      return { ...t, description: t.description.replace(", and, on the local server, type errors from the project's TypeScript (types.errors, with line and message, such as a method called on a string | Date or a missing field in an item).", ". Type errors are not checked here: run the project's tsc, or use the local server.").replace(" Takes the screen code in code or project paths in files.", " Takes the screen code in code."), inputSchema: { ...t.inputSchema, properties, required: ["code"] } };
    }
    if (t.name === "refy_translate") return { ...t, description: t.description.replace("url (public address; read with the project's Playwright when available, otherwise the served HTML)", "url (public address; the served HTML is read)") };
    if (t.name === "refy_theme_extract") {
      const { browser, ...properties } = t.inputSchema.properties;
      return { ...t, description: t.description.replace("Takes url (read with the project's Playwright when available, otherwise from the served HTML and CSS)", "Takes url (read from the served HTML and CSS)"), inputSchema: { ...t.inputSchema, properties } };
    }
    if (t.name === "refy_audit") {
      const { folder, exclude, includeGenerated, ...properties } = t.inputSchema.properties;
      return { ...t, description: t.description.replace(" or folder (a path inside the project; .css, .html, .jsx and .tsx files are read, node_modules, build output folders and generated pages are skipped, and each identical stylesheet or style block counts once)", "; to audit project files, use the local server").replace("Read-only: it fetches or reads and writes nothing.", "Read-only: it fetches the page and writes nothing."), inputSchema: { ...t.inputSchema, properties } };
    }
    return t;
  });
}
const REMOTE_NOTE = " This is the remote server: it cannot read files on the user's machine, so pass the code to refy_validate.";

/** Responde uma mensagem JSON-RPC já interpretada. `mode.remote` liga as restrições do servidor por HTTP. */
export async function handle(message, mode = LOCAL) {
  const { method, params = {} } = message;
  const tools = toolsFor(mode);
  switch (method) {
    case "initialize":
      return {
        protocolVersion: PROTOCOLS.includes(params.protocolVersion) ? params.protocolVersion : PROTOCOLS[0],
        capabilities: { tools: {}, resources: {} },
        serverInfo: { name: "refy", title: "Refy", version: catalog.packageVersion },
        instructions: SERVER_INSTRUCTIONS + (mode.remote ? REMOTE_NOTE : ""),
      };
    case "ping":
      return {};
    case "tools/list":
      return { tools: tools.map(({ run, ...tool }) => tool) };
    case "tools/call": {
      const tool = tools.find((t) => t.name === params.name);
      if (!tool) throw Object.assign(Error(`Ferramenta desconhecida: ${params.name}`), { code: -32602 });
      try {
        const result = await withPublished(await tool.run(params.arguments ?? {}, mode), mode);
        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }], structuredContent: result, isError: false };
      } catch (error) {
        return { content: [{ type: "text", text: JSON.stringify({ error: error.message }) }], isError: true };
      }
    }
    case "resources/list":
      return { resources: RESOURCES.map(({ text, _meta, ...r }) => r) };
    case "resources/templates/list":
      return { resourceTemplates: [{ uriTemplate: "refy://component/{name}", name: "component", title: "Documento de uma família", mimeType: "application/json" }] };
    case "resources/read": {
      const fixed = RESOURCES.find((r) => r.uri === params.uri);
      if (fixed) return { contents: [{ uri: fixed.uri, mimeType: fixed.mimeType, text: fixed.text(), ...(fixed._meta ? { _meta: fixed._meta } : {}) }] };
      const match = componentUri.exec(params.uri ?? "");
      if (match) {
        let component;
        try { ({ component } = findComponent(match[1])); }
        catch (error) { throw Object.assign(error, { code: -32002 }); }
        return { contents: [{ uri: params.uri, mimeType: "application/json", text: JSON.stringify(await current.fullDocumentFor(component)) }] };
      }
      throw Object.assign(Error(`Recurso desconhecido: ${params.uri}`), { code: -32002 });
    }
    default:
      throw Object.assign(Error(`Método não suportado: ${method}`), { code: -32601 });
  }
}

export const rpcError = (id, code, message) => ({ jsonrpc: "2.0", id, error: { code, message } });
// Devolve a resposta de uma mensagem, ou undefined para notificação.
export async function answer(message, mode = LOCAL) {
  if (!message || typeof message !== "object" || Array.isArray(message) || typeof message.method !== "string")
    return rpcError(message && typeof message === "object" && "id" in message ? message.id ?? null : null, -32600, "Requisição inválida");
  if (message.id === undefined || message.id === null) return undefined;
  try {
    return { jsonrpc: "2.0", id: message.id, result: await handle(message, mode) };
  } catch (error) {
    return rpcError(message.id, Number.isInteger(error.code) ? error.code : -32603, error.message);
  }
}
