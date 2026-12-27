// NATP-01/02: paridade web e mobile por família, sem lista escrita à mão.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { divergence, splitLimits, familyDivergence, membersOf, parity, summary } from '../scripts/native-parity.mjs';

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
  // Lote 6: a assinatura que exige mais do que outra não muda o mínimo para compilar (RadioGroup da web).
  const twoSignatures = { ...doc([]), requiredDiffer: { web: [['name', 'options'], ['options']], mobile: [['options']] } };
  assert.equal(divergence(twoSignatures), null);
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
  // Lote 6: Label sem filhos compila nos dois; o CEP do celular aceita os dois nomes e ainda exige um
  // retorno, e o Select da web exige filhos ou options.
  assert.equal(docs.Label.requiredDiffer, undefined);
  assert.deepEqual(docs.PostalCodeInput.requiredDiffer.mobile, [['lookup', 'onAddressFound', 'onChangeText', 'value']]);
  // Select da web como na 1.35.0: exige os filhos <option>.
  assert.deepEqual(docs.Select.requiredDiffer.web, [['children']]);
  // O gerador lê as variantes pelo discriminante `type`; desde o lote 8 o `area` do celular também
  // aceita `areaFill`, então nenhuma variante do gráfico difere.
  assert.equal(docs.D3Chart.discriminant, 'type');
  assert.equal(docs.D3Chart.variantsDiffer, undefined);
  // Rodada 3: herdada que carrega dado e só um lado aceita; a genérica de todo elemento do DOM não conta.
  assert.ok(docs.Checkbox.onlyWeb.includes('value'));
  assert.deepEqual(docs.LinkCard.inheritedOnlyMobile, ['disabled']);
  assert.ok(!docs.Agenda.onlyWeb.includes('defaultValue'));
  assert.ok(docs.Select.onlyWeb.includes('children'));
  assert.ok(values('Select', 'value').onlyWeb.includes('array'));
  // Rodada 4: defaultValue do campo com value próprio, minLength e required, alias local e sobrecarga.
  assert.ok(!docs.Select.onlyWeb.includes('defaultValue') && docs.Checkbox.onlyWeb.includes('defaultValue'));
  assert.ok(docs.Combobox.onlyWeb.includes('minLength') && docs.Combobox.onlyWeb.includes('required'));
  assert.ok(JSON.parse(readFileSync('src/pages/RefySitePage/nativeComponents.json', 'utf8')).includes('ActivityTimeline'));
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
  assert.deepEqual(summary(map), { igual: 1, 'limite-da-plataforma': 0, 'com-divergencia': 1, 'so-web': 1 });
});

// Lote 6: o que existe de um lado porque o outro não tem o recurso sai da dívida com o motivo escrito;
// o que sobra continua contando.
test('limite da plataforma sai da dívida com motivo, e o resto continua divergente', () => {
  const input = doc([], ['required', 'minLength'], [{ name: 'value', onlyWeb: ['number'], onlyMobile: [] }]);
  assert.equal(parity([{ id: 'Input', publicName: 'Input' }], ['Input'], { Input: input }).Input, 'limite-da-plataforma');
  const limited = familyDivergence({ id: 'Input', publicName: 'Input' }, new Set(['Input']), { Input: input });
  assert.deepEqual(limited.members, {});
  assert.deepEqual(limited.limits.Input.map(({ prop }) => prop), ['required', 'minLength', 'value']);
  assert.ok(limited.limits.Input.every(({ reason }) => reason.length > 20));
  const button = doc([], ['appearance', 'value']);
  const mixed = familyDivergence({ id: 'Button', publicName: 'Button' }, new Set(['Button']), { Button: button });
  assert.deepEqual(mixed.members.Button.onlyWeb, ['appearance']);
  assert.deepEqual(mixed.limits.Button.map(({ prop }) => prop), ['value']);
  assert.equal(parity([{ id: 'Button', publicName: 'Button' }], ['Button'], { Button: button }).Button, 'com-divergencia');
  // Valor que o celular aceita e a web não, ou prop sem motivo escrito, não vira limite.
  const other = doc([], ['appearance'], [{ name: 'value', onlyWeb: ['number'], onlyMobile: ['boolean'] }]);
  assert.equal(splitLimits('Input', divergence(other)).debt.values.length, 1);
  // O limite cobre só o tipo e a exigência que o motivo explica (revisão de 27/12).
  const text = doc([], [], [{ name: 'value', onlyWeb: ['number', 'string'], onlyMobile: [] }]);
  assert.equal(splitLimits('Input', divergence(text)).debt.values.length, 1);
  const radio = { ...doc([]), requiredDiffer: { web: [['name', 'options']], mobile: [['options']] } };
  assert.equal(splitLimits('RadioGroup', divergence(radio)).debt, null);
  const radioMore = { ...doc([]), requiredDiffer: { web: [['label', 'name', 'options']], mobile: [['options']] } };
  assert.ok(splitLimits('RadioGroup', divergence(radioMore)).debt.required);
  const select = { ...doc([]), requiredDiffer: { web: [['children']], mobile: [['options']] } };
  assert.equal(splitLimits('Select', divergence(select)).debt, null);
  const selectNone = { ...doc([]), requiredDiffer: { web: [[]], mobile: [['options']] } };
  assert.ok(splitLimits('Select', divergence(selectNone)).debt.required);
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
