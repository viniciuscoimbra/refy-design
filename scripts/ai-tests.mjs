// Teste de IA por família (decisão do mantenedor, 23/12/2026): três pedidos fixos, um modelo forte e um
// leve, três rodadas cada (9 telas por modelo). A IA escreve só com o catálogo, sem compilar; a tela
// passa sem erro de tsc, sem achado do `refy check` e sem quebrar ao renderizar. O registro de cada
// família mora em src/catalog/ai-tests/<Família>.json; família sem arquivo é "ainda não medida".
//
//   node scripts/ai-tests.mjs --check    confere a forma dos registros, se a família existe e se a
//                                        matriz do site (AI_TESTS_MATRIX) bate com os registros
//   node scripts/ai-tests.mjs --matrix   reescreve a matriz que a página "Testes com IA" mostra
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const AI_TESTS_DIR = "src/catalog/ai-tests";
// Com 9 telas, qualquer taxa abaixo de 9/9 é ruído: a barra do gate é zero erro no modelo forte.
export const SCREENS_PER_MODEL = 9;

export function readAiTests(root = ".") {
  const dir = join(root, AI_TESTS_DIR);
  if (!existsSync(dir)) return {};
  return Object.fromEntries(readdirSync(dir).filter((file) => file.endsWith(".json")).sort()
    .map((file) => { const record = JSON.parse(readFileSync(join(dir, file), "utf8")); return [record.family, record]; }));
}

/**
 * Rodada às cegas: a IA não via os pedidos do teste no catálogo. Até a 1.31.0 (26/12/2026) o catálogo
 * mostrava os pedidos registrados; da 1.32.0 em diante, só o placar. Rodada sem número de versão que já
 * rodou sem os pedidos à vista leva `blind: true` no registro.
 */
export function isBlind(run) {
  if (run.blind === true) return true;
  const match = /^(\d+)\.(\d+)\.\d+$/.exec(run.version ?? "");
  return Boolean(match) && (Number(match[1]) > 1 || (Number(match[1]) === 1 && Number(match[2]) >= 32));
}

export function aiTestProblems(records, familyIds) {
  const problems = [];
  const known = new Set(familyIds);
  for (const [family, record] of Object.entries(records)) {
    if (!known.has(family)) problems.push(`${family}: família inexistente no catálogo`);
    if (!Array.isArray(record.prompts) || record.prompts.length !== 3) problems.push(`${family}: precisa de três pedidos`);
    for (const run of record.runs ?? []) {
      const label = `${family} ${run.model} ${run.date}`;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(run.date ?? "")) problems.push(`${label}: data fora de AAAA-MM-DD`);
      if (!/^(\d+\.\d+\.\d+|unreleased)$/.test(run.version ?? "")) problems.push(`${label}: versão inválida`);
      if (run.prompts !== undefined && (!Array.isArray(run.prompts) || ![3, SCREENS_PER_MODEL].includes(run.prompts.length))) problems.push(`${label}: prompts da rodada precisa de três pedidos, ou nove (um por tela, rodada a rodada)`);
      if (run.note !== undefined && (typeof run.note !== "string" || !run.note.trim())) problems.push(`${label}: note precisa ser texto`);
      if (run.blind !== undefined && run.blind !== true) problems.push(`${label}: blind só vale true`);
      if (!["strong", "light", "cross"].includes(run.role)) problems.push(`${label}: role precisa ser strong, light ou cross`);
      if (run.screens?.length !== SCREENS_PER_MODEL) problems.push(`${label}: ${run.screens?.length ?? 0} telas, o teste tem ${SCREENS_PER_MODEL}`);
      for (const screen of run.screens ?? [])
      {
        if (screen.passed === Boolean(screen.errors?.length)) problems.push(`${label} rodada ${screen.round} pedido ${screen.prompt}: passed não bate com errors`);
        if (screen.screenCode !== undefined && (screen.screenCode !== true || screen.passed)) problems.push(`${label} rodada ${screen.round} pedido ${screen.prompt}: screenCode só vale true, em tela que falhou`);
      }
    }
  }
  return problems;
}

/** Resumo por rodada de teste, na forma que a ficha e o refy_component mostram. */
export function aiTestSummary(record) {
  if (!record) return undefined;
  return {
    prompts: record.prompts,
    runs: record.runs.map((run) => {
      const { date, version, model, role, note, prompts, screens } = run;
      const errors = {};
      const screenCode = new Set();
      for (const screen of screens) for (const error of screen.errors ?? []) {
        errors[error] = (errors[error] ?? 0) + 1;
        if (screen.screenCode) screenCode.add(error);
      }
      return {
        date, version, model, role, ...(isBlind(run) ? { blind: true } : {}), ...(note ? { note } : {}), ...(prompts ? { prompts } : {}),
        passed: screens.filter((screen) => screen.passed).length,
        /** Telas certas que usaram a família: o que o farol de compatibilidade conta. */
        passedWithFamily: screens.filter((screen) => screen.passed && screen.usedFamily).length,
        screenCode: screens.filter((screen) => !screen.passed && screen.screenCode).length,
        total: screens.length,
        otherFamily: screens.filter((screen) => !screen.usedFamily).length,
        errors: Object.entries(errors).map(([text, count]) => ({ text, count, ...(screenCode.has(text) ? { screenCode: true } : {}) })),
      };
    }),
  };
}

/**
 * Última rodada do modelo forte com 9 de 9: o que o gate de estável pede. Com 9 tentativas, um erro ao
 * acaso do código que a IA escreveu vai aparecer (decisão de 23/12): a tela marcada `screenCode`, cuja
 * causa nada no componente ou no catálogo explica, continua contada como falha na tabela, mas não tira
 * o selo. Rodar de novo não apaga a rodada anterior: as duas ficam no registro.
 */
export function strongPass(record) {
  // Rodadas do mesmo dia valem pela ordem do registro: a última escrita é a mais nova.
  const strong = (record?.runs ?? []).filter((run) => run.role === "strong").reduce((last, run) => (!last || run.date >= last.date ? run : last), undefined);
  if (!strong || strong.screens.length !== SCREENS_PER_MODEL) return false;
  if (!strong.screens.every((screen) => screen.passed || screen.screenCode === true)) return false;
  // Tela que não usou a família não testa a família (decisão de 23/12): cada pedido precisa de ao
  // menos uma tela com ela. Pedido que leva, com razão, a outra família é trocado e medido de novo.
  const prompts = new Set(strong.screens.map((screen) => screen.prompt));
  return [...prompts].every((prompt) => strong.screens.some((screen) => screen.prompt === prompt && screen.usedFamily));
}

const replacedPrompts = (note = "") => (/^Prompts? ([\d, and]+) replaced/.exec(note)?.[1].match(/\d/g) ?? []).length;

export const AI_TESTS_MATRIX = "src/pages/RefySitePage/data/ai-tests-matrix.json";
// "cross" é outra ferramenta de IA (o Codex CLI desde 30/12): aparece na página e na ficha, e não entra no gate.
const MODELS = { "Claude Sonnet": "sonnet", "Claude Haiku": "haiku", "Codex CLI gpt-6.3-astra": "codex" };

/**
 * A matriz da página "Testes com IA": uma linha por família, todas as rodadas de cada modelo na ordem
 * do registro, sem somar rodadas. Tela marcada `screenCode` conta como falha e aparece à parte, como na ficha.
 */
export function aiTestMatrix(records, familyIds) {
  const measured = Object.values(records).filter((record) => record.runs.length).sort((a, b) => a.family.localeCompare(b.family));
  return {
    source: AI_TESTS_DIR,
    families: familyIds.length,
    rows: measured.map((record) => ({
      family: record.family,
      runs: record.runs.map((run) => ({
        model: MODELS[run.model] ?? run.model,
        date: run.date,
        version: run.version,
        // Tela que não usou a família não testa a família (a regra do strongPass): no farol ela não conta como certa.
        // Mesmo nome e mesma conta do resumo da ficha (aiTestSummary).
        passedWithFamily: run.screens.filter((screen) => screen.passed && screen.usedFamily).length,
        screenCode: run.screens.filter((screen) => !screen.passed && screen.screenCode).length,
        total: run.screens.length,
        ...(isBlind(run) ? { blind: true } : {}),
        // Rodada que trocou um pedido refaz só as telas dele e herda as outras da anterior; a nota diz
        // "Prompt 3 replaced" ou "Prompts 1 and 3 replaced". A página mostra quantas telas são novas.
        ...(replacedPrompts(run.note) ? { newScreens: replacedPrompts(run.note) * 3 } : {}),
      })),
    })),
    unmeasured: familyIds.filter((id) => !measured.some((record) => record.family === id)).sort((a, b) => a.localeCompare(b)),
  };
}

export const AI_TESTS_LEVELS = "src/pages/RefySitePage/data/ai-tests-levels.json";
/**
 * Nível por modelo para a home e a ficha, somado aqui para a matriz inteira não entrar na primeira carga
 * do site. Mesma regra de src/pages/RefySitePage/aiTestLevels.ts: telas da última rodada às cegas de cada
 * componente medido assim no modelo; menos de 3 componentes, sem nível; Alta com 90% ou mais, Média com 70%.
 */
export function aiTestLevels(matrix) {
  const levels = {};
  for (const model of ["sonnet", "haiku", "codex"]) {
    const sum = { passed: 0, total: 0, components: 0, level: "none" };
    for (const row of matrix.rows) {
      const blind = row.runs.filter((run) => run.model === model && run.blind).slice(-1)[0];
      if (!blind) continue;
      sum.passed += blind.passedWithFamily;
      sum.total += blind.total;
      sum.components += 1;
    }
    const pct = sum.total ? (sum.passed / sum.total) * 100 : 0;
    if (sum.components >= 3 && sum.total) sum.level = pct >= 90 ? "high" : pct >= 70 ? "medium" : "low";
    levels[model] = sum;
  }
  return { source: AI_TESTS_MATRIX, levels };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const catalog = JSON.parse(readFileSync("ai/catalog.json", "utf8"));
  const records = readAiTests();
  const familyIds = catalog.components.map((component) => component.id);
  const problems = aiTestProblems(records, familyIds);
  assert.deepEqual(problems, [], `Registro de teste de IA inválido:\n${problems.join("\n")}`);
  const data = aiTestMatrix(records, familyIds);
  for (const [file, text] of [[AI_TESTS_MATRIX, `${JSON.stringify(data, null, 1)}\n`], [AI_TESTS_LEVELS, `${JSON.stringify(aiTestLevels(data), null, 1)}\n`]]) {
    if (process.argv.includes("--matrix")) writeFileSync(file, text);
    else assert.equal(existsSync(file) ? readFileSync(file, "utf8") : "", text, `${file} não bate com os registros: rode node scripts/ai-tests.mjs --matrix`);
  }
  console.log(`OK: teste de IA registrado em ${Object.keys(records).length} de ${catalog.components.length} famílias.`);
}
