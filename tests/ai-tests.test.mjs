// Gate do teste de IA (decisão de 23/12): erro do código da tela não tira o selo, mas continua na tabela.
import assert from "node:assert/strict";
import test from "node:test";
import { aiTestProblems, aiTestSummary, isBlind, strongPass } from "../scripts/ai-tests.mjs";

const screens = (failures = []) => Array.from({ length: 9 }, (_, i) => failures[i] ?? { round: 1 + Math.floor(i / 3), prompt: 1 + (i % 3), passed: true, usedFamily: true });
const record = (failure) => ({ family: "PageHeader", prompts: ["a", "b", "c"], runs: [{ date: "2026-12-23", version: "unreleased", model: "sonnet", role: "strong", screens: screens([failure]) }] });
const typeError = { round: 1, prompt: 1, passed: false, usedFamily: true, errors: ["Comparison between two fixed numbers, which TypeScript rejects"] };

test("falha marcada como código da tela mantém o selo e aparece na tabela", () => {
  const marked = record({ ...typeError, screenCode: true });
  assert.equal(strongPass(marked), true);
  const run = aiTestSummary(marked).runs[0];
  assert.equal(run.passed, 8);
  assert.deepEqual(run.errors, [{ text: typeError.errors[0], count: 1, screenCode: true }]);
  assert.deepEqual(aiTestProblems({ PageHeader: marked }, ["PageHeader"]), []);
});

test("falha sem a marca tira o selo", () => {
  assert.equal(strongPass(record(typeError)), false);
});

test("a marca não vale em tela que passou", () => {
  const wrong = record({ round: 1, prompt: 1, passed: true, usedFamily: true, screenCode: true });
  assert.match(aiTestProblems({ PageHeader: wrong }, ["PageHeader"]).join(), /screenCode/);
});

test("rodada nova do mesmo dia vale sobre a antiga, e as duas ficam na tabela", () => {
  const twoRuns = record(typeError);
  twoRuns.runs.push({ ...twoRuns.runs[0], note: "After", screens: screens() });
  assert.equal(strongPass(twoRuns), true);
  assert.deepEqual(aiTestSummary(twoRuns).runs.map((run) => run.passed), [8, 9]);
});

test("pedido em que nenhuma tela usou a família tira o selo", () => {
  const other = record({ round: 1, prompt: 1, passed: true, usedFamily: true });
  for (const screen of other.runs[0].screens) if (screen.prompt === 2) screen.usedFamily = false;
  assert.equal(strongPass(other), false);
  other.runs[0].screens.find((screen) => screen.prompt === 2).usedFamily = true;
  assert.equal(strongPass(other), true);
});

test("rodada às cegas: versão 1.32.0 em diante, ou blind: true no registro", () => {
  assert.equal(isBlind({ version: "1.31.0" }), false);
  assert.equal(isBlind({ version: "unreleased" }), false);
  assert.equal(isBlind({ version: "1.32.0" }), true);
  assert.equal(isBlind({ version: "2.0.0" }), true);
  assert.equal(isBlind({ version: "unreleased", blind: true }), true);
});
