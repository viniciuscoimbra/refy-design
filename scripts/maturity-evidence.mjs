// Maturidade pela evidência (decisão do mantenedor, 22/12/2026): uma família é estável quando tem
// teste de interação marcado (// interação: Família), o arquivo desse teste roda o axe e a ficha
// traz como usar e quando usar outra família. Faltando um deles, ela é beta (experimental) com a
// lista do que falta. O contraste de toda família já é conferido nos temas em tests/catalog.spec.ts.
// Desde 23/12/2026 estável também pede o teste de IA (scripts/ai-tests.mjs) com 9 de 9 no modelo forte.
// As famílias que já eram estáveis antes dessa regra ficam em `aiTestGrandfathered` do registro e não
// perdem o selo por falta de teste; perdem se um teste registrado falhar. A lista só diminui.
// API mudada (decisão do coordenador, 23/12/2026): prop nova e opcional (item Added) não tira a
// dispensa. Família citada num item Changed, Deprecated ou Removed da versão que vai sair, fora dos
// itens de Docs, kit de IA e CLI, mudou comportamento ou nome: precisa do 9 de 9 medido nesta versão.
//
//   node scripts/maturity-evidence.mjs          grava src/catalog/maturity.json
//   node scripts/maturity-evidence.mjs --check  falha se o registro não bater com a evidência
import assert from "node:assert/strict";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { marksOf } from "./interaction-coverage.mjs";
import { readAiTests, strongPass } from "./ai-tests.mjs";

const REGISTRY = "src/catalog/maturity.json";

/** Famílias citadas em Changed, Deprecated ou Removed de [Unreleased]; Docs, kit de IA e CLI não mudam o componente. */
export function apiChangedFamilies(changelog, ids) {
  const start = changelog.indexOf("## [Unreleased]");
  if (start < 0) return [];
  const end = changelog.indexOf("\n## [", start + 1);
  const known = new Set(ids);
  const found = new Set();
  let section = "";
  for (const line of changelog.slice(start, end < 0 ? undefined : end).split("\n")) {
    if (line.startsWith("### ")) section = line.slice(4).trim();
    else if (line.startsWith("- ") && ["Changed", "Deprecated", "Removed"].includes(section) && !/^- (Docs|AI kit):|^- `refy[ _]/.test(line))
      for (const [, name] of line.matchAll(/`([A-Z][A-Za-z0-9]*)`/g)) if (known.has(name)) found.add(name);
  }
  return [...found].sort();
}

/** O 9 de 9 vale para a API nova só se a última rodada forte foi medida na versão que vai sair. */
const measuredNow = (record) => {
  const strong = (record?.runs ?? []).filter((run) => run.role === "strong");
  return strong.length > 0 && strong.reduce((last, run) => (run.date >= last.date ? run : last)).version === "unreleased";
};

export function computeMaturity({ catalog, specs, since, aiTests = {}, grandfathered = [], apiChanged = [] }) {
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
    const record = aiTests[family.id];
    if (!strongPass(record) && (record || !grandfathered.includes(family.id)))
      gaps.push(record ? "O teste de IA não passou 9 de 9 no modelo forte" : "Sem teste de IA no modelo forte");
    else if (apiChanged.includes(family.id) && !(strongPass(record) && measuredNow(record)))
      gaps.push("A API mudou nesta versão: falta o teste de IA 9 de 9 medido nela");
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
  const apiChanged = apiChangedFamilies(readFileSync("CHANGELOG.md", "utf8"), catalog.components.map((family) => family.id));
  const computed = computeMaturity({ catalog, specs, since: version, aiTests: readAiTests(), grandfathered: registry.aiTestGrandfathered ?? [], apiChanged });
  for (const [id, entry] of Object.entries(computed)) {
    // Depreciado é declaração do mantenedor, com migração: o cálculo não o desfaz.
    if (previous[id]?.state === "depreciado") computed[id] = previous[id];
    else if (previous[id]?.state === entry.state) entry.since = previous[id].since;
  }
  // Quem sai de estável sai também da lista de dispensa: a dispensa não volta.
  const grandfathered = (registry.aiTestGrandfathered ?? []).filter((id) => computed[id]?.state === "estavel");
  const next = { ...registry, aiTestGrandfathered: grandfathered, families: computed };
  const content = JSON.stringify(next, null, 2) + "\n";
  if (process.argv.includes("--check")) {
    assert.deepEqual(registry.families, computed, "Maturidade desatualizada: rode node scripts/maturity-evidence.mjs e npm run agent:build.");
    assert.deepEqual(registry.aiTestGrandfathered ?? [], grandfathered, "Família fora de estável ainda na dispensa do teste de IA: rode node scripts/maturity-evidence.mjs.");
    const count = (state) => Object.values(computed).filter((entry) => entry.state === state).length;
    console.log(`OK: maturidade pela evidência, ${count("estavel")} estáveis e ${count("experimental")} beta.`);
  } else {
    writeFileSync(REGISTRY, content);
    console.log(`Gravado ${REGISTRY}.`);
  }
}
