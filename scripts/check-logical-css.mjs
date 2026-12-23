// Direção de escrita: CSS dos componentes usa propriedades lógicas (inline-start
// e inline-end), que viram sozinhas em dir="rtl". Esquerda e direita físicas só
// ficam onde a exceção escrita diz por quê (eixo de gráfico, posição calculada em
// JS, lado que a API chama de "left"/"right", centralização com translate).
// Cada exceção nomeia a família, o motivo e os seletores; seletor novo com
// esquerda ou direita físicas reprova até ganhar motivo.
// Uso: node scripts/check-logical-css.mjs [--list]
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const exceptionsFile = join(root, "scripts/logical-css-exceptions.json");
const physical =
  /(?<![-\w])(margin-left|margin-right|padding-left|padding-right|scroll-padding-left|scroll-padding-right|border-left(?:-\w+)?|border-right(?:-\w+)?|border-(?:top|bottom)-(?:left|right)-radius|left|right)\s*:|text-align\s*:\s*(left|right)\b/g;

const files = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return files(path);
    return name.endsWith(".css") ? [path] : [];
  });

export function findPhysical(css) {
  const found = [];
  const text = css.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " "));
  let selector = "";
  let depth = 0;
  const lines = text.split("\n");
  lines.forEach((line, index) => {
    for (const part of line.split(/(?=[{}])/)) {
      if (part.startsWith("{")) depth++;
      if (part.startsWith("}")) depth = Math.max(0, depth - 1);
    }
    const open = line.lastIndexOf("{");
    if (open >= 0) selector = line.slice(0, open).replace(/^.*}/, "").trim() || selector;
    const body = open >= 0 ? line.slice(open + 1) : line;
    if (depth === 0 && open < 0) return;
    for (const match of body.matchAll(physical)) {
      found.push({ line: index + 1, selector, property: match[1] ?? `text-align: ${match[2]}` });
    }
  });
  return found;
}

export function checkLogical(exceptions) {
  const problems = [];
  const used = new Set();
  for (const file of files(join(root, "src/components"))) {
    const name = relative(join(root, "src/components"), file);
    const component = name.split("/")[0];
    for (const hit of findPhysical(readFileSync(file, "utf8"))) {
      const allowed = exceptions[component]?.selectors.includes(hit.selector);
      if (allowed) used.add(`${component} ${hit.selector}`);
      else problems.push(`${name}:${hit.line} ${hit.selector} usa ${hit.property}`);
    }
  }
  const stale = Object.entries(exceptions).flatMap(([c, { selectors }]) =>
    selectors.filter((s) => !used.has(`${c} ${s}`)).map((s) => `${c} ${s}`),
  );
  return { problems, stale };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const exceptions = JSON.parse(readFileSync(exceptionsFile, "utf8")).components;
  const { problems, stale } = checkLogical(exceptions);
  if (process.argv.includes("--list")) for (const [c, e] of Object.entries(exceptions)) console.log(`${c}: ${e.reason}`);
  if (problems.length || stale.length) {
    for (const p of problems)
      console.error(`${p}. Use a propriedade lógica (inline-start/inline-end, text-align: start/end) ou escreva o motivo em scripts/logical-css-exceptions.json.`);
    for (const c of stale) console.error(`${c} está nas exceções, mas esse seletor não usa mais esquerda ou direita físicas: tire da lista.`);
    process.exit(1);
  }
  console.log(`OK: CSS dos componentes em propriedades lógicas; ${Object.keys(exceptions).length} famílias com exceção escrita.`);
}
