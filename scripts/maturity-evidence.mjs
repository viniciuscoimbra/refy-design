// Maturidade pela evidência (decisão do mantenedor, 22/12/2026): uma família é estável quando tem
// teste de interação marcado (// interação: Família), o arquivo desse teste roda o axe e a ficha
// traz como usar e quando usar outra família. Faltando um deles, ela é beta (experimental) com a
// lista do que falta. O contraste de toda família já é conferido nos temas em tests/catalog.spec.ts.
//
//   node scripts/maturity-evidence.mjs          grava src/catalog/maturity.json
//   node scripts/maturity-evidence.mjs --check  falha se o registro não bater com a evidência
import assert from "node:assert/strict";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { marksOf } from "./interaction-coverage.mjs";

const REGISTRY = "src/catalog/maturity.json";

export function computeMaturity({ catalog, specs, since }) {
  const marks = specs.flatMap(({ file, source }) => marksOf(file, source).map((mark) => ({ ...mark, axe: /\baxe\b/.test(source) })));
  const families = {};
  for (const family of catalog.components) {
    const own = marks.filter((mark) => mark.families.includes(family.id) || mark.families.includes(family.publicName));
    const withAxe = own.filter((mark) => mark.axe);
    const documented = Boolean(family.howToUse) && family.alternatives?.length > 0;
    const gaps = [];
    if (!own.length) gaps.push("Sem teste de interação marcado");
    else if (!withAxe.length) gaps.push("O teste de interação não roda o axe");
    if (!documented) gaps.push("Ficha sem como usar ou sem alternativas");
    families[family.id] = gaps.length
      ? { state: "experimental", since, gaps }
      : { state: "estavel", since, evidence: [...new Set(withAxe.map((mark) => `tests/${mark.file}:${mark.line}`))].sort() };
  }
  return families;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const catalog = JSON.parse(readFileSync("ai/catalog.json", "utf8"));
  const specs = readdirSync("tests").filter((file) => file.endsWith(".spec.ts")).sort().map((file) => ({ file, source: readFileSync(`tests/${file}`, "utf8") }));
  const registry = JSON.parse(readFileSync(REGISTRY, "utf8"));
  // A data da evidência fica a da última gravação; só muda quando o estado de uma família muda.
  const previous = registry.families;
  const version = JSON.parse(readFileSync("package.json", "utf8")).version;
  const computed = computeMaturity({ catalog, specs, since: version });
  for (const [id, entry] of Object.entries(computed)) {
    // Depreciado é declaração do mantenedor, com migração: o cálculo não o desfaz.
    if (previous[id]?.state === "depreciado") computed[id] = previous[id];
    else if (previous[id]?.state === entry.state) entry.since = previous[id].since;
  }
  const next = { ...registry, families: computed };
  const content = JSON.stringify(next, null, 2) + "\n";
  if (process.argv.includes("--check")) {
    assert.deepEqual(registry.families, computed, "Maturidade desatualizada: rode node scripts/maturity-evidence.mjs e npm run agent:build.");
    const count = (state) => Object.values(computed).filter((entry) => entry.state === state).length;
    console.log(`OK: maturidade pela evidência, ${count("estavel")} estáveis e ${count("experimental")} beta.`);
  } else {
    writeFileSync(REGISTRY, content);
    console.log(`Gravado ${REGISTRY}.`);
  }
}
