// O CI do PR roda navegador e consumidores só quando o PR mexe em algo que eles testam. A suíte
// inteira continua rodando no push do main, nas tags e na preparação de cada versão.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scope } from '../scripts/ci-scope.mjs';

test('PR só de processo, spec ou teste de node não roda navegador nem consumidores', () => {
  const files = ['openspec/specs/x/spec.md', '.agents/skills/a/SKILL.md', 'tests/ci-scope.test.mjs', 'oficina/registro.json'];
  const isPublicFile = file => !file.startsWith('oficina/');
  assert.deepEqual(scope({ event: 'pull_request', files, isPublicFile }), { browser: false, consumers: false });
  assert.deepEqual(scope({ event: 'pull_request', files }), { browser: true, consumers: true }, 'arquivo público fora da lista roda tudo');
});

test('PR que toca componente, spec de navegador, story ou dependência roda tudo', () => {
  for (const file of ['src/components/Button/Button.tsx', 'tests/core.spec.ts', 'src/stories/Button.stories.tsx', 'package-lock.json', 'playwright.config.ts', '.github/workflows/ci.yml', 'CHANGELOG.md']) {
    assert.deepEqual(scope({ event: 'pull_request', files: ['openspec/x.md', file] }), { browser: true, consumers: true }, file);
  }
});

test('push, tag e diff que falhou rodam tudo', () => {
  assert.deepEqual(scope({ event: 'push', files: ['openspec/x.md'] }), { browser: true, consumers: true });
  assert.deepEqual(scope({ event: 'pull_request', files: null }), { browser: true, consumers: true });
  assert.deepEqual(scope({ event: 'pull_request', files: [] }), { browser: true, consumers: true });
});

import { greenTwin, replacementRun } from '../scripts/ci-scope.mjs';
const run = { id: 7, event: 'pull_request', status: 'completed', conclusion: 'success', path: '.github/workflows/ci.yml' };
const mac = [
  { name: 'scope', conclusion: 'success' }, { name: 'check', conclusion: 'skipped' }, { name: 'check', conclusion: 'success' },
  { name: 'browser', conclusion: 'skipped' }, { name: 'browser', conclusion: 'success' },
  { name: 'consumers', conclusion: 'skipped' }, { name: 'consumers', conclusion: 'success' },
];

test('tag: vale um run de PR verde com todos os jobs passando; gêmeo do outro runner pulado é aceito', () => {
  assert.equal(greenTwin(run, mac), true);
});

test('tag: na dúvida roda; PR que pulou navegador ou consumidores, falha, run de push ou sem jobs não vale', () => {
  const scoped = mac.map(job => (job.name === 'browser' ? { ...job, conclusion: 'skipped' } : job));
  assert.equal(greenTwin(run, scoped), false, 'navegador pulado pelo escopo');
  assert.equal(greenTwin(run, mac.filter(job => job.name !== 'consumers')), false, 'sem consumidores');
  assert.equal(greenTwin(run, mac.map(job => (job.name === 'check' && job.conclusion === 'success' ? { ...job, conclusion: 'failure' } : job))), false);
  assert.equal(greenTwin(run, mac.map(job => (job.conclusion === 'skipped' ? { ...job, conclusion: 'cancelled' } : job))), false);
  assert.equal(greenTwin({ ...run, event: 'push' }, mac), false);
  assert.equal(greenTwin({ ...run, conclusion: 'failure' }, mac), false);
  assert.equal(greenTwin(run, []), false);
});

test('tag: procura o run pelo artefato da árvore e só aceita o deste workflow', () => {
  const calls = {
    'repos/o/r/actions/artifacts?name=arvore-abc&per_page=100': { artifacts: [{ workflow_run: { id: 6 } }, { workflow_run: { id: 7 } }] },
    'repos/o/r/actions/runs/6': { ...run, id: 6, path: '.github/workflows/outro.yml' },
    'repos/o/r/actions/runs/7': run,
    'repos/o/r/actions/runs/7/jobs?filter=latest&per_page=100': { jobs: mac },
  };
  const api = path => calls[path] ?? (() => { throw new Error(`inesperado: ${path}`); })();
  assert.equal(replacementRun({ tree: 'abc', repo: 'o/r', workflowPath: '.github/workflows/ci.yml', api }).id, 7);
  assert.equal(replacementRun({ tree: 'abc', repo: 'o/r', workflowPath: '.github/workflows/ci.yml', api: path => (path.includes('artifacts') ? { artifacts: [] } : api(path)) }), null);
});

import { greenCandidate, candidateRun } from '../scripts/ci-scope.mjs';
const sha = 'f'.repeat(40);
const cand = { id: 9, event: 'push', status: 'completed', conclusion: 'success', head_sha: sha, head_branch: 'candidato/v1.49.0', path: '.github/workflows/ci.yml' };
const pub = [
  { name: 'scope', conclusion: 'success' }, { name: 'check', conclusion: 'success' }, { name: 'consumers', conclusion: 'success' },
  { name: 'browser (chromium, 1/2)', conclusion: 'success' }, { name: 'browser (chromium, 2/2)', conclusion: 'success' },
  { name: 'check', conclusion: 'skipped' }, { name: 'browser', conclusion: 'skipped' }, { name: 'consumers', conclusion: 'skipped' },
];

test('main e tag públicos: o mesmo commit verde na candidata vale no lugar de rodar tudo de novo', () => {
  assert.equal(greenCandidate(cand, pub, sha), true);
});

test('main e tag públicos: na dúvida roda; outro SHA, outra branch, falha ou job faltando não vale', () => {
  assert.equal(greenCandidate(cand, pub, 'e'.repeat(40)), false, 'outro commit');
  assert.equal(greenCandidate({ ...cand, head_branch: 'main' }, pub, sha), false, 'não é candidata');
  assert.equal(greenCandidate({ ...cand, event: 'pull_request' }, pub, sha), false);
  assert.equal(greenCandidate({ ...cand, conclusion: 'failure' }, pub, sha), false);
  assert.equal(greenCandidate(cand, pub.filter(job => !job.name.startsWith('browser (')), sha), false, 'sem navegador');
  assert.equal(greenCandidate(cand, pub.map(job => (job.name === 'consumers' && job.conclusion === 'success' ? { ...job, conclusion: 'cancelled' } : job)), sha), false);
  assert.equal(greenCandidate(cand, [], sha), false);
  const shards = [...pub, { name: 'browser (chromium, 3/4)', conclusion: 'cancelled' }, { name: 'browser (chromium, 4/4)', conclusion: 'success' }];
  assert.equal(greenCandidate(cand, shards, sha), false, 'uma parte cancelada com as outras verdes');
});

test('main e tag públicos: procura pelo SHA e só aceita run deste workflow', () => {
  const calls = {
    [`repos/o/r/actions/runs?head_sha=${sha}&event=push&status=success&per_page=100`]: { workflow_runs: [{ ...cand, id: 8, path: '.github/workflows/outro.yml' }, cand] },
    'repos/o/r/actions/runs/9/jobs?filter=latest&per_page=100': { jobs: pub },
  };
  const api = path => calls[path] ?? (() => { throw new Error(`inesperado: ${path}`); })();
  assert.equal(candidateRun({ sha, repo: 'o/r', workflowPath: '.github/workflows/ci.yml', api }).id, 9);
  assert.equal(candidateRun({ sha, repo: 'o/r', workflowPath: '.github/workflows/ci.yml', api: path => (path.includes('head_sha') ? { workflow_runs: [] } : api(path)) }), null);
});

test('tag: volta e cartões do site pulados por condição contam como verdes (preparar da 1.52.0 rodou tudo por isso)', () => {
  const site = [...mac, { name: 'volta do site', conclusion: 'skipped' }, { name: 'cartões do site', conclusion: 'skipped' }];
  assert.equal(greenTwin(run, site), true);
  assert.equal(greenTwin(run, [...mac, { name: 'volta do site', conclusion: 'failure' }]), false);
  assert.equal(greenTwin(run, [...mac, { name: 'outro job', conclusion: 'skipped' }]), false, 'pulado sem gêmeo e fora da lista continua não valendo');
});
