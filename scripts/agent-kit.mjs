import assert from "node:assert/strict";
import { membersOf, parity } from "./native-parity.mjs";
import {
  readFileSync,
  readdirSync,
  mkdirSync,
  writeFileSync,
  existsSync,
} from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import ts from "typescript";
import { parseCollectionRegistry, collectionIdsFor } from "./collection-registry.mjs";
import { parseMaturityRegistry, maturityFor } from "./maturity-registry.mjs";
import { source as tokenSource, declarations } from "./tokens.mjs";
import { loadTemplates } from "./template-registry.mjs";
const root = fileURLToPath(new URL("..", import.meta.url));
const read = (file) => readFileSync(resolve(root, file), "utf8");
const source = ts.createSourceFile(
  "catalog.ts",
  read("src/pages/PlaygroundPage/catalog.ts"),
  ts.ScriptTarget.Latest,
  true,
);
const declaration = source.statements
  .flatMap((s) =>
    ts.isVariableStatement(s) ? [...s.declarationList.declarations] : [],
  )
  .find((d) => d.name.getText(source) === "componentCatalog");
assert(
  declaration && ts.isArrayLiteralExpression(declaration.initializer),
  "componentCatalog array required",
);
const text = (node, key) =>
  node.properties.find(
    (p) => ts.isPropertyAssignment(p) && p.name.getText(source) === key,
  )?.initializer.text;
const entries = declaration.initializer.elements.map((node) =>
  Object.fromEntries(
    ["id", "label", "level", "area", "storyId", "note"]
      .map((key) => [key, text(node, key)])
      .filter(([, value]) => value !== undefined),
  ),
);
function pageRules(markdown) {
  const section = markdown.split(/^## Regras de toda tela\n/m)[1]?.split(/^## /m)[0];
  if (!section) throw Error("ai/instructions.md sem a seção ## Regras de toda tela");
  const rules = section.split("\n").filter((line) => line.startsWith("- ")).map((line) => line.slice(2).trim());
  if (!rules.length) throw Error("ai/instructions.md: a seção ## Regras de toda tela não tem itens");
  return rules;
}
const registry = parseCollectionRegistry(read("src/catalog/collections.json"), entries.map(entry => entry.id));
const maturity = parseMaturityRegistry(read("src/catalog/maturity.json"), entries.map(entry => entry.id));
const pkg = JSON.parse(read("package.json"));
const docs = entries.map((entry) => ({
  entry,
  file: `src/pages/PlaygroundPage/documentation/${entry.id}.json`,
}));
// AI-08: tokens que o CSS de cada família lê, para o check sugerir o hook no lugar de override por classe.
const familyCss = (id) => {
  const dir = resolve(root, "src/components", id);
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((name) => name.endsWith(".css")).sort().map((name) => `src/components/${id}/${name}`);
};
const hash = createHash("sha256");
for (const file of [
  "package.json",
  "src/pages/PlaygroundPage/catalog.ts",
  "src/catalog/collections.json",
  "src/catalog/maturity.json",
  "docs/CONTROL_CHOICES.md",
  "src/tokens/foundations.tokens.json",
  "src/tokens/component-hooks.json",
  "src/pages/RefySitePage/nativeComponents.json",
  "src/pages/PlaygroundPage/providers.json",
  "src/pages/RefySitePage/nativeDocs.json",
  "src/index.ts",
  ...docs.map((d) => d.file),
  ...entries.flatMap((entry) => familyCss(entry.id)),
])
  hash.update(file + "\0" + read(file) + "\0");
const mobileStatus = parity(
  docs.map(({ entry, file }) => { const doc = JSON.parse(read(file)); return { id: entry.id, publicName: doc.publicName, members: membersOf(entry.id) }; }),
  JSON.parse(read("src/pages/RefySitePage/nativeComponents.json")),
  JSON.parse(read("src/pages/RefySitePage/nativeDocs.json")),
);
const choices = read("docs/CONTROL_CHOICES.md")
  .split("\n")
  .filter((line) => line.startsWith("|"))
  .slice(2)
  .map((line) =>
    line
      .split("|")
      .slice(1, -1)
      .map((cell) => cell.trim()),
  );
const tokenNames = new Set([
  ...JSON.parse(read("src/tokens/component-hooks.json")),
  ...["base", "light", "dark", "editorial"].flatMap((mode) =>
    Object.keys(declarations(tokenSource[mode])),
  ),
]);
const docsDictionaries = {};
const docsDictionary = (locale) => (docsDictionaries[locale] ??= JSON.parse(read(`src/pages/RefySitePage/locales/docs.${locale}.json`)));
const catalog = {
  schemaVersion: 1,
  package: pkg.name,
  packageVersion: pkg.version,
  sourceSha256: hash.digest("hex"),
  collections: registry.collections.map(collection => ({
    ...collection,
    count: entries.filter(entry => collectionIdsFor(registry, entry.id).includes(collection.id)).length,
  })),
  maturity: maturity.states,
  themeTokens: [...tokenNames].sort(),
  // AI-02: valor literal de cada token simples do tema padrão (fundação + claro), para o check
  // sugerir o token que já tem aquele valor. Referências var(...) e expressões ficam de fora.
  tokenValues: Object.fromEntries(
    Object.entries({ ...declarations(tokenSource.base), ...declarations(tokenSource.light) })
      .filter(([, value]) => typeof value === "string" && !/var\(|calc\(|color-mix\(|,/.test(value))
      .sort(([a], [b]) => a.localeCompare(b)),
  ),
  publicImports: Object.keys(pkg.exports).map((key) =>
    key === "." ? pkg.name : pkg.name + key.slice(1),
  ),
  // AI-05/AI-06: prop deprecada → substituta, por nome exportado, para o check avisar sem abrir a ficha.
  deprecatedProps: Object.fromEntries(
    docs.flatMap(({ file }) =>
      (JSON.parse(read(file)).api ?? []).flatMap((member) => {
        const props = (member.props ?? []).filter((p) => p.deprecated);
        return props.length ? [[member.name, Object.fromEntries(props.map((p) => [p.name, p.deprecated.replacement ?? null]))]] : [];
      }),
    ),
  ),
  instructions: "instructions.md",
  // Regras de toda tela, de uma fonte só (a seção de ai/instructions.md): o refy component e o refy_component
  // as devolvem com cada família. A sessão que lê só a ficha da família não via o guia geral e abria a página
  // com h1 solto (teste com IA às cegas do Toast, 26/12).
  pageRules: pageRules(read("ai/instructions.md")),
  choices: "control-choices.md",
  // ThemeProvider e LocaleProvider: props e tipos em providers.json; `refy component <Nome>` responde por eles.
  providers: JSON.parse(read("src/pages/PlaygroundPage/providers.json")).map(({ name, description, import: importLine }) => ({
    name,
    description,
    import: importLine,
    document: "providers.json",
  })),
  limits: [
    "Static checks cover selected files and known syntax only.",
    "Typecheck, browser interactions, visual comparison and human review remain necessary.",
    "Pages compose components; business behavior and services stay in the consumer.",
  ],
  components: docs.map(({ entry, file }) => {
    const doc = JSON.parse(read(file));
    // Descrição e "quando usar outro componente" em pt e es, das mesmas traduções da ficha no site:
    // a pergunta que o agente faz à pessoa sai daqui, na língua dela.
    const localized = (locale) => {
      const t = docsDictionary(locale);
      return { description: t[doc.description] ?? doc.description, alternatives: (doc.usage.alternatives ?? []).map((line) => t[line] ?? line) };
    };
    assert.equal(doc.id, entry.id);
    assert.deepEqual(doc.collections, collectionIdsFor(registry, entry.id), `Collection drift: ${entry.id}`);
    return {
      ...entry,
      collections: doc.collections,
      maturity: maturityFor(maturity, entry.id),
      publicName: doc.publicName,
      description: doc.description,
      usage: choices
        .filter((row) => row[1]?.split(/\W+/).includes(doc.publicName))
        .map((row) => ({ need: row[0], reason: row[2] })),
      // Escolha da família sem abrir cada ficha: como usar e qual outra família serve melhor em cada caso.
      howToUse: doc.usage.howToUse,
      alternatives: doc.usage.alternatives,
      locales: { pt: localized("pt"), es: localized("es") },
      composition: doc.composition,
      hooks: [...new Set(familyCss(entry.id).flatMap((file) => [...read(file).matchAll(/var\(\s*(--[\w-]+)/g)].map((m) => m[1])))]
        .filter((name) => tokenNames.has(name))
        .sort(),
      // NATP-02: igual, limite-da-plataforma, com-divergencia (seção no DIVERGENCIAS.md) ou so-web.
      mobile: mobileStatus[entry.id],
      document: `components/${entry.id}.json`,
    };
  }),
};
// Templates: telas inteiras por finalidade, as mesmas de /templates no site. A IA precisa vê-las
// para partir de uma tela pronta (Pix, checkout, agenda) em vez de montar peça por peça.
const siteDictionary = (locale) => JSON.parse(read(`src/pages/RefySitePage/locales/${locale}.json`));
const english = siteDictionary("en");
const spanish = siteDictionary("es");
const memberFamily = new Map();
for (const { entry, file } of docs) {
  memberFamily.set(entry.id, entry.id);
  for (const member of JSON.parse(read(file)).api ?? []) if (!memberFamily.has(member.name)) memberFamily.set(member.name, entry.id);
}
const templateSources = await loadTemplates(root);
const templateSlugs = JSON.parse(read("src/pages/RefySitePage/templateSlugs.json"));
// Endereço de cada tela: /templates/<indústria>/<tela>, com o trecho e o slug de cada idioma. A
// indústria principal vem de templateIndustries.json; id sem indústria ou sem slug não tem endereço.
const templateIndustries = JSON.parse(read("src/pages/RefySitePage/templateIndustries.json"));
const industrySlugs = Object.fromEntries(templateIndustries.industries.map((industry) => [industry.key, industry.slug]));
const templateUrl = (id, locale) => {
  const industry = industrySlugs[templateIndustries.templates[id]];
  assert.ok(industry, `Template ${id} sem indústria em src/pages/RefySitePage/templateIndustries.json`);
  assert.ok(templateSlugs[id]?.[locale], `Template ${id} sem slug "${locale}" em src/pages/RefySitePage/templateSlugs.json`);
  return `https://refy.design${{ pt: "/templates", en: "/en/templates", es: "/es/plantillas" }[locale]}/${industry[locale]}/${templateSlugs[id][locale]}`;
};
catalog.templates = templateSources.map((template) => {
  const families = [...new Set(template.composition.map((name) => memberFamily.get(name.replace(/\s*\(.*\)$/, ""))).filter(Boolean))];
  return {
    id: template.id,
    title: english[template.title] ?? template.title,
    description: english[template.description] ?? template.description,
    category: template.category,
    featured: template.featured,
    families,
    pieces: template.composition,
    locales: {
      pt: { title: template.title, description: template.description },
      es: { title: spanish[template.title] ?? english[template.title] ?? template.title, description: spanish[template.description] ?? english[template.description] ?? template.description },
    },
    // Endereço da página no site, com a indústria e o slug de cada idioma (o id fica só como nome no pacote).
    url: templateUrl(template.id, "pt"),
    urls: { pt: templateUrl(template.id, "pt"), en: templateUrl(template.id, "en"), es: templateUrl(template.id, "es") },
    document: `templates/${template.id}.json`,
  };
});
for (const template of catalog.templates)
  assert.ok(template.families.length, `Template sem família do catálogo: ${template.id}`);
const output = new Map([
  ["ai/catalog.json", JSON.stringify(catalog, null, 2) + "\n"],
  // Links relativos de docs/ não resolvem em ai/ nem no pacote; viram endereço do repositório público.
  ["ai/providers.json", read("src/pages/PlaygroundPage/providers.json")],
  ["ai/control-choices.md", read("docs/CONTROL_CHOICES.md").replace(/\]\((?![a-z][\w+.-]*:|#|\/)([^)\s]+)\)/gi, "](https://github.com/viniciuscoimbra/refy-design/blob/main/docs/$1)")],
]);
for (const name of ["Before.tsx", "After.tsx", "de-para.md"])
  output.set(`ai/pilot/${name}`, read(`tests/agent-kit/pilot/${name}`));
// O site mostra os pedidos e os erros do teste com IA; a IA recebe só o placar. Com os pedidos à vista, a
// rodada seguinte deixa de ser cega: a sessão lê o que vai ser pedido e o que errou antes.
const blindAiTests = (aiTests) => ({
  runs: aiTests.runs.map(({ date, version, model, role, passed, total }) => ({ date, version, model, role, passed, total })),
});
for (const { entry, file } of docs) {
  const doc = JSON.parse(read(file));
  output.set(`ai/components/${entry.id}.json`, doc.aiTests ? JSON.stringify({ ...doc, aiTests: blindAiTests(doc.aiTests) }, null, 2) + "\n" : read(file));
}
for (const template of templateSources) {
  const meta = catalog.templates.find((t) => t.id === template.id);
  output.set(`ai/templates/${template.id}.json`, JSON.stringify({ id: template.id, title: meta.title, description: meta.description, families: meta.families, url: meta.url, files: template.files }, null, 2) + "\n");
}
// Nome e props de cada template para o iframe da prévia (src/stories/BlockFrame.tsx), que não pode
// importar o registro: ele leva as 93 telas, e cada prévia pedia 250 arquivos para mostrar uma só.
output.set(
  "src/pages/PlaygroundPage/blockPreviews.json",
  JSON.stringify(Object.fromEntries(templateSources.map((template) => [template.id, template.preview])), null, 2) + "\n",
);
if (process.argv.includes("--check")) {
  for (const [file, value] of output)
    assert(
      existsSync(resolve(root, file)) && read(file) === value,
      `${file} is stale; run npm run agent:build`,
    );
  const actual = readdirSync(resolve(root, "ai/components"))
    .filter((f) => f.endsWith(".json"))
    .sort();
  assert.deepEqual(
    actual,
    entries.map((e) => e.id + ".json").sort(),
    "Remove obsolete generated component documents",
  );
  assert.deepEqual(
    existsSync(resolve(root, "ai/templates")) ? readdirSync(resolve(root, "ai/templates")).filter((f) => f.endsWith(".json")).sort() : [],
    templateSources.map((t) => t.id + ".json").sort(),
    "Remove obsolete generated template documents",
  );
} else
  for (const [file, value] of output) {
    mkdirSync(dirname(resolve(root, file)), { recursive: true });
    writeFileSync(resolve(root, file), value);
  }
console.log(
  `Agent catalog: ${entries.length} families and ${templateSources.length} templates, generated from public documentation; ${process.argv.includes("--check") ? "current" : "written"}.`,
);
