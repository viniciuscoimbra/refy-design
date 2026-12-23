import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { parseMaturityRegistry, maturityFor, MATURITY_STATES } from '../scripts/maturity-registry.mjs';
const raw = JSON.parse(readFileSync('src/catalog/maturity.json', 'utf8'));
const catalog = JSON.parse(readFileSync('ai/catalog.json', 'utf8'));
const source = ts.createSourceFile('catalog.ts', readFileSync('src/pages/PlaygroundPage/catalog.ts','utf8'), ts.ScriptTarget.Latest, true);
const declaration = source.statements.flatMap(s => ts.isVariableStatement(s) ? [...s.declarationList.declarations] : []).find(d => d.name.getText(source) === 'componentCatalog');
const familyIds = declaration.initializer.elements.map(node => node.properties.find(p => p.name?.getText(source) === 'id').initializer.text);
const clone = () => structuredClone(raw);
const quality = readFileSync('docs/QUALITY.md', 'utf8');
test('registry mirrors the four QUALITY.md states; unknown family stays não avaliado', () => {
  const registry = parseMaturityRegistry(JSON.stringify(raw), familyIds);
  for (const state of registry.states) assert(quality.includes(`| ${state.label} | ${state.criteria.replace(/\.$/, '')} |`), `QUALITY.md drift: ${state.id}`);
  assert.equal(maturityFor(registry, 'NotARealFamily'), 'nao-avaliado');
});
test('maturidade pela evidência: estável só com teste de interação que roda axe e ficha completa', async () => {
  const { computeMaturity } = await import('../scripts/maturity-evidence.mjs');
  const family = (id, extra = {}) => ({ id, publicName: id, howToUse: 'Use assim.', alternatives: [{ use: 'Outra', when: 'quando' }], ...extra });
  const specs = [
    { file: 'a.spec.ts', source: 'import { axeSource } from "./support/axe";\n// interação: Alpha\ntest("alpha", () => {});\n' },
    { file: 'b.spec.ts', source: '// interação: Beta\ntest("beta", () => {});\n' },
  ];
  const result = computeMaturity({ catalog: { components: [family('Alpha'), family('Beta'), family('Gamma'), family('Delta', { alternatives: [] })] }, specs, since: '1.20.0', grandfathered: ['Alpha'] });
  assert.deepEqual(result.Alpha, { state: 'estavel', since: '1.20.0', evidence: ['tests/a.spec.ts:3'] });
  assert.deepEqual(result.Beta.gaps, ['O teste de interação não roda o axe', 'Sem teste de IA no modelo forte']);
  assert.deepEqual(result.Gamma.gaps, ['Sem teste de interação marcado', 'Sem teste de IA no modelo forte']);
  assert.deepEqual(result.Delta.gaps, ['Sem teste de interação marcado', 'Ficha sem como usar ou sem alternativas', 'Sem teste de IA no modelo forte']);
  // O registro do repositório é o que o cálculo dá.
  const states = Object.values(raw.families).map((entry) => entry.state);
  assert.ok(states.filter((s) => s === 'estavel').length >= 40 && !states.includes('nao-avaliado'));
});
test('estável pede teste de IA com 9 de 9 no modelo forte; a dispensa cai quando um teste falha', async () => {
  const { computeMaturity } = await import('../scripts/maturity-evidence.mjs');
  const family = (id) => ({ id, publicName: id, howToUse: 'Use assim.', alternatives: [{ use: 'Outra', when: 'quando' }] });
  const specs = [{ file: 'a.spec.ts', source: 'import { axeSource } from "./support/axe";\n// interação: Nova, Medida, Antiga, Falhou\ntest("x", () => {});\n' }];
  const run = (role, failed) => ({ date: '2026-12-23', version: 'unreleased', model: 'M', role,
    screens: Array.from({ length: 9 }, (_, i) => (i < failed ? { round: 1, prompt: 1, passed: false, usedFamily: true, errors: ['erro'] } : { round: 1, prompt: 1, passed: true, usedFamily: true })) });
  const aiTests = { Medida: { runs: [run('strong', 0), run('light', 3)] }, Falhou: { runs: [run('strong', 1)] } };
  const result = computeMaturity({ catalog: { components: ['Nova', 'Medida', 'Antiga', 'Falhou'].map(family) }, specs, since: '1.21.0', aiTests, grandfathered: ['Antiga', 'Falhou'] });
  assert.deepEqual(result.Nova.gaps, ['Sem teste de IA no modelo forte']);
  assert.equal(result.Medida.state, 'estavel', 'o modelo leve aparece, mas não barra');
  assert.equal(result.Antiga.state, 'estavel');
  assert.deepEqual(result.Falhou.gaps, ['O teste de IA não passou 9 de 9 no modelo forte']);
});
test('prop nova não tira o selo; família com comportamento ou nome mudado precisa do 9 de 9 nesta versão', async () => {
  const { computeMaturity, apiChangedFamilies } = await import('../scripts/maturity-evidence.mjs');
  const changelog = ['## [Unreleased]', '', '### Added', '', '- `Nova` accepts `x`.', '', '### Changed', '', '- `Mudou` no longer draws a frame.', '- Docs: the `Doc` page says more.', '', '### Deprecated', '', '- `danger` on `Renomeada` entries: use `tone`.', '', '## [1.0.0]', '', '### Changed', '', '- `Velha` changed.'].join('\n');
  const ids = ['Nova', 'Mudou', 'Doc', 'Renomeada', 'Velha', 'Medida'];
  assert.deepEqual(apiChangedFamilies(changelog, ids), ['Mudou', 'Renomeada']);
  const family = (id) => ({ id, publicName: id, howToUse: 'Use assim.', alternatives: [{ use: 'Outra', when: 'quando' }] });
  const specs = [{ file: 'a.spec.ts', source: 'import { axeSource } from "./support/axe";\n// interação: Nova, Mudou, Medida\ntest("x", () => {});\n' }];
  const run = (version) => ({ date: '2026-12-23', version, model: 'M', role: 'strong', screens: Array.from({ length: 9 }, () => ({ round: 1, prompt: 1, passed: true, usedFamily: true })) });
  const result = computeMaturity({ catalog: { components: ['Nova', 'Mudou', 'Medida'].map(family) }, specs, since: '1.22.0', aiTests: { Medida: { runs: [run('unreleased')] }, Mudou: { runs: [run('1.20.0')] } }, grandfathered: ['Nova', 'Mudou', 'Medida'], apiChanged: ['Mudou', 'Medida'] });
  assert.equal(result.Nova.state, 'estavel', 'prop nova e opcional mantém a dispensa');
  assert.deepEqual(result.Mudou.gaps, ['A API mudou nesta versão: falta o teste de IA 9 de 9 medido nela']);
  assert.equal(result.Medida.state, 'estavel', '9 de 9 medido na versão que sai');
});
test('registry accepts entries that carry the evidence each state requires', () => {
  const value = clone();
  value.families.Button = { state: 'estavel', since: '1.6.2', evidence: ['docs/evidence-of-button.md'] };
  value.families.Chip = { state: 'experimental', since: '1.6.2', gaps: ['Leitor de tela não verificado'] };
  value.families.Tag = { state: 'depreciado', since: '1.6.2', replacement: 'Chip', migration: 'Troque Tag por Chip.', removal: '2.0.0' };
  const registry = parseMaturityRegistry(value, [...familyIds, 'Tag']);
  assert.equal(maturityFor(registry, 'Button'), 'estavel');
  assert.equal(maturityFor(registry, 'Chip'), 'experimental');
  assert.equal(maturityFor(registry, 'Tag'), 'depreciado');
});
test('registry refuses claims without evidence, unknown families and malformed schemas', () => {
  const mutations = [
    [r => { r.schemaVersion = 2; }, /Unsupported maturity schema/],
    [r => { r.extra = true; }, /registry: unexpected or missing fields/],
    [r => { r.states.pop(); }, /states must list the four QUALITY\.md states in order/],
    [r => { r.states.reverse(); }, /states must list the four QUALITY\.md states in order/],
    [r => { r.states[0].label = ''; }, /label must be nonempty trimmed text/],
    [r => { r.states[0].surprise = true; }, /state nao-avaliado: unexpected or missing fields/],
    [r => { r.families.NotARealFamily = { state: 'experimental', since: '1.6.2', gaps: ['x'] }; }, /Unknown family: NotARealFamily/],
    [r => { r.families.Button = { state: 'certificado', since: '1.6.2' }; }, /Invalid maturity state: Button/],
    [r => { r.families.Button = { state: 'nao-avaliado' }; }, /Redundant entry, nao-avaliado is the default: Button/],
    [r => { r.families.Button = { state: 'estavel', since: '1.6.2' }; }, /Button: unexpected or missing fields/],
    [r => { r.families.Button = { state: 'estavel', since: '1.6.2', evidence: [] }; }, /Button\.evidence must be a nonempty list/],
    [r => { r.families.Button = { state: 'estavel', since: '1.6.2', evidence: null }; }, /Button\.evidence must be a nonempty list/],
    [r => { r.families.Button = { state: 'estavel', since: '1.6.2', evidence: '' }; }, /Button\.evidence must be a nonempty list/],
    [r => { r.families.Button = { state: 'estavel', since: 'next', evidence: ['e.md'] }; }, /Button: since must be a semver version/],
    [r => { r.families.Button = { state: 'estavel', since: '1.6.2', evidence: ['e.md'], wcag: 'AA' }; }, /Button: unexpected or missing fields/],
    [r => { r.families.Button = { state: 'experimental', since: '1.6.2' }; }, /Button: unexpected or missing fields/],
    [r => { r.families.Button = { state: 'experimental', since: '1.6.2', gaps: null }; }, /Button\.gaps must be a nonempty list/],
    [r => { r.families.Button = { state: 'experimental', since: '1.6.2', gaps: '' }; }, /Button\.gaps must be a nonempty list/],
    [r => { r.families.Button = { state: 'experimental', since: '1.6.2', gaps: ['x', 'x'] }; }, /Button\.gaps: duplicate entry/],
    [r => { r.families.Button = { state: 'depreciado', since: '1.6.2', replacement: 'Button', migration: 'm', removal: '2.0.0' }; }, /Button: replacement must be another family/],
    [r => { r.families.Button = { state: 'depreciado', since: '1.6.2', replacement: 'Missing', migration: 'm', removal: '2.0.0' }; }, /Button: replacement must be another family/],
    [r => { r.families.Button = { state: 'depreciado', since: '1.6.2', replacement: 'Chip', migration: '', removal: '2.0.0' }; }, /Button\.migration must be nonempty trimmed text/],
  ];
  for (const [mutate, reason] of mutations) { const value = clone(); mutate(value); assert.throws(() => parseMaturityRegistry(value, familyIds), reason, JSON.stringify(value.families)); }
});
test('generated agent catalog carries the states and one maturity per family', () => {
  assert.deepEqual(catalog.maturity.map(state => state.id), MATURITY_STATES);
  const registry = parseMaturityRegistry(raw, familyIds);
  assert.equal(catalog.components.length, familyIds.length);
  for (const component of catalog.components) assert.equal(component.maturity, maturityFor(registry, component.id), component.id);
});
