#!/usr/bin/env node
// Cor, fonte ou medida pedida por variável que ninguém define: sem valor de reserva, a regra inteira
// cai e o navegador usa o valor herdado (o verde do Cobalt que pedia --success saiu preto).
// Lê as definições em todo CSS de src/, nos temas (src/themes/*.json) e nas variáveis que o código
// escreve em style ("--nome"), e reprova var(--nome) sem reserva, em peças e telas, que nenhum
// deles define. Confere também os valores dos temas e o style escrito nas telas.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const walk = (dir, out = []) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else out.push(path);
  }
  return out;
};
const files = walk("src");
const defined = new Set();
for (const file of files) {
  const text = readFileSync(file, "utf8");
  if (file.endsWith(".css")) for (const m of text.matchAll(/(--[\w-]+)\s*:/g)) defined.add(m[1]);
  else if (/\.(tsx?|json|mjs)$/.test(file)) for (const m of text.matchAll(/["'`](--[\w-]+)["'`]\s*:|setProperty\(\s*["'`](--[\w-]+)/g)) defined.add(m[1] ?? m[2]);
}
const problems = [];
const asked = files.filter((f) => (f.endsWith(".css") && /src\/(components|blocks|patterns)\//.test(f)) || /src\/themes\/[^/]+\.json$/.test(f) || /src\/(components|blocks|pages)\/.*\.tsx$/.test(f));
for (const file of asked) {
  const lines = readFileSync(file, "utf8").split("\n");
  lines.forEach((line, i) => {
    if (/^\s*(\/\/|\*|\/\*)/.test(line)) return;
    for (const m of line.matchAll(/var\(\s*(--[\w-]+)\s*\)/g)) {
      if (!defined.has(m[1])) problems.push(`${file}:${i + 1}  ${m[1]}`);
    }
  });
}
if (problems.length) {
  console.error(`${problems.length} variáveis pedidas sem definição e sem reserva:\n${problems.join("\n")}`);
  process.exitCode = 1;
} else {
  console.log("OK: toda variável pedida sem reserva tem definição no tema, nos tokens ou no código.");
}
