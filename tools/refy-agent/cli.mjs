#!/usr/bin/env node
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve, relative, isAbsolute, sep } from "node:path";
import { inspectFiles } from "./check.mjs";
import { buildIndex, normalize, searchCatalog } from "./search.mjs";
// As regras de toda tela iam no fim da ficha, depois de exemplos e tokens (linha 354 de 361 no Chip): quem
// lê a ficha pela metade, como o modelo leve que corta a saída com head, nunca chegava a elas. Em 26/12 uma
// sessão Haiku escreveu h1 solto nas três telas com a regra na ficha. Agora elas vêm logo depois do import.
const withPageRules = (doc, rules) => {
  if (!rules) return doc;
  if (!("import" in doc)) return { ...doc, pageRules: rules };
  return Object.fromEntries(Object.entries(doc).flatMap(([key, value]) => key === "import" ? [[key, value], ["pageRules", rules]] : [[key, value]]));
};
const catalog = JSON.parse(
  readFileSync(
    fileURLToPath(new URL("../../ai/catalog.json", import.meta.url)),
    "utf8",
  ),
);
const documentsRoot = realpathSync(fileURLToPath(new URL("../../ai/", import.meta.url)));
const documents = new Map();
function documentFor(component) {
  if (!documents.has(component.id)) {
    const path = realpathSync(resolve(documentsRoot, component.document));
    const local = relative(documentsRoot, path);
    if (isAbsolute(local) || local === ".." || local.startsWith(".." + sep))
      throw Error(`Document outside catalog root: ${component.id}`);
    documents.set(component.id, JSON.parse(readFileSync(path, "utf8")));
  }
  return documents.get(component.id);
}
const definitions = catalog.collections ?? [];
function collectionMatches(collection, query) {
  return normalize([collection.id, collection.label, collection.description, ...(collection.keywords ?? [])].join(" ")).includes(query);
}
// Coleção pelo nome ou por uma palavra-chave inteira: "form" não pode casar "formas de pagamento".
function collectionNamed(collection, query) {
  return [collection.id, collection.label, ...(collection.keywords ?? [])]
    .some((name) => normalize(name).split(/\s+/).includes(query) || normalize(name) === query);
}
const [command, ...args] = process.argv.slice(2);
try {
  if (!command || command === "--help") {
    console.log(
      JSON.stringify(
        {
          package: catalog.package,
          version: catalog.packageVersion,
          commands: [
            "catalog [name-or-need]  (exact name first; otherwise the same ranked search as refy_search, in pt, en or es)",
            "search <need>  (ranked search only, same as refy_search)",
            "collections [id-or-query]",
            "component <family-or-documented-api>",
            "translate [--reading reading.json] <url | page.html | \"description of the screen\">  (same as refy_translate: region by region, template, family, composition or gap)",
            "template [id]  (same as refy_template: files of a whole screen; no id lists them)",
            "theme <name> <primary-hex> [--radius sharp|default|round] [--density compact|default|comfortable]  (same as refy_theme_generate: the whole theme, light and dark, checked for contrast; save the JSON and pass it to ThemeProvider. Leave out --radius and --density unless the request names the corner shape or the density)",
            "init [--from <tgz>] [--entry <file>] [--dry-run] [--offline]",
            "contribute <Nome> [--refy <repo>]  (refy-extensions/<Nome> → refy-contrib/<Nome>, sem PR nem push)",
            "audit <url | folder> [--exclude path] [--include-generated]  (same as refy_audit: conformance grade from the published criteria; a url reads the served page, a folder must be inside the current directory)",
            "inspect [files-or-dirs...]",
            "check [--theme <file>] [files-or-dirs...]  (default: include from refy-agent.config.json; theme.json, src/tema.json or src/theme.json when --theme is absent)",
          ],
          prerequisite:
            "inspect/check require TypeScript in the consumer; catalog/component require only Node.",
          writes: "only init, which shows a diff for every existing file it changes",
          network: "init, through npm install (prefer-offline; --offline forbids it); audit and translate with a url read that public page",
        },
        null,
        2,
      ),
    );
  } else if (command === "theme") {
    // Mesmo gerador do refy_theme_generate. A IA que deriva fundo, tinta e linha à mão sai com outra paleta a cada rodada.
    const option = (flag) => { const at = args.indexOf(flag); return at >= 0 ? args.splice(at, 2)[1] : undefined; };
    const radius = option("--radius"), density = option("--density");
    const [rawName, rawPrimary] = args;
    const name = rawName && rawName.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    const primary = rawPrimary && (/^[0-9a-f]{3,8}$/i.test(rawPrimary) ? `#${rawPrimary}` : rawPrimary);
    if (!name || !primary) throw Error('Use: refy-agent theme <nome> <cor-primária>, como refy-agent theme minha-marca "#2163ad".');
    const fontsPath = fileURLToPath(new URL("../../src/tokens/foundations.tokens.json", import.meta.url));
    const foundations = JSON.parse(readFileSync(fontsPath, "utf8"));
    // Import sob demanda: os outros comandos rodam com cli, check, search e typescript, sem o gerador.
    const { generateTheme } = await import("./theme.mjs");
    const result = generateTheme({ name, label: rawName, primary, ...(radius && { radius }), ...(density && { density }) }, { catalog, foundations });
    console.log(JSON.stringify(result.theme, null, 2));
    if (result.notes?.length) console.error(result.notes.join("\n"));
  } else if (command === "--version") {
    console.log(catalog.packageVersion);
  } else if (command === "collections") {
    const query = normalize(args.join(" "));
    const exact = definitions.find(collection => normalize(collection.id) === query);
    const selected = exact ? [exact] : definitions.filter(collection => collectionMatches(collection, query));
    console.log(JSON.stringify({
      schemaVersion: catalog.schemaVersion,
      package: catalog.package,
      packageVersion: catalog.packageVersion,
      sourceSha256: catalog.sourceSha256,
      query: args.join(" "),
      empty: selected.length === 0,
      collections: selected.map(collection => {
        const members = catalog.components.filter(component => (component.collections ?? []).includes(collection.id));
        return { ...collection, count: members.length, empty: members.length === 0, members };
      }),
      limits: catalog.limits,
    }, null, 2));
  } else if (command === "catalog" || command === "search") {
    // O nome exato (família ou membro da API) responde pelo casamento literal. A necessidade em
    // qualquer das três línguas ("tabela", "tela de login") passa pela mesma busca do refy_search,
    // para a CLI e o MCP darem a mesma resposta à mesma pergunta.
    const text = args.join(" ");
    const query = normalize(text);
    let choicesMarkdown = "";
    try {
      choicesMarkdown = readFileSync(fileURLToPath(new URL("../../ai/control-choices.md", import.meta.url)), "utf8");
    } catch {}
    const found = query ? searchCatalog(buildIndex(catalog, documentFor, choicesMarkdown), text, { limit: 12 }) : { results: [], templates: [] };
    const ranked = found.results;
    const rank = new Map(ranked.map((result, position) => [result.id, position]));
    // Só nome casa literalmente: o texto livre do catálogo cita "botão" e "formulário" em famílias
    // que não são nem uma coisa nem outra, e o literal vencia a busca por intenção.
    const literal = command === "catalog" ? catalog.components.filter((component) =>
      [component.id, component.publicName, component.label].some((name) => normalize(name ?? "").includes(query)) ||
      definitions.some(collection => (component.collections ?? []).includes(collection.id) && collectionNamed(collection, query)) ||
      (documentFor(component).api ?? []).some((member) =>
        normalize(member.name).includes(query),
      ),
    ) : [];
    const matchedBy = literal.length ? "literal" : "intent";
    const match = literal.length
      ? [...literal].sort((a, b) => (rank.get(a.id) ?? Infinity) - (rank.get(b.id) ?? Infinity))
      : ranked.map((result) => catalog.components.find((component) => component.id === result.id));
    console.log(
      JSON.stringify(
        // A resposta vem primeiro: quem lê com `head` (IA ou pessoa) via só o cabeçalho e as
        // coleções, e o resultado ficava fora da tela.
        {
          ...(found.next ? { next: found.next, translation: (await import("./mcp-server.mjs")).screenReading(text) } : {}),
          ...(query ? {} : { start: "For a whole page or screen, run: npx -p @refy-design/web refy translate \"<what the page has, in plain words>\". For one control, run: npx -p @refy-design/web refy search \"<need>\"." }),
          query: text,
          matchedBy,
          components: match,
          ranking: ranked
            .filter((result) => match.some((component) => component.id === result.id))
            .map(({ id, score, matched, reasons }) => ({ id, score, matched, reasons })),
          templates: found.templates ?? [],
          schemaVersion: catalog.schemaVersion,
          package: catalog.package,
          packageVersion: catalog.packageVersion,
          sourceSha256: catalog.sourceSha256,
          instructions: catalog.instructions,
          choices: catalog.choices,
          limits: catalog.limits,
          collections: definitions,
        },
        null,
        2,
      ),
    );
  } else if (command === "translate" || command === "template") {
    const { handle } = await import("./mcp-server.mjs");
    let input = {};
    if (command === "template") input = args[0] ? { id: args[0] } : {};
    else {
      const at = args.indexOf("--reading");
      if (at >= 0 && !args[at + 1]) throw Error("--reading requires a JSON file with your reading: refy translate --reading reading.json \"<description>\"");
      // Aceita o arquivo ou o JSON na própria linha: a IA barata pula o passo que pede escrever arquivo.
      const reading = at >= 0 ? JSON.parse(args[at + 1].trim().startsWith("{") ? args[at + 1] : readFileSync(args[at + 1], "utf8")) : undefined;
      const text = (at >= 0 ? args.filter((_, i) => i !== at && i !== at + 1) : args).join(" ").trim();
      if (!text) throw Error("translate requires a url, an .html file or a description of the screen.");
      if (/^https?:\/\//i.test(text)) input = { url: text };
      else if (/\.html?$/i.test(text) && existsSync(text)) input = { html: readFileSync(text, "utf8") };
      else input = { description: text };
      if (reading) input.reading = reading;
    }
    const reply = await handle({ method: "tools/call", params: { name: command === "translate" ? "refy_translate" : "refy_template", arguments: input } });
    if (reply.isError) throw Error(JSON.parse(reply.content[0].text).error);
    console.log(JSON.stringify(reply.structuredContent, null, 2));
  } else if (command === "audit") {
    const exclude = [];
    let includeGenerated = false;
    const rest = [];
    for (let i = 0; i < args.length; i++) {
      if (args[i] === "--exclude") { if (!args[i + 1]) throw Error("--exclude requires a path inside the project."); exclude.push(args[++i]); }
      else if (args[i] === "--include-generated") includeGenerated = true;
      else rest.push(args[i]);
    }
    if (rest.length !== 1) throw Error("audit requires one url or folder: refy audit https://example.com or refy audit src [--exclude path] [--include-generated]");
    const { handle } = await import("./mcp-server.mjs");
    const input = /^https?:\/\//i.test(rest[0]) ? { url: rest[0] } : { folder: rest[0], exclude, includeGenerated };
    // O CLI audita a partir da pasta onde roda, mesmo com REFY_MCP_PROJECT apontando para outra.
    const reply = await handle({ method: "tools/call", params: { name: "refy_audit", arguments: input } }, { remote: false, root: process.cwd() });
    if (reply.isError) throw Error(JSON.parse(reply.content[0].text).error);
    console.log(JSON.stringify(reply.structuredContent, null, 2));
  } else if (command === "component") {
    if (args.length !== 1)
      throw Error("component requires one family id, public name or documented API member.");
    const primary = catalog.components.find(
      (c) => c.id === args[0] || c.publicName === args[0],
    );
    const candidates = primary ? [primary] : catalog.components.filter((c) =>
      (documentFor(c).api ?? []).some((member) => member.name === args[0]),
    );
    const provider = !candidates.length && (catalog.providers ?? []).find((p) => p.name === args[0]);
    if (provider) {
      const providers = JSON.parse(readFileSync(resolve(documentsRoot, provider.document), "utf8"));
      console.log(JSON.stringify({ ...providers.find((p) => p.name === provider.name), kind: "provider" }, null, 2));
      process.exit(0);
    }
    if (!candidates.length) throw Error(`Unknown family or documented API member: ${args[0]}`);
    if (candidates.length > 1)
      throw Error(`Ambiguous API member ${args[0]}; use family id: ${candidates.map(c => c.id).join(", ")}`);
    const component = candidates[0];
    // NATP-02: o agente sabe se a família existe no @refy-design/mobile sem abrir outra fonte.
    const document = withPageRules({ ...documentFor(component), maturity: component.maturity, mobile: component.mobile }, catalog.pageRules);
    console.log(JSON.stringify(primary ? document : {
      ...document,
      resolution: {
        family: component.id,
        apiMember: args[0],
        kind: "documented-api-member",
        runtimeExportVerified: false,
      },
    }, null, 2));
  } else if (command === "contribute") {
    const { contribute } = await import("./contribute.mjs");
    const gates = await contribute(args);
    if (!gates.passed) process.exitCode = 1;
  } else if (command === "init") {
    const { init } = await import("./init.mjs");
    await init(args);
  } else if (command === "inspect" || command === "check") {
    const at = args.indexOf("--theme");
    if (at >= 0 && !args[at + 1]) throw Error("--theme requires a JSON file: refy check --theme theme.json src");
    const theme = at >= 0 ? args[at + 1] : undefined;
    const files = at >= 0 ? args.filter((_, i) => i !== at && i !== at + 1) : args;
    const report = await inspectFiles(process.cwd(), files, catalog, { theme });
    console.log(JSON.stringify(report, null, 2));
    if (command === "check" && !report.passed) process.exitCode = 1;
  } else
    throw Error(
      "Usage: refy collections [id-or-query] | catalog [query] | search <need> | component <name> | audit <url | folder> | init [--from <tgz>] | inspect [files...] | check [files...]",
    );
} catch (error) {
  console.error(JSON.stringify({ error: error.message }));
  process.exitCode = 2;
}
