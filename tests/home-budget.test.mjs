// O peso da home sai no job check do PR e no prepush:trem, com o delta da mudança, antes do trem.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { budgetFromSpec, verdict } from '../scripts/home-budget.mjs';

test('o orçamento vem do teste de navegador: um limite só', () => {
  assert.equal(budgetFromSpec(readFileSync('tests/site-home-budget.spec.ts', 'utf8')), 256000);
  assert.throws(() => budgetFromSpec('const X = 1'), /HOME_JS_GZIP_BUDGET/);
});

test('diz a folga e quanto a mudança somou; reprova só acima do limite', () => {
  const ok = verdict({ total: 255389, budget: 256000, base: 255000 });
  assert.equal(ok.ok, true);
  assert.match(ok.text, /folga 611 B/);
  assert.match(ok.text, /soma \+389 B à base \(255000 B\)/);
  const over = verdict({ total: 256465, budget: 256000, base: 255389 });
  assert.equal(over.ok, false);
  assert.match(over.text, /Acima do orçamento em 465 B/);
  assert.match(verdict({ total: 250000, budget: 256000, base: 251000 }).text, /soma -1000 B/);
  assert.doesNotMatch(verdict({ total: 1, budget: 2, base: null }).text, /soma/);
});
