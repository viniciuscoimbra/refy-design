// Lista a frase da ficha de componente que sai em inglês na página em português ou em espanhol.
// A ficha traduz cada frase pelo dicionário (locales/docs.*.json, es.json e, para nome de exemplo, os
// demo.*.json); frase sem entrada aparece em inglês sem aviso. Até a 1.43.0, 51 das 195 fichas no ar
// tinham trecho em inglês assim. O código de exemplo fica em inglês de propósito e não entra aqui.
//
//   node scripts/ficha-locale.mjs            mostra o que falta, por família e idioma
//   node scripts/ficha-locale.mjs --check    reprova se faltar alguma frase
//   node scripts/ficha-locale.mjs --json     o que falta, em JSON, para quem vai traduzir
//   node scripts/ficha-locale.mjs --render <url>   abre as fichas pt e es do site em <url> (o do ar ou o
//                                            build servido) e reprova frase em inglês no texto da tela,
//                                            o que pega também o texto de dentro dos exemplos
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const read = (file) => JSON.parse(readFileSync(join(root, file), "utf8"));
const dir = "src/pages/PlaygroundPage/documentation";

/** As frases que a ficha passa pelo dicionário, com o lugar onde aparecem. */
export function fichaPhrases(doc) {
  const out = [];
  const add = (where, text) => {
    if (typeof text === "string" && /[A-Za-z]/.test(text)) out.push({ where, text });
  };
  add("descrição", doc.description);
  for (const item of doc.usage?.howToUse ?? []) add("como usar", item);
  for (const item of doc.usage?.alternatives ?? []) add("outro componente", item);
  // A coluna de tecla só tem nome de tecla em `código`, que não se traduz.
  for (const row of doc.usage?.keyboard ?? []) add("teclado", row.action);
  for (const example of doc.examples ?? []) {
    add("nome de exemplo", example.label);
    add("exemplo", example.description);
  }
  for (const api of doc.api ?? []) for (const prop of api.props ?? []) add(`prop ${api.name}.${prop.name}`, prop.description);
  for (const type of doc.types ?? []) {
    add(`tipo ${type.name}`, type.description);
    for (const field of [...(type.fields ?? []), ...(type.variants ?? []).flat()]) add(`tipo ${type.name}.${field.name}`, field.description);
  }
  for (const gap of doc.maturity?.gaps ?? []) add("falta para estável", gap);
  for (const prompt of doc.aiTests?.prompts ?? []) add("teste com IA", prompt);
  for (const run of doc.aiTests?.runs ?? []) {
    add("teste com IA", run.note);
    for (const prompt of run.prompts ?? []) add("teste com IA", prompt);
    for (const error of run.errors ?? []) add("teste com IA", error.text);
  }
  return out;
}

export function loadDictionaries() {
  const demoNames = (locale) => {
    const names = {};
    for (const entries of Object.values(read(`src/pages/RefySitePage/locales/demo.${locale}.json`))) {
      for (const [phrase, value] of Object.entries(entries)) if (typeof value === "string") names[phrase] ??= value;
    }
    return names;
  };
  return {
    // Frase que o en.json ou o es.json traduz é escrita em português: na página em português ela já está certa.
    pt: { docs: read("src/pages/RefySitePage/locales/docs.pt.json"), site: {}, source: { ...read("src/pages/RefySitePage/locales/es.json"), ...read("src/pages/RefySitePage/locales/en.json") }, names: demoNames("pt") },
    es: { docs: read("src/pages/RefySitePage/locales/docs.es.json"), site: read("src/pages/RefySitePage/locales/es.json"), names: demoNames("es") },
  };
}

// Nome próprio não se traduz: o Playground do site, o nome de uma família e o nome de um gráfico.
const families = new Set(read("ai/catalog.json").components.map((entry) => entry.id));
const properName = (text) => text === "Playground" || families.has(text) || /^D3 · [A-Z][a-z]+$/.test(text) || /^(Line|Bar)Chart$|^Sparkline$/.test(text);

/** Mesma ordem de consulta do site: translate() em i18n.tsx e, para nome de exemplo, demoLabel. */
export function translated(dict, { where, text }) {
  if (dict.site[text] || dict.docs[text] || dict.source?.[text]) return true;
  return where === "nome de exemplo" && (Boolean(dict.names[text]) || properName(text));
}

/** O aviso de prop obsoleta da tabela de props mora em src/catalog/versions.json, não na documentação. */
export function deprecationPhrases(versions = read("src/catalog/versions.json")) {
  return Object.entries(versions.web?.deprecated ?? {}).map(([key, entry]) => ({ family: key.split(".")[0], where: `prop obsoleta ${key}`, text: entry.use }));
}

export function missingFichaText(docs = readdirSync(join(root, dir)).filter((name) => name.endsWith(".json")).map((name) => read(`${dir}/${name}`)), dictionaries = loadDictionaries(), deprecations = deprecationPhrases()) {
  const missing = [];
  const phrasesOf = (doc) => [...fichaPhrases(doc), ...deprecations.filter((item) => item.family === doc.id)];
  for (const doc of docs) {
    for (const phrase of phrasesOf(doc)) {
      for (const [locale, dict] of Object.entries(dictionaries)) {
        if (!translated(dict, phrase)) missing.push({ locale, ...phrase, family: doc.id });
      }
    }
  }
  return missing;
}

// Palavras de ligação do inglês que não existem em português nem em espanhol. "to" e "from" ficam de fora:
// são nome de prop (Ticket, DeliveryTracker) citado no meio da frase traduzida.
const englishWords = /\b(the|and|with|your|you|is|are|for|when|this|of|it|can|not)\b/gi;
const localWords = /\b(de|que|com|para|não|uma?|os?|as?|el|los|las|la|una?|con|por|del|es|en|se)\b/gi;

/** Frases do texto da tela que estão em inglês. Linha com cara de código fica de fora. */
export function englishLines(lines) {
  return lines.filter((line) => {
    if (/[{};]|=>|^\s*(import|export|const)\b/.test(line)) return false;
    const plain = line.replace(/`[^`]*`|"[^"]*"/g, " ");
    const english = plain.match(englishWords)?.length ?? 0;
    return english >= 2 && english > (plain.match(localWords)?.length ?? 0);
  });
}

/**
 * Roda na página: o texto visível da ficha, por bloco, sem código (pre e code), sem o que o leitor de tela
 * não lê e sem a navegação lateral. Passe para page.evaluate.
 */
export function collectVisibleText() {
  const article = document.querySelector("main article") ?? document.querySelector("main");
  if (!article) return [];
  const lines = new Set();
  const walker = document.createTreeWalker(article, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const element = node.parentElement;
    if (!element || element.closest("pre, code, script, style, nav, [aria-hidden='true']")) continue;
    const block = element.closest("p, li, td, th, h1, h2, h3, h4, figcaption, label, button, a") ?? element;
    for (const line of (block.innerText ?? block.textContent ?? "").split("\n")) if (line.trim().length > 11) lines.add(line.trim());
  }
  return [...lines];
}

async function renderCheck(base) {
  const { chromium } = await import("playwright");
  const response = await fetch(new URL("/sitemap.xml", base));
  if (!response.ok) throw new Error(`${base}/sitemap.xml respondeu ${response.status}: rode npm run build:site antes de servir o build.`);
  const urls = [...(await response.text()).matchAll(/<loc>[^<]*?(\/(?:es\/)?componentes\/(?!colecoes|colecciones)[^<]+)<\/loc>/g)].map((match) => match[1]);
  // CHROMIUM_PATH aponta um Chromium já instalado quando a versão do Playwright do projeto não tem o seu.
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const found = [];
  let next = 0;
  await Promise.all(Array.from({ length: 6 }, async () => {
    const page = await context.newPage();
    while (next < urls.length) {
      const path = urls[next++];
      await page.goto(new URL(path, base).href, { waitUntil: "load" });
      await page.locator("main article h1").first().waitFor();
      await page.waitForTimeout(1200);
      for (const line of englishLines(await page.evaluate(collectVisibleText))) found.push(`${path}: ${line.slice(0, 140)}`);
    }
    await page.close();
  }));
  await browser.close();
  for (const line of found) console.log(line);
  console.log(found.length ? `\n${found.length} frase(s) em inglês em ${urls.length} fichas pt e es.` : `OK: ${urls.length} fichas pt e es sem frase em inglês na tela.`);
  return found.length;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const render = process.argv.indexOf("--render");
  if (render > -1) process.exit((await renderCheck(process.argv[render + 1] ?? "https://refy.design")) ? 1 : 0);
  const missing = missingFichaText();
  if (process.argv.includes("--json")) {
    process.stdout.write(`${JSON.stringify(missing, null, 2)}\n`);
  } else {
    const families = new Set(missing.map((item) => item.family));
    for (const item of missing) console.log(`${item.family} · ${item.locale} · ${item.where}: ${item.text.slice(0, 110)}`);
    if (!missing.length) console.log("OK: toda frase das fichas tem tradução em pt e es.");
    else console.log(`\n${missing.length} frase(s) sem tradução em ${families.size} família(s).`);
    if (process.argv.includes("--check") && missing.length) process.exit(1);
  }
}
