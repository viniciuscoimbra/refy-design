// O nome é refy. refy.design é só o domínio, e "Refy Design" ou "Design Refy" não são nome de
// nada: o conector do Claude chegou a ser cadastrado como "Refy Design" e o site mandava procurar
// por esse nome (12/12/2026). "design system" depois de refy é descrição, e passa.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { createRequire } from "node:module";

// "Design" maiúsculo depois de refy é nome; minúsculo seguido de system é descrição.
const wrong = (line) => /\brefy[ \t]+design\b(?![ \t]+system)|\bdesign[ \t]+refy\b/i.test(line) || /\bRefy Design\b/.test(line);
// Registro histórico (change, sincronia e changelog, que não reescreve versão publicada) conta o
// que aconteceu, inclusive o nome errado.
const HISTORY = /^(openspec\/|docs\/sync\/)|(^|\/)CHANGELOG\.md$|^src\/pages\/RefySitePage\/locales\/changelog\.json$/;
const TEXT = /\.(md|mdx|json|mjs|cjs|js|ts|tsx|css|html|txt|ya?ml)$/;

// A promoção roda os gates na árvore exportada por git archive, sem .git (scripts/promote.mjs):
// lá a lista vem do sistema de arquivos, sem o que é gerado ou instalado.
const SKIP = new Set([".git", "node_modules", "dist", "dist-site", "storybook-static", "test-results", "playwright-report"]);
function walk(dir = ".") {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = dir === "." ? entry.name : join(dir, entry.name);
    if (entry.isDirectory()) return SKIP.has(entry.name) ? [] : walk(path);
    return entry.isFile() ? [path] : [];
  });
}
function tracked() {
  try { return execFileSync("git", ["ls-files"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).split("\n"); } catch { return walk(); }
}

test("nenhum texto chama o produto de Refy Design ou Design Refy", () => {
  const files = tracked().filter((f) => TEXT.test(f) && !HISTORY.test(f) && f !== "tests/brand-name-refy.test.mjs");
  const hits = [];
  for (const file of files) {
    let text;
    try { text = readFileSync(file, "utf8"); } catch { continue; }
    text.split("\n").forEach((line, i) => { if (wrong(line)) hits.push(`${file}:${i + 1}: ${line.trim().slice(0, 120)}`); });
  }
  assert.deepEqual(hits, [], `nome errado:\n${hits.join("\n")}`);
});

test("o padrão pega o nome errado e deixa passar o domínio, o pacote e a descrição", () => {
  for (const bad of ["Refy Design", "procure Refy Design", "Design Refy", "Refy Design System"]) assert.ok(wrong(bad), bad);
  for (const ok of ["refy.design", "@refy-design/web", "viniciuscoimbra/refy-design", "the refy design system", "refy"]) assert.ok(!wrong(ok), ok);
});

// O nome se escreve Refy, com maiúscula, em todo texto (Vinícius, 01/01/2027: "é Refy e não refy").
// Ficam minúsculos o domínio, o pacote, o comando (`refy check`), a ferramenta (refy_search), o
// tema e a chave de configuração, que nunca vêm soltos entre espaços numa frase. A regra cobre o
// site, o pacote (src/, ai/, packages/, tools/), a documentação e o histórico de versões; evidência
// e registro de sincronia contam o que aconteceu e ficam de fora.
const lowerInProse = /(?:(?<=[\s(«“¿¡>])refy(?=[\s,;!?)»”…<"'`*]|:(?=\s)|\.(?![\w/])|$))|(?:(?<=["'`])refy(?= [a-zà-ú]|: |'s ))/gm;
// "refy component" e "refy catalog" são comando só em contexto de código: em frase, "a refy component" é o nome.
const command = /(?:\brefy (?:check|audit|init|contribute|translate|validate|search|template|compare|mcp|collections|inspect)\b|(?:^|[`$]|-- |\b(?:run|rode|corre|Run|web|npx) )refy (?:catalog|component)\b|(?:install|web|exec --|npx) refy\b)/g;
const SITE = /^(src\/|site\/|ai\/|packages\/|tools\/|scripts\/site-[\w-]+\.mjs$|CHANGELOG\.md$|README\.md$|CONTRIBUTING\.md$|SUPPORT\.md$|docs\/(?!sync\/|evidence\/))/;
const require = createRequire(import.meta.url);
/** Strings, textos de JSX e comentários de um arquivo de código, com a linha de cada pedaço. */
function proseOf(file, text) {
  const ts = require("typescript");
  const K = ts.SyntaxKind;
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, file.endsWith(".tsx") ? ts.ScriptKind.TSX : file.endsWith(".ts") ? ts.ScriptKind.TS : ts.ScriptKind.JS);
  const spans = new Map();
  const literal = new Set([K.StringLiteral, K.NoSubstitutionTemplateLiteral, K.TemplateHead, K.TemplateMiddle, K.TemplateTail, K.JsxText]);
  const visit = (node) => {
    const parent = node.parent;
    const key = parent && ts.isPropertyAssignment(parent) && parent.name === node;
    const module = parent && (ts.isImportDeclaration(parent) || ts.isExportDeclaration(parent));
    if (literal.has(node.kind) && !key && !module) spans.set(node.getStart(sf), node.getEnd());
    for (const r of ts.getLeadingCommentRanges(text, node.getFullStart()) ?? []) spans.set(r.pos, r.end);
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return [...spans].flatMap(([a, b]) => {
    const first = sf.getLineAndCharacterOfPosition(a).line;
    return text.slice(a, b).split("\n").map((line, j) => [first + j, line]);
  });
}
export const lowerRefy = (text) => (text.replace(command, "").match(lowerInProse) ?? []).length;

test("o texto do site e do pacote escreve Refy com maiúscula", () => {
  // No código do pacote, refy também é nome de variável e de chave (import refy from ".../refy.json"):
  // lá a conferência lê só as strings e os comentários, pelo compilador do TypeScript; no código do
  // site e nos arquivos de texto ela lê tudo. A linha de audit.mjs com "a refy component" escapou
  // assim e reprovava a medição do site-audits (01/01/2027).
  const code = /\.(mjs|cjs|js|ts|tsx)$/;
  const files = tracked().filter((f) => SITE.test(f) && TEXT.test(f));
  assert.ok(files.length > 50, `poucos arquivos do site: ${files.length}`);
  const hits = [];
  for (const file of files) {
    const text = readFileSync(file, "utf8");
    const lines = code.test(file) && !/^(src\/pages\/|site\/|scripts\/)/.test(file) ? proseOf(file, text) : text.split("\n").map((line, i) => [i, line]);
    for (const [i, line] of lines) if (lowerRefy(line)) hits.push(`${file}:${i + 1}: ${line.trim().slice(0, 120)}`);
  }
  assert.deepEqual(hits, [], `refy minúsculo em texto:\n${hits.slice(0, 40).join("\n")}`);
});

test("o padrão pega refy minúsculo em frase e deixa passar domínio, pacote, comando e ferramenta", () => {
  for (const bad of ["Feito com refy", "a refy component and a raw control", "o tema do refy.", "so refy is in the directory", "\"refy: design system\"", "<>refy is", "what refy does"]) assert.ok(lowerRefy(bad), bad);
  for (const ok of ["refy.design", "@refy-design/web", "refy_search", "refy://catalog", "<code>refy://instructions</code>", "`refy check`", "rode refy check", "npm install refy", "npx -p @refy-design/web refy init", "`refy component Button`", "npx -p @refy-design/web refy catalog", "\"refy\"", "theme=\"refy\"", "Feito com Refy", "refy-mcp"]) assert.equal(lowerRefy(ok), 0, ok);
});
