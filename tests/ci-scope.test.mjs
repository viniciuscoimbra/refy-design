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
