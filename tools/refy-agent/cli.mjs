#!/usr/bin/env node
import { readFileSync, realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve, relative, isAbsolute, sep } from "node:path";
import { inspectFiles } from "./check.mjs";
import { buildIndex, normalize, searchCatalog } from "./search.mjs";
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
            "init [--from <tgz>] [--entry <file>] [--dry-run] [--offline]",
            "contribute <Nome> [--refy <repo>]  (refy-extensions/<Nome> → refy-contrib/<Nome>, sem PR nem push)",
            "inspect [files-or-dirs...]",
            "check [--theme <file>] [files-or-dirs...]  (default: include from refy-agent.config.json; theme.json in the project root when --theme is absent)",
          ],
          prerequisite:
            "inspect/check require TypeScript in the consumer; catalog/component require only Node.",
          writes: "only init, which shows a diff for every existing file it changes",
          network: "only init, through npm install (prefer-offline; --offline forbids it)",
        },
        null,
        2,
      ),
    );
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
    const ranked = query
      ? searchCatalog(buildIndex(catalog, documentFor, choicesMarkdown), text, { limit: 12 }).results
      : [];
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
          query: text,
          matchedBy,
          components: match,
          ranking: ranked
            .filter((result) => match.some((component) => component.id === result.id))
            .map(({ id, score, matched, reasons }) => ({ id, score, matched, reasons })),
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
    const document = { ...documentFor(component), maturity: component.maturity, mobile: component.mobile };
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
      "Usage: refy collections [id-or-query] | catalog [query] | search <need> | component <name> | init [--from <tgz>] | inspect [files...] | check [files...]",
    );
} catch (error) {
  console.error(JSON.stringify({ error: error.message }));
  process.exitCode = 2;
}
