// NATP-01: cada família do catálogo existe no @refy-design/mobile, e com a mesma API? Lê o que o
// site já usa (nativeComponents.json e nativeDocs.json, gerados dos dois pacotes pelo TypeScript).
// Até 24/12 a régua era "tem seção no DIVERGENCIAS.md", e 151 de 164 famílias saíam divergentes,
// quase todas só pelo que é da plataforma (onPress, style, href). Agora diverge a família em que
// quem escreve para um lado erra no outro: prop que só um aceita ou valor que só um aceita.
//   node scripts/native-parity.mjs          grava src/catalog/native-parity.json
//   node scripts/native-parity.mjs --check  falha se o arquivo estiver desatualizado
import { readFileSync, writeFileSync } from 'node:fs';

export const OUTPUT = 'src/catalog/native-parity.json';
// membersOf também roda dentro do agent-kit, que pode ser chamado de outra pasta.
const fromRoot = (path) => new URL(`../${path}`, import.meta.url);

// Props que existem só de um lado porque a plataforma pede, não porque a API difere. Cada linha
// diz o equivalente do outro lado; o DIVERGENCIAS.md explica o resto.
export const PLATFORM_WEB = new Map([
  ['className', 'style'], ['href', 'navegação do app é do roteador'], ['target', 'link do DOM'], ['rel', 'link do DOM'],
  ['htmlFor', 'nativeID + accessibilityLabelledBy'], ['id', 'nativeID'], ['name', 'formulário HTML'],
  ['inputProps', 'atributos do <input>'], ['renderLink', 'link do roteador da web'], ['returnFocusRef', 'foco de teclado'],
  ['download', 'link do DOM'], ['cite', 'atributo cite do <blockquote>'],
  ['onClick', 'onPress'], ['as', 'tag do DOM'], ['titleAs', 'nível de título do DOM; accessibilityRole header no mobile'], ['portalled', 'camada do DOM'], ['onChange', 'evento do DOM; onValueChange nos dois'],
]);
export const PLATFORM_MOBILE = new Map([
  ['onPress', 'onClick'], ['onLongPress', 'menu de contexto'], ['source', 'src com arquivo empacotado'],
  ['testID', 'data-testid'], ['nativeID', 'id'], ['hitSlop', 'área de toque de 44 pt'],
  ['interactionState', 'estado forçado para a galeria'],
  ['copyToClipboard', 'navigator.clipboard'], ['highlight', 'realce que o app injeta'],
  ['controller', 'elemento <audio> do DOM'], ['bottomInset', 'env(safe-area-inset-bottom)'],
  ['pickFiles', '<input type="file">'], ['renderVideo', '<video> do DOM'],
  ['onChangeText', 'evento do TextInput; onValueChange nos dois'], ['insets', 'env(safe-area-inset-*)'],
]);
// `appearance` e `locale` não entram: mudam o desenho ou a ordem dos campos, e são API (revisão de 25/12).
/** Os conjuntos de props exigidas que não contêm outro conjunto da lista: com sobrecarga, a assinatura que exige tudo o que outra exige e mais alguma coisa não muda o mínimo para compilar (RadioGroup da web com e sem `name`). */
export const minimalSets = (sets) => sets.filter((set) => !sets.some((other) => other.length < set.length && other.every((prop) => set.includes(prop))));
const SAME_REQUIREMENT = new Map([['aria-label', 'rótulo acessível'], ['accessibilityLabel', 'rótulo acessível']]);
const platformWeb = (prop) => PLATFORM_WEB.has(prop) || /^(aria-|role$|tabIndex$|on(Key|Mouse|Pointer|Focus|Blur))/.test(prop);
const platformMobile = (prop) => PLATFORM_MOBILE.has(prop) || /^(accessibility|\w*Style$|style$)/.test(prop);

/** O que atrapalha quem usa a família nos dois lados: prop ou valor de um lado só, exigência diferente e variante que difere. */
export function divergence(doc) {
  if (!doc) return null;
  const onlyWeb = doc.onlyWeb.filter((prop) => !platformWeb(prop) && !(doc.deprecatedWeb ?? []).includes(prop));
  const onlyMobile = [...doc.props.filter((prop) => prop.onlyMobile && !prop.deprecated && !platformMobile(prop.name)).map((prop) => prop.name), ...(doc.inheritedOnlyMobile ?? [])];
  const values = (doc.valuesDiffer ?? []).filter(({ name }) => !platformWeb(name)).map(({ name, onlyWeb: web, onlyMobile: mobile }) => ({ name, onlyWeb: web, onlyMobile: mobile }));
  // O que cada lado exige para compilar, com o nome de cada lado: tirar `onChangeText` publicaria que o
  // CEP do celular compila sem retorno nenhum (revisão de 25/12, rodada 3). Só `aria-label` e
  // `accessibilityLabel` viram a mesma exigência, a do rótulo acessível.
  const exige = (sets) => [...new Set(minimalSets(sets.map((set) => set.map((prop) => SAME_REQUIREMENT.get(prop) ?? prop))).map((set) => [...set].sort().join('+')))].sort();
  const required = doc.requiredDiffer && exige(doc.requiredDiffer.web).join() !== exige(doc.requiredDiffer.mobile).join()
    ? { web: exige(doc.requiredDiffer.web), mobile: exige(doc.requiredDiffer.mobile) } : null;
  const variants = (doc.variantsDiffer ?? []).map(({ when, onlyWeb: web, onlyMobile: mobile, values: vals }) => ({
    when, onlyWeb: web.filter((prop) => !platformWeb(prop)), onlyMobile: mobile.filter((prop) => !platformMobile(prop)), values: vals.filter(({ name }) => !platformWeb(name)),
  })).filter((diff) => diff.onlyWeb.length || diff.onlyMobile.length || diff.values.length);
  if (!onlyWeb.length && !onlyMobile.length && !values.length && !required && !variants.length) return null;
  return { onlyWeb, onlyMobile, values, ...(required ? { required } : {}), ...(variants.length ? { variants } : {}) };
}

// Limite da plataforma: a diferença existe porque o outro lado não tem o recurso, e não porque a API
// foi escrita diferente. Sai da dívida, fica listada em `limits` com o motivo, e a família ganha o
// estado limite-da-plataforma. Só entra aqui o que tem motivo escrito; o resto da régua não muda.
const FORM = 'validação do <form> do HTML ao enviar; o RN não tem formulário';
const HTML_VALUE = 'tipo do atributo value do HTML (número, ou lista no <select multiple>); no RN o valor é texto';
const BUTTON_VALUE = 'valor do <button> enviado com o <form>; o RN não tem formulário';
const INPUT_ATTR = 'atributo do <input> que só vale no envio do <form> ou em campo de texto; a caixa não tem nenhum dos dois';
const CSS_TEXT = 'texto de CSS (rem, %, calc) não existe no estilo do RN, que mede em pt';
const buttonValue = { web: { value: BUTTON_VALUE } };
const inputAttrs = { web: { value: INPUT_ATTR, defaultValue: INPUT_ATTR, placeholder: INPUT_ATTR, maxLength: INPUT_ATTR } };
// `values` só cobre os tipos que o motivo explica (`types`); outro tipo a mais na web continua dívida.
// `required` só cobre a diferença descrita: `extra` são props que a web exige a mais, `swap` troca
// uma exigência da web pela do celular; depois disso os conjuntos têm de ficar iguais.
const htmlValue = { reason: HTML_VALUE, types: ['number', 'array'] };
const cssText = { reason: CSS_TEXT, types: ['string'] };
export const PLATFORM_LIMITS = {
  '*': { web: { required: FORM, minLength: FORM }, values: { value: htmlValue, defaultValue: htmlValue } },
  Button: buttonValue, IconButton: buttonValue, OAuthButton: buttonValue, GoogleButton: buttonValue, Fab: buttonValue,
  Checkbox: inputAttrs, Switch: inputAttrs,
  Select: { web: { children: '<option> e <optgroup> do <select>; o RN só tem options' }, required: { swap: { children: 'options' }, reason: 'os filhos <option> são a forma da web de passar as opções; no celular é options' } },
  RadioGroup: { required: { extra: ['name'], reason: 'name agrupa os rádios do <form> do HTML e dá nome ao campo no envio; o RN não tem formulário' } },
  RichTextEditor: { mobile: { maxLength: 'o editor da web é contenteditable, que não tem maxLength' } },
  LinkCard: { mobile: { disabled: 'o cartão da web é um link (<a>), e link do HTML não tem disabled' } },
  Marker: { mobile: { disabled: 'disabled do Text do RN; o <mark> do HTML não tem' } },
  Video: { web: { captions: 'legenda em <track> do <video>; no celular o player é do app (renderVideo)' } },
  Menu: { mobile: { scrim: 'véu da folha modal do celular; o menu da web é um popover sem véu' } },
  Tooltip: { web: { delayMs: 'espera do hover; o celular abre no toque longo', shortcut: 'atalho de teclado; o celular não tem teclado físico' } },
  Drawer: { values: { width: cssText } },
  Table: { values: { minTableWidth: cssText } },
  Trace: { mobile: { codeBlockProps: 'copiar e realçar que o app injeta no CodeBlock do celular (copyToClipboard, highlight), como no CodeBlock' } },
};

/** A diferença de exigência é só a que o limite descreve: tirada a `extra` e feita a `swap`, os conjuntos batem. */
export function requiredExplained(required, rule) {
  const norm = (set) => set.split('+').filter((prop) => prop && !(rule.extra ?? []).includes(prop)).map((prop) => rule.swap?.[prop] ?? prop);
  const key = (sets) => [...new Set(sets.map((set) => [...new Set(norm(set))].sort().join('+')))].sort().join('|');
  return key(required.web) === key(required.mobile);
}

/** Separa da diferença de um componente o que é limite da plataforma, com o motivo. */
export function splitLimits(name, diff) {
  if (!diff) return { debt: null, limits: [] };
  const own = PLATFORM_LIMITS[name] ?? {};
  const all = PLATFORM_LIMITS['*'];
  const reason = (kind, key) => own[kind]?.[key] ?? all[kind]?.[key];
  const limits = [];
  const keep = (side, kind) => (prop) => {
    const why = reason(kind, prop);
    if (!why) return true;
    limits.push({ side, prop, reason: why });
    return false;
  };
  const onlyWeb = diff.onlyWeb.filter(keep('web', 'web'));
  const onlyMobile = diff.onlyMobile.filter(keep('mobile', 'mobile'));
  const values = diff.values.filter((value) => {
    const rule = !value.onlyMobile.length && reason('values', value.name);
    if (!rule || !value.onlyWeb.every((type) => rule.types.includes(type))) return true;
    limits.push({ side: 'web', prop: value.name, values: value.onlyWeb, reason: rule.reason });
    return false;
  });
  let required = diff.required;
  if (required && own.required && requiredExplained(required, own.required)) { limits.push({ side: 'both', prop: 'required', reason: own.required.reason, ...required }); required = undefined; }
  const debt = onlyWeb.length || onlyMobile.length || values.length || required || diff.variants?.length
    ? { onlyWeb, onlyMobile, values, ...(required ? { required } : {}), ...(diff.variants?.length ? { variants: diff.variants } : {}) } : null;
  return { debt, limits };
}

/**
 * Diferença da família inteira: o nome público e cada componente da família (Charts tem LineChart e
 * D3Chart, Stat tem StatGroup) precisam existir no mobile com a mesma API. Importar pelo nome que a
 * documentação recomenda e receber TS2305 no celular também é divergência.
 */
export function familyDivergence({ id, publicName, members = [] }, native, docs) {
  // O id também conta: a família PropertyMedia documenta MediaGallery, e o PropertyMedia do celular
  // precisa ser comparado. Basta um componente da família no celular para ela não ser só da web.
  // Componente tem minúscula no nome: ENV_KEY_PATTERN é constante. O id entra quando é componente
  // documentado, nome público ou existe no celular (Charts não é componente).
  const components = [...new Set([id, publicName, ...members])].filter((name) => /^[A-Z]/.test(name) && /[a-z]/.test(name) && (name !== id || native.has(id) || name === publicName || members.includes(id)));
  if (!components.some((name) => native.has(name))) return undefined;
  const missing = components.filter((name) => !native.has(name));
  const byMember = components.filter((name) => native.has(name))
    .map((name) => {
      // Ficha ausente passaria por igual; o gerador para em vez de contar errado.
      if (!docs[name]) throw new Error(`${name} existe no mobile e não tem ficha em nativeDocs.json; rode node scripts/native-components.mjs`);
      return [name, splitLimits(name, divergence(docs[name]))];
    });
  const debts = Object.fromEntries(byMember.filter(([, { debt }]) => debt).map(([name, { debt }]) => [name, debt]));
  const limits = Object.fromEntries(byMember.filter(([, { limits: found }]) => found.length).map(([name, { limits: found }]) => [name, found]));
  if (missing.length || Object.keys(debts).length) return { missing, members: debts, ...(Object.keys(limits).length ? { limits } : {}) };
  return Object.keys(limits).length ? { missing: [], members: {}, limits } : null;
}

export function parity(components, nativeNames, docs) {
  const native = new Set(nativeNames);
  return Object.fromEntries(components.map((component) => {
    const diff = familyDivergence(component, native, docs);
    return [component.id, diff === undefined ? 'so-web' : !diff ? 'igual' : diff.missing.length || Object.keys(diff.members).length ? 'com-divergencia' : 'limite-da-plataforma'];
  }));
}

export function summary(map) {
  const counts = { igual: 0, 'limite-da-plataforma': 0, 'com-divergencia': 0, 'so-web': 0 };
  for (const status of Object.values(map)) counts[status] += 1;
  return counts;
}

/**
 * Componentes da família, como a documentação gerada os lista (api[].name), mais os outros nomes que
 * src/index.ts exporta do mesmo módulo: VisitSchedulePicker e SchedulePicker são o mesmo componente,
 * e quem importa qualquer um dos dois precisa achá-lo no celular.
 */
const webModules = () => {
  const byName = new Map();
  for (const [, names, from] of readFileSync(fromRoot('src/index.ts'), 'utf8').matchAll(/export\s*\{([^}]+)\}\s*from\s*"([^"]+)"/g)) {
    for (const part of names.split(',')) {
      const name = part.trim().split(/\s+as\s+/).pop();
      if (/^[A-Z]\w*$/.test(name)) byName.set(name, from);
    }
  }
  return byName;
};
export const membersOf = (id, modules = webModules()) => {
  const documented = (JSON.parse(readFileSync(fromRoot(`src/pages/PlaygroundPage/documentation/${id}.json`), 'utf8')).api ?? []).map(({ name }) => name);
  const from = new Set(documented.map((name) => modules.get(name)).filter(Boolean));
  return [...new Set([...documented, ...[...modules].filter(([, path]) => from.has(path)).map(([name]) => name)])];
};

function build() {
  const components = JSON.parse(readFileSync('ai/catalog.json', 'utf8')).components;
  const nativeNames = JSON.parse(readFileSync('src/pages/RefySitePage/nativeComponents.json', 'utf8'));
  const mobileVersion = JSON.parse(readFileSync('packages/native/package.json', 'utf8')).version;
  const docs = JSON.parse(readFileSync('src/pages/RefySitePage/nativeDocs.json', 'utf8'));
  const modules = webModules();
  const withMembers = components.map(({ id, publicName }) => ({ id, publicName, members: membersOf(id, modules) }));
  const families = parity(withMembers, nativeNames, docs);
  const native = new Set(nativeNames);
  const diffs = Object.fromEntries(withMembers.filter(({ id }) => ['com-divergencia', 'limite-da-plataforma'].includes(families[id]))
    .map((component) => [component.id, familyDivergence(component, native, docs)]));
  const divergences = Object.fromEntries(Object.entries(diffs).filter(([id]) => families[id] === 'com-divergencia')
    .map(([id, { limits: _limits, ...diff }]) => [id, diff]));
  const limits = Object.fromEntries(Object.entries(diffs).filter(([, diff]) => diff.limits).map(([id, diff]) => [id, diff.limits]));
  return { about: 'Gerado por scripts/native-parity.mjs. igual: mesma API nos dois, salvo o que é da plataforma (onPress e onClick, style e className, href); limite-da-plataforma: o que difere existe porque o outro lado não tem o recurso (formulário do HTML, texto de CSS, teclado), listado em limits com o motivo; com-divergencia: um componente da família falta no mobile, ou uma prop, um valor ou uma exigência difere sem ser limite, listado em divergences; so-web: não existe no mobile.', mobileVersion, summary: summary(families), families, divergences, limits };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const text = `${JSON.stringify(build(), null, 2)}\n`;
  if (process.argv.includes('--check')) {
    let current = '';
    try { current = readFileSync(OUTPUT, 'utf8'); } catch { /* ausente conta como velho */ }
    if (current !== text) { console.error(`${OUTPUT} desatualizado: rode node scripts/native-parity.mjs`); process.exit(1); }
    console.log(`OK: paridade mobile ${JSON.stringify(JSON.parse(text).summary)}`);
  } else {
    writeFileSync(OUTPUT, text);
    console.log(`${OUTPUT}: ${JSON.stringify(JSON.parse(text).summary)}`);
  }
}
