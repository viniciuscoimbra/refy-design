// Fundamentos da Docs: todo token que a página mostra existe no tokens.css. Token renomeado
// sem atualizar a página desenharia amostra vazia em silêncio.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync("src/pages/RefySitePage/SiteFoundations.tsx", "utf8");
const css = readFileSync("src/tokens/tokens.css", "utf8");
const defined = new Set([...css.matchAll(/^\s*(--[a-z0-9-]+)\s*:/gm)].map((m) => m[1]));

test("cada token citado nos Fundamentos existe em tokens.css", () => {
  const listed = new Set([
    ...[...page.matchAll(/token: "(--[a-z0-9-]+)"/g)].map((m) => m[1]),
    ...[...page.matchAll(/\["(--z-[a-z]+)"/g)].map((m) => m[1]),
    ...[...page.matchAll(/"(--(?:control-radius|card-radius|field-height|card-padding|table-cell-padding))"/g)].map((m) => m[1]),
  ]);
  const steps = page.match(/const spaceSteps = \[([^\]]+)\]/)[1].split(",").map((n) => `--space-${n.trim()}`);
  for (const token of steps) listed.add(token);
  assert.ok(listed.size > 40, `poucos tokens lidos (${listed.size}); o teste perdeu o formato da página`);
  const missing = [...listed].filter((token) => !defined.has(token));
  assert.deepEqual(missing, []);
});

test("cada amostra tem a sua classe no SiteFoundations.module.css", () => {
  const classes = readFileSync("src/pages/RefySitePage/SiteFoundations.module.css", "utf8");
  const tokens = [...page.matchAll(/token: "--([a-z0-9-]+)"/g)].map((m) => m[1]);
  const missing = tokens.filter((name) => !new RegExp(`\\.(?:bg|r|sh)-${name} `).test(classes));
  assert.deepEqual(missing, []);
});

test("cada seção do sumário dos Fundamentos existe no corpo da página", () => {
  const meta = readFileSync("src/pages/RefySitePage/SiteFoundationsMeta.tsx", "utf8");
  const ids = [...meta.matchAll(/^\s+\["([a-z-]+)", l\(/gm)].map((m) => m[1]);
  assert.ok(ids.length > 20, `poucas seções lidas (${ids.length})`);
  const missing = ids.filter((id) => !page.includes(`<section id="${id}"`) && !page.includes(`id: "${id}",`));
  assert.deepEqual(missing, []);
});

test("a tabela da página Densidade repete os valores do refy_theme_generate", async () => {
  const { generateTheme } = await import("../tools/refy-agent/theme.mjs");
  const rows = [...page.matchAll(/\["(--[a-z0-9-]+)", "([^"]+)", "([^"]+)", "([^"]+)"\]/g)].map((m) => m.slice(1));
  assert.ok(rows.length >= 8, `poucas linhas de densidade (${rows.length})`);
  const tokens = (density) => generateTheme({ name: "densidade", primary: "#0f766e", density }, { catalog: [], foundations: {} }).theme.tokens;
  const compact = tokens("compact"), comfortable = tokens("comfortable");
  for (const [token, small, , large] of rows) {
    assert.equal(compact[token], small, `${token} compacto`);
    assert.equal(comfortable[token], large, `${token} confortável`);
  }
  const listed = new Set(rows.map(([token]) => token));
  const generated = Object.keys(compact).filter((token) => /height|padding|icon-button/.test(token) && !/^--type|font/.test(token));
  assert.deepEqual(generated.filter((token) => !listed.has(token)), []);
});

test("Conteúdo: as regras da página também estão no kit de IA, e os componentes citados formatam pelo idioma", () => {
  const instructions = readFileSync("ai/instructions.md", "utf8");
  const rules = instructions.split("## Texto de interface")[1]?.split("\n## ")[0] ?? "";
  for (const term of ["verbo e objeto", "`error`", "EmptyState", "AlertDialog", "confirmLabel", "Intl", "LocaleProvider", "tabular-nums", "/docs/conteudo"]) {
    assert.ok(rules.includes(term), `ai/instructions.md (Texto de interface) sem ${term}`);
  }
  const cited = page.match(/Calendar, NumberInput, Countdown, Rating e Reactions/)?.[0].split(/, | e /) ?? [];
  assert.equal(cited.length, 5);
  for (const name of cited) {
    const source = readFileSync(`src/components/${name}/${name}.tsx`, "utf8");
    assert.ok(source.includes("useLocale"), `${name} não lê o idioma do LocaleProvider`);
  }
});

test("Formulários: as regras da página também estão no kit de IA", () => {
  const instructions = readFileSync("ai/instructions.md", "utf8");
  const rule = instructions.split("\n").find((line) => line.startsWith("Formulário:")) ?? "";
  for (const term of ["`hint`", "`required`", "`noValidate`", "ao sair do campo", "não desabilite o envio", "`tabIndex={-1}`", "`role=\"alert\"`", "prop `error`", "/docs/formularios"]) {
    assert.ok(rule.includes(term), `ai/instructions.md (Formulário) sem ${term}`);
  }
});

test("Padrões: todo componente citado nas tabelas de Avisos e de Dados e gráficos existe", () => {
  const patterns = readFileSync("src/pages/RefySitePage/SitePatterns.tsx", "utf8");
  const cited = [...patterns.matchAll(/\), "([A-Z][A-Za-z0-9]+)", l\(/g)].map((m) => m[1]);
  assert.ok(cited.length >= 12, `poucos componentes lidos nas tabelas (${cited.length})`);
  const imported = patterns.match(/import \{([^}]+)\} from "..\/..\/index"/)[1].split(",").map((name) => name.trim());
  // Exportado pelo pacote: BarChart e D3Chart moram em Charts/, não numa pasta com o próprio nome.
  const index = readFileSync("src/index.ts", "utf8");
  const exported = (name) => new RegExp(`export \\{[^}]*\\b${name}\\b[^}]*\\} from`).test(index) || index.includes(`export * from "./components/${name}";`);
  for (const name of [...cited, ...imported]) assert.ok(exported(name), `${name} não é exportado por src/index.ts`);
});

test("Carregamento, Avisos e Dados: as regras também estão no kit de IA", () => {
  const instructions = readFileSync("ai/instructions.md", "utf8");
  for (const term of ["`Skeleton`", "`Button loading`", "`ProgressBar value`", "`Spinner`", "`aria-busy`", "`Toast`", "`duration={null}`", "`Snackbar`", "`AlertDialog`", "`Tooltip`", "/docs/carregamento", "/docs/avisos", "`align=\"num\"`", "`--chart-octonary`", "`D3Chart`", "/docs/dados"]) {
    assert.ok(instructions.includes(term), `ai/instructions.md sem ${term}`);
  }
});
