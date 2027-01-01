// O nome é refy. refy.design é só o domínio, e "Refy Design" ou "Design Refy" não são nome de
// nada: o conector do Claude chegou a ser cadastrado como "Refy Design" e o site mandava procurar
// por esse nome (12/12/2026). "design system" depois de refy é descrição, e passa.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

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
// tema e a chave de configuração, que nunca vêm soltos entre espaços numa frase. Por enquanto a
// regra cobre o site e o histórico de versões; o texto do pacote (fichas, ai/) vem na próxima versão.
const lowerInProse = /(?:(?<=[\s(«“¿¡>])refy(?=[\s,;!?)»”…<"'`*]|:(?=\s)|\.(?![\w/])|$))|(?:(?<=["'`])refy(?= [a-zà-ú]|: |'s ))/gm;
const command = /(?:\brefy (?:check|audit|init|contribute|catalog|component)\b|(?:install|web|exec --) refy\b)/g;
const SITE = /^(src\/pages\/|site\/|scripts\/site-[\w-]+\.mjs$|CHANGELOG\.md$)/;
const PACKAGE_MIRROR = /^src\/pages\/(PlaygroundPage\/(documentation\/|componentGuides\.json$|providers\.json$)|RefySitePage\/locales\/docs\.(pt|es)\.json$)/;
export const lowerRefy = (text) => (text.replace(command, "").match(lowerInProse) ?? []).length;

test("o texto do site escreve Refy com maiúscula", () => {
  // As fichas do playground e as traduções delas espelham a documentação do pacote (ai/, gerada por
  // npm run docs:build) e mudam junto com ela.
  const files = tracked().filter((f) => SITE.test(f) && TEXT.test(f) && !PACKAGE_MIRROR.test(f));
  assert.ok(files.length > 50, `poucos arquivos do site: ${files.length}`);
  const hits = [];
  for (const file of files) {
    const text = readFileSync(file, "utf8");
    text.split("\n").forEach((line, i) => { if (lowerRefy(line)) hits.push(`${file}:${i + 1}: ${line.trim().slice(0, 120)}`); });
  }
  assert.deepEqual(hits, [], `refy minúsculo em texto:\n${hits.slice(0, 40).join("\n")}`);
});

test("o padrão pega refy minúsculo em frase e deixa passar domínio, pacote, comando e ferramenta", () => {
  for (const bad of ["Feito com refy", "o tema do refy.", "so refy is in the directory", "\"refy: design system\"", "<>refy is", "what refy does"]) assert.ok(lowerRefy(bad), bad);
  for (const ok of ["refy.design", "@refy-design/web", "refy_search", "refy://catalog", "<code>refy://instructions</code>", "`refy check`", "rode refy check", "npm install refy", "npx -p @refy-design/web refy init", "\"refy\"", "theme=\"refy\"", "Feito com Refy", "refy-mcp"]) assert.equal(lowerRefy(ok), 0, ok);
});
