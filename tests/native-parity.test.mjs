// NATP-01/02: paridade web e mobile por família, sem lista escrita à mão.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { divergence, familyDivergence, membersOf, parity, summary } from '../scripts/native-parity.mjs';

const doc = (props, onlyWeb = [], valuesDiffer = []) => ({ props: props.map(([name, onlyMobile, deprecated]) => ({ name, onlyMobile, ...(deprecated ? { deprecated } : {}) })), onlyWeb, valuesDiffer });

// Caso de 24/12: a régua do DIVERGENCIAS.md dava 151 de 164 famílias divergentes, quase todas
// só por plataforma. Agora diverge só o que faz o código de um lado errar no outro.
test('prop de plataforma e nome antigo não contam; prop ou valor de um lado só conta', () => {
  assert.equal(divergence(doc([['onPress', true], ['labelStyle', true], ['accessibilityLabel', true]], ['href', 'onClick', 'aria-label'])), null);
  assert.equal(divergence(doc([['onCheckedChange', true, true]])), null);
  // Revisão de 25/12: locale e appearance mudam ordem de campos e desenho; são API, não plataforma.
  assert.deepEqual(divergence(doc([['locale', true]])).onlyMobile, ['locale']);
  assert.deepEqual(divergence(doc([], ['appearance'])).onlyWeb, ['appearance']);
  assert.deepEqual(divergence(doc([], ['onValueChange'])), { onlyWeb: ['onValueChange'], onlyMobile: [], values: [] });
  assert.deepEqual(divergence(doc([['scrim', true]])), { onlyWeb: [], onlyMobile: ['scrim'], values: [] });
  assert.deepEqual(divergence(doc([], [], [{ name: 'size', onlyWeb: ['xs'], onlyMobile: [] }])).values, [{ name: 'size', onlyWeb: ['xs'], onlyMobile: [] }]);
});

test('componente da família que falta no mobile, ou com API diferente, faz a família divergir', () => {
  const native = new Set(['LineChart', 'D3Chart', 'Stat', 'StatGroup', 'PropertyCard']);
  const docs = { LineChart: doc([]), D3Chart: doc([], ['zoom']), Stat: doc([]), StatGroup: doc([['minTileWidth', true]]), PropertyCard: doc([]) };
  assert.deepEqual(familyDivergence({ id: 'Charts', publicName: 'LineChart', members: ['LineChart', 'D3Chart'] }, native, docs).members.D3Chart.onlyWeb, ['zoom']);
  assert.ok(familyDivergence({ id: 'Stat', publicName: 'Stat', members: ['Stat', 'StatGroup'] }, native, docs).members.StatGroup);
  assert.deepEqual(familyDivergence({ id: 'PropertyCard', publicName: 'ContentCard', members: ['ContentCard'] }, native, docs).missing, ['ContentCard']);
  assert.equal(familyDivergence({ id: 'Stat', publicName: 'Stat', members: ['Stat', 'formatStat'] }, native, docs), null);
});

// Revisão de 25/12, rodada 10: sem a ficha do Switch, a família passava por igual.
test('componente do mobile sem ficha faz o gerador parar', () => {
  assert.throws(() => familyDivergence({ id: 'Switch', publicName: 'Switch', members: ['Switch'] }, new Set(['Switch']), {}), /Switch existe no mobile e não tem ficha/);
});

// Revisão de 25/12, rodada 2: o que cada lado exige e o que cada valor de `type` aceita também é API.
test('exigência diferente e variante diferente contam; exigência de plataforma não', () => {
  const label = { ...doc([]), requiredDiffer: { web: [[]], mobile: [['children']] } };
  assert.deepEqual(divergence(label).required, { web: [''], mobile: ['children'] });
  const iconButton = { ...doc([]), requiredDiffer: { web: [['aria-label', 'icon']], mobile: [['accessibilityLabel', 'icon']] } };
  assert.equal(divergence(iconButton), null);
  // Rodada 3: tirar onChangeText publicaria que o CEP do celular compila sem retorno nenhum.
  const postal = { ...doc([]), requiredDiffer: { web: [['lookup']], mobile: [['lookup', 'onChangeText'], ['lookup', 'onValueChange']] } };
  assert.deepEqual(divergence(postal).required, { web: ['lookup'], mobile: ['lookup+onChangeText', 'lookup+onValueChange'] });
  const chart = { ...doc([]), variantsDiffer: [{ when: 'type="area"', onlyWeb: ['areaFill'], onlyMobile: [], values: [] }] };
  assert.deepEqual(divergence(chart).variants, [{ when: 'type="area"', onlyWeb: ['areaFill'], onlyMobile: [], values: [] }]);
});

test('o id da família conta como componente, e basta um no mobile para não ser só da web', () => {
  const docs = { PropertyMedia: doc([], [], [{ name: 'aspectRatio', onlyWeb: ['string'], onlyMobile: [] }]), D3Chart: doc([]) };
  const media = familyDivergence({ id: 'PropertyMedia', publicName: 'MediaGallery', members: ['MediaGallery'] }, new Set(['PropertyMedia']), docs);
  assert.deepEqual(media.missing, ['MediaGallery']);
  assert.ok(media.members.PropertyMedia);
  assert.deepEqual(familyDivergence({ id: 'Charts', publicName: 'LineChart', members: ['LineChart', 'D3Chart'] }, new Set(['D3Chart']), docs).missing, ['LineChart']);
});

test('o gerador lê interseção, herdada que carrega dado, obrigatórias e variantes do código real', () => {
  const docs = JSON.parse(readFileSync('src/pages/RefySitePage/nativeDocs.json', 'utf8'));
  const values = (name, prop) => docs[name].valuesDiffer.find((diff) => diff.name === prop);
  // `number | string` na web e número no celular: só a web aceita texto.
  assert.deepEqual(values('Drawer', 'width'), { name: 'width', onlyWeb: ['string'], onlyMobile: [] });
  // O celular também aceita o texto do CSS desde o lote 5, então o aspectRatio deixa de diferir.
  assert.equal(values('PropertyMedia', 'aspectRatio'), undefined);
  assert.ok(values('Input', 'value').onlyWeb.includes('number'));
  assert.ok(docs.Label.requiredDiffer);
  assert.ok(docs.PostalCodeInput.requiredDiffer);
  assert.ok(docs.D3Chart.variantsDiffer.some((diff) => diff.when === 'type="area"' && diff.onlyWeb.includes('areaFill')));
  // Rodada 3: herdada que carrega dado e só um lado aceita; a genérica de todo elemento do DOM não conta.
  assert.ok(docs.Checkbox.onlyWeb.includes('value'));
  assert.deepEqual(docs.LinkCard.inheritedOnlyMobile, ['disabled']);
  assert.ok(!docs.Agenda.onlyWeb.includes('defaultValue'));
  assert.ok(docs.Select.onlyWeb.includes('children'));
  assert.ok(values('Select', 'value').onlyWeb.includes('array'));
  // Rodada 4: defaultValue do campo com value próprio, minLength e required, alias local e sobrecarga.
  assert.ok(docs.Select.onlyWeb.includes('defaultValue') && docs.Checkbox.onlyWeb.includes('defaultValue'));
  assert.ok(docs.Combobox.onlyWeb.includes('minLength') && docs.Combobox.onlyWeb.includes('required'));
  assert.ok(JSON.parse(readFileSync('src/pages/RefySitePage/nativeComponents.json', 'utf8')).includes('ActivityTimeline'));
  assert.deepEqual(docs.PostalCodeInput.requiredDiffer.mobile, [['lookup', 'onAddressFound', 'onChangeText', 'value']]);
  // defaultValue genérico do DOM não conta no QRCode, cujo value não é de formulário.
  assert.ok(!docs.QRCode.onlyWeb.includes('defaultValue'));
});

test('nomes que src/index.ts exporta do mesmo módulo entram na família', () => {
  const members = membersOf('VisitSchedulePicker');
  assert.ok(members.includes('VisitSchedulePicker') && members.includes('SchedulePicker'));
  // Rodada 4: tirar um dos dois nomes do celular faz a família divergir, seja ele o id ou não.
  const family = { id: 'VisitSchedulePicker', publicName: 'SchedulePicker', members };
  const docs = { SchedulePicker: doc([]), VisitSchedulePicker: doc([]) };
  assert.deepEqual(parity([family], ['SchedulePicker'], docs), { VisitSchedulePicker: 'com-divergencia' });
  assert.deepEqual(parity([family], ['VisitSchedulePicker'], docs), { VisitSchedulePicker: 'com-divergencia' });
  assert.deepEqual(parity([family], ['SchedulePicker', 'VisitSchedulePicker'], docs), { VisitSchedulePicker: 'igual' });
  // Constante exportada não é componente.
  assert.equal(familyDivergence({ id: 'KeyValueEditor', publicName: 'KeyValueEditor', members: ['KeyValueEditor', 'ENV_KEY_PATTERN'] }, new Set(['KeyValueEditor']), { KeyValueEditor: doc([]) }), null);
  // Nome antigo da web não conta, como o do celular.
  assert.equal(divergence({ ...doc([], ['children']), deprecatedWeb: ['children'] }), null);
});

test('família sem export nativo é so-web; com divergência real é com-divergencia; o resto é igual', () => {
  const docs = { Select: doc([['options', true]]), Badge: doc([['style', true]], ['className']) };
  const map = parity([{ id: 'Select', publicName: 'Select' }, { id: 'Badge', publicName: 'Badge' }, { id: 'Command', publicName: 'Command' }], ['Select', 'Badge'], docs);
  assert.deepEqual(map, { Select: 'com-divergencia', Badge: 'igual', Command: 'so-web' });
  assert.deepEqual(summary(map), { igual: 1, 'com-divergencia': 1, 'so-web': 1 });
});

test('catálogo e relatório dizem o mesmo para cada família', () => {
  const catalog = JSON.parse(readFileSync('ai/catalog.json', 'utf8'));
  const report = JSON.parse(readFileSync('src/catalog/native-parity.json', 'utf8'));
  for (const component of catalog.components) assert.equal(component.mobile, report.families[component.id], component.id);
  assert.equal(Object.keys(report.families).length, catalog.components.length);
});

test('refy component diz que Command é só da web', () => {
  const out = JSON.parse(execFileSync('node', ['tools/refy-agent/cli.mjs', 'component', 'Command'], { encoding: 'utf8' }));
  assert.equal(out.mobile, 'so-web');
});
