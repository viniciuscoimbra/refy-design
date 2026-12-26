// Teste de IA por família (decisão do mantenedor, 23/12/2026): três pedidos fixos, um modelo forte e um
// leve, três rodadas cada (9 telas por modelo). A IA escreve só com o catálogo, sem compilar; a tela
// passa sem erro de tsc, sem achado do `refy check` e sem quebrar ao renderizar. O registro de cada
// família mora em src/catalog/ai-tests/<Família>.json; família sem arquivo é "ainda não medida".
//
//   node scripts/ai-tests.mjs --check   confere a forma dos registros e se a família existe
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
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
      if (!["strong", "light"].includes(run.role)) problems.push(`${label}: role precisa ser strong ou light`);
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
    runs: record.runs.map(({ date, version, model, role, note, prompts, screens }) => {
      const errors = {};
      const screenCode = new Set();
      for (const screen of screens) for (const error of screen.errors ?? []) {
        errors[error] = (errors[error] ?? 0) + 1;
        if (screen.screenCode) screenCode.add(error);
      }
      return {
        date, version, model, role, ...(note ? { note } : {}), ...(prompts ? { prompts } : {}),
        passed: screens.filter((screen) => screen.passed).length,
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

if (import.meta.url === `file://${process.argv[1]}`) {
  const catalog = JSON.parse(readFileSync("ai/catalog.json", "utf8"));
  const records = readAiTests();
  const problems = aiTestProblems(records, catalog.components.map((component) => component.id));
  assert.deepEqual(problems, [], `Registro de teste de IA inválido:\n${problems.join("\n")}`);
  console.log(`OK: teste de IA registrado em ${Object.keys(records).length} de ${catalog.components.length} famílias.`);
}
