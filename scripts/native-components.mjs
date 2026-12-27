// Lê de @refy-design/mobile o que o site mostra na página Mobile e na aba Mobile das fichas:
// a lista de componentes exportados (nativeComponents.json) e, por componente, as props do tipo
// público, o trecho da galeria nativa que o usa e a seção da galeria onde ele aparece
// (nativeDocs.json). Tudo sai do próprio pacote; nada é escrito à mão.
//   node scripts/native-components.mjs          grava os dois arquivos
//   node scripts/native-components.mjs --check  falha se algum estiver desatualizado
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { minimalSets } from "./native-parity.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const nativeRoot = join(root, "packages/native");
const src = join(nativeRoot, "src");
const site = join(root, "src/pages/RefySitePage");

const read = (path) => {
  for (const ext of [".tsx", ".ts", "/index.tsx", "/index.ts"]) {
    try { return readFileSync(path + ext, "utf8"); } catch { /* tenta a próxima extensão */ }
  }
  throw Error(`não achei ${path}`);
};

// Só nomes em maiúscula que são função ou constante exportada: componentes, não tipos.
function exportsOf(path, seen = new Set()) {
  if (seen.has(path)) return [];
  seen.add(path);
  const source = read(path);
  const names = [...source.matchAll(/export\s+(?:const|function)\s+([A-Z]\w+)/g)].map((m) => m[1]);
  for (const m of source.matchAll(/export\s*\{([^}]+)\}\s*from\s*"([^"]+)"/g)) {
    for (const part of m[1].split(",")) {
      const name = part.trim().split(/\s+as\s+/).pop();
      if (/^[A-Z]\w+$/.test(name)) names.push(name);
    }
  }
  // Alias local, sem from: `export { EventTimeline as ActivityTimeline };`.
  for (const m of source.matchAll(/export\s*\{([^}]+)\}\s*;/g)) {
    for (const part of m[1].split(",")) {
      const name = part.trim().split(/\s+as\s+/).pop();
      if (/^[A-Z]\w+$/.test(name)) names.push(name);
    }
  }
  for (const m of source.matchAll(/export\s+\*\s+from\s+"([^"]+)"/g)) names.push(...exportsOf(join(dirname(path), m[1]), seen));
  return names;
}

// Provider e peças de montagem: exportados, mas não são componentes de tela. Label fica:
// é o FieldLabel exportado como Label, par da família Label (seção no DIVERGENCIAS.md).
const internal = new Set(["RefyProvider", "RefyScope", "MIN_TOUCH", "AnchoredLayer", "IconSlot"]);
const list = [...new Set(exportsOf(join(src, "index")))].filter((name) => !internal.has(name) && /[a-z]/.test(name)).sort();

// Props públicas de cada componente, como o TypeScript as vê. Só as declaradas pelo refy:
// as herdadas de View, Text ou Pressable ficam fora, como as do DOM ficam fora na web.
const GENERIC_OWNERS = new Set(["HTMLAttributes", "DOMAttributes", "AriaAttributes"]);
const FORM_OWNERS = new Set(["InputHTMLAttributes", "SelectHTMLAttributes", "TextareaHTMLAttributes"]);
function publicProps(base, entry) {
  const config = ts.readConfigFile(join(base, "tsconfig.json"), ts.sys.readFile).config;
  const parsed = ts.parseJsonConfigFileContent(config, ts.sys, base);
  const program = ts.createProgram([entry], { ...parsed.options, noEmit: true });
  const checker = program.getTypeChecker();
  const module = checker.getSymbolAtLocation(program.getSourceFile(entry));
  // O que a prop aceita em valores simples: literais ("sm"), `string`, `number` e `true`/`false`.
  // Objeto, função e nó ficam fora. Compara web e nativo pelo conteúdo, não pelo nome do alias
  // (ButtonSize de um lado, a união escrita do outro), e acha `width="50%"` que só um lado aceita.
  const accepts = (type) => {
    const values = new Set();
    for (const part of type.isUnion() ? type.types : [type]) {
      if (part.isStringLiteral()) values.add(JSON.stringify(part.value));
      else if (part.isNumberLiteral()) values.add(String(part.value));
      else if (part.flags & ts.TypeFlags.BooleanLiteral) values.add(checker.typeToString(part));
      else if (part.flags & ts.TypeFlags.String) values.add("string");
      else if (part.flags & ts.TypeFlags.Number) values.add("number");
      // Lista: `value` do <select multiple> aceita `readonly string[]` na web.
      else if (checker.isArrayType(part) || checker.isTupleType(part)) values.add("array");
      // `number & {}` e `string & {}` seguram o autocompletar dos literais e aceitam qualquer valor do primitivo.
      else if (part.isIntersection()) for (const member of part.types) {
        if (member.flags & ts.TypeFlags.String) values.add("string");
        else if (member.flags & ts.TypeFlags.Number) values.add("number");
      }
    }
    // `string` cobre os literais de texto e `number` os de número.
    for (const value of [...values]) {
      if ((values.has("string") && value.startsWith('"')) || (values.has("number") && /^-?\d/.test(value))) values.delete(value);
    }
    return values;
  };
  const result = {};
  for (const exported of checker.getExportsOfModule(module)) {
    const name = exported.getName();
    if (!list.includes(name)) continue;
    const symbol = exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
    const declaration = symbol.valueDeclaration ?? symbol.declarations?.[0];
    // Sobrecargas (Select da web, CEP do celular) contam como uma união das formas aceitas.
    const signatures = declaration ? checker.getTypeOfSymbolAtLocation(symbol, declaration).getCallSignatures() : [];
    const signature = signatures[0];
    if (!signature?.parameters[0]) { result[name] = { props: [], byType: false, discriminant: null, byValue: null, requires: [[]], accepted: new Set(), values: {} }; continue; }
    const type = checker.getTypeOfSymbolAtLocation(signature.parameters[0], declaration);
    // Uma união (D3Chart, PostalCodeInput) abre por variante. A tabela mostra cada prop uma vez, com os
    // tipos de todas as variantes; obrigatória só quando todas a exigem. A comparação guarda o que cada
    // variante exige e, quando há discriminante (`type`), o que cada valor dele aceita, porque somar as
    // variantes apagaria `type="area"` com `areaFill` que só um lado aceita.
    const parts = signatures.filter((sig) => sig.parameters[0]).flatMap((sig) => {
      const param = checker.getTypeOfSymbolAtLocation(sig.parameters[0], declaration);
      return param.isUnion() ? param.types : [param];
    });
    // `((v) => void)` opcional e `(v) => void` obrigatória são o mesmo tipo: tira o parêntese de fora
    // antes de comparar as variantes, e põe de volta ao juntar uma função com outro tipo.
    const unwrap = (text) => {
      if (!text.startsWith("(") || !text.endsWith(")")) return text;
      let depth = 0;
      for (let i = 0; i < text.length - 1; i++) { depth += text[i] === "(" ? 1 : text[i] === ")" ? -1 : 0; if (depth === 0) return text; }
      return text.slice(1, -1);
    };
    const typeText = (propType) => unwrap(checker.typeToString(propType, undefined, ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope).replace(/ \| undefined$/, ""));
    const own = (symbol) => (symbol.declarations ?? []).some((d) => !d.getSourceFile().fileName.includes("node_modules"));
    const variants = parts.map((part) => {
      const accepted = new Set();
      const values = {};
      const requires = [];
      const types = {};
      for (const prop of part.getProperties()) {
        const name = prop.getName();
        accepted.add(name);
        const propType = checker.getTypeOfSymbolAtLocation(prop, declaration);
        values[name] = [...accepts(propType)].sort();
        types[name] = typeText(propType);
        if (!(prop.flags & ts.SymbolFlags.Optional)) requires.push(name);
      }
      return { part, accepted, values, requires: requires.sort(), types };
    });
    // Discriminante: prop presente em toda variante, com literais e sem valor repetido entre elas.
    const discriminant = parts.length > 1 ? [...variants[0].accepted].find((name) => {
      const seen = new Set();
      return variants.every((variant) => variant.accepted.has(name) && variant.values[name].length > 0
        && variant.values[name].every((value) => /^("|-?\d|true$|false$)/.test(value) && !seen.has(value) && seen.add(value)));
    }) ?? null : null;
    const props = new Map();
    // Todas as props aceitas, herdadas inclusive: `disabled` vem do DOM na web e é declarada no nativo,
    // e não é diferença entre os dois.
    const accepted = new Set();
    const values = {};
    // Herdada da interface que todo elemento do DOM tem (`defaultValue` num <div>): não diz nada do
    // componente. A do <input> ou do <button> (`value`, `maxLength`, `disabled`) diz.
    const generic = new Set();
    let formValue = false;
    for (const prop of parts.flatMap((part) => part.getProperties())) {
      const owners = (prop.declarations ?? []).map((d) => d.parent?.name?.getText?.());
      if (owners.length && owners.every((owner) => GENERIC_OWNERS.has(owner))) generic.add(prop.getName());
      if (prop.getName() === "value" && owners.some((owner) => FORM_OWNERS.has(owner))) formValue = true;
    }
    for (const variant of variants) {
      for (const prop of variant.part.getProperties()) {
        const name = prop.getName();
        accepted.add(name);
        for (const value of variant.values[name]) (values[name] ??= new Set()).add(value);
        if (!own(prop)) continue;
        const entry = props.get(name) ?? {
          name,
          types: [],
          required: variants.every((other) => other.requires.includes(name)),
          // Nome antigo, aceito até a próxima major; a paridade não o conta como diferença.
          // Guarda a substituta quando o @deprecated diz "Use <nome>"; a ficha mobile mostra.
          ...((tag) => tag ? { deprecated: ts.displayPartsToString(tag.text).match(/^Use (\w+)/)?.[1] ?? true } : {})(prop.getJsDocTags(checker).find((tag) => tag.name === "deprecated")),
        };
        if (!entry.types.includes(variant.types[name])) entry.types.push(variant.types[name]);
        props.set(name, entry);
      }
    }
    const table = [...props.values()].map(({ types, ...prop }) => ({ name: prop.name, type: types.length > 1 ? types.map((text) => text.includes("=>") ? `(${text})` : text).join(" | ") : types[0], ...prop }));
    const byValue = discriminant && Object.fromEntries(variants.flatMap((variant) => variant.values[discriminant].map((value) => [value, { accepted: variant.accepted, values: variant.values }])));
    result[name] = {
      props: table.sort((a, b) => Number(b.required) - Number(a.required) || a.name.localeCompare(b.name)),
      byType: parts.length > 1,
      discriminant,
      byValue,
      generic,
      formValue,
      requires: [...new Set(variants.map((variant) => JSON.stringify(variant.requires)))].sort().map((text) => JSON.parse(text)),
      accepted,
      values: Object.fromEntries(Object.entries(values).map(([prop, set]) => [prop, [...set].sort()])),
    };
  }
  return result;
}

// Primeiro uso de <Name na galeria nativa, recortado do código real, e a seção que o contém.
const gallery = readFileSync(join(nativeRoot, "example/Gallery.tsx"), "utf8");
function snippet(name) {
  const start = gallery.search(new RegExp(`<${name}[\\s/>]`));
  if (start < 0) return null;
  let depth = 0, i = start, end = -1;
  // Fim da tag de abertura: o primeiro > fora de chaves e de string.
  let quote = null;
  for (; i < gallery.length; i++) {
    const c = gallery[i];
    if (quote) { if (c === quote && gallery[i - 1] !== "\\") quote = null; continue; }
    if (c === '"' || c === "'" || c === "`") { quote = c; continue; }
    if (c === "{") depth++;
    else if (c === "}") depth--;
    else if (c === ">" && depth === 0 && gallery[i - 1] !== "=") { break; }
  }
  if (gallery[i - 1] === "/") end = i + 1;
  else {
    const close = `</${name}>`;
    let nested = 0;
    for (let j = i + 1; j < gallery.length; j++) {
      if (gallery.startsWith(close, j)) { if (nested === 0) { end = j + close.length; break; } nested--; }
      else if (new RegExp(`^<${name}[\\s>]`).test(gallery.slice(j, j + name.length + 2))) {
        const tagEnd = gallery.indexOf(">", j);
        if (gallery[tagEnd - 1] !== "/") nested++;
      }
    }
  }
  if (end < 0) return null;
  const lineStart = gallery.lastIndexOf("\n", start) + 1;
  const indent = gallery.slice(lineStart, start).match(/^\s*/)[0].length;
  const code = (" ".repeat(indent) + gallery.slice(start, end)).split("\n").map((line) => line.slice(Math.min(indent, line.match(/^\s*/)[0].length))).join("\n");
  const before = gallery.slice(0, start);
  const section = [...before.matchAll(/<Section title="([^"]+)">/g)].pop()?.[1] ?? null;
  return { code, section };
}

// className (web) e style (nativo) fazem o mesmo papel; children é de ambos.
const equivalent = { className: "style", style: "className" };
// Web e nativo medidos do mesmo jeito: props que o refy declara, sem as herdadas do DOM ou do React Native.
const props = publicProps(nativeRoot, join(src, "index.ts"));
const webAll = publicProps(root, join(root, "src/index.ts"));
const webProps = (name) => webAll[name] ? webAll[name].props.map((prop) => prop.name) : null;
// Herdadas dos dois lados, mas carregam o dado do campo: `value={42}` que o DOM aceita e o TextInput
// recusa é erro de quem escreve para os dois. As outras herdadas (aria-*, autoComplete, keyboardType)
// são do DOM e do React Native e diferem por natureza.
const SHARED_INHERITED = new Set(["value", "defaultValue", "placeholder", "maxLength", "minLength", "required", "disabled"]);
const empty = { props: [], byType: false, discriminant: null, byValue: null, requires: [[]], accepted: new Set(), values: {} };
// Mesma prop com valores diferentes: `size="xs"` que a web aceita e o nativo recusa.
const compareValues = (declared, webValues, nativeValues) => Object.entries(nativeValues)
  .filter(([prop, values]) => declared.has(prop) && !(prop in equivalent) && prop !== "children" && webValues[prop] && webValues[prop].join() !== values.join())
  .map(([prop, values]) => ({ name: prop, onlyWeb: webValues[prop].filter((v) => !values.includes(v)), onlyMobile: values.filter((v) => !webValues[prop].includes(v)) }));
const docs = {};
for (const name of list) {
  const native = props[name] ?? empty;
  const webDoc = webAll[name];
  const web = webProps(name);
  // Toda a biblioteca aceita className na web e style no nativo: não marcam diferença.
  const has = (set, prop) => set.has(prop) || prop in equivalent || prop === "children";
  const webSet = webDoc?.accepted ?? new Set();
  const example = snippet(name);
  const declared = new Set([...SHARED_INHERITED, ...native.props.map((prop) => prop.name), ...(webDoc?.props ?? []).map((prop) => prop.name)]);
  // Herdada que carrega dado e só um lado aceita: `value` no Checkbox da web, `disabled` no Marker do
  // celular. `children` entra quando um lado o declara (o Select da web), e não quando vem do DOM.
  const ownChildren = [...native.props, ...(webDoc?.props ?? [])].some((prop) => prop.name === "children");
  const carried = [...SHARED_INHERITED, ...(ownChildren ? ["children"] : [])];
  // `defaultValue` vem da interface genérica, mas no campo cujo `value` é o do <input>, <select> ou
  // <textarea> (Checkbox, Select) ele é o valor inicial; no QRCode ou no ProgressBar não é.
  const specific = (doc, prop) => doc.accepted.has(prop) && (!doc.generic?.has(prop) || (prop === "defaultValue" && doc.formValue));
  const sharedOnly = webDoc ? {
    web: carried.filter((prop) => specific(webDoc, prop) && !native.accepted.has(prop)),
    mobile: carried.filter((prop) => specific(native, prop) && !webSet.has(prop)),
  } : { web: [], mobile: [] };
  const valuesDiffer = compareValues(declared, webDoc?.values ?? {}, native.values);
  // O que cada lado exige para compilar, variante a variante: Label sem children, o CEP sem nenhum dos
  // dois retornos, o Select sem options. Prop que só um lado aceita já aparece em onlyWeb/onlyMobile.
  const requires = (doc) => minimalSets(doc.requires.map((set) => set.filter((prop) => !(prop in equivalent)))).map((set) => set.join("+")).sort();
  const requiredDiffer = webDoc && requires(webDoc).join() !== requires(native).join() ? { web: webDoc.requires, mobile: native.requires } : null;
  // Por valor do discriminante, nos valores que os dois lados aceitam.
  const variantsDiffer = webDoc?.discriminant && webDoc.discriminant === native.discriminant
    ? Object.keys(native.byValue).filter((value) => webDoc.byValue[value]).map((value) => {
      const w = webDoc.byValue[value], n = native.byValue[value];
      return {
        when: `${native.discriminant}=${value}`,
        // O que um lado não aceita em variante nenhuma já está em onlyWeb/onlyMobile; aqui fica o que
        // ele aceita só com outro valor do discriminante.
        onlyWeb: [...w.accepted].filter((prop) => declared.has(prop) && !has(n.accepted, prop) && has(native.accepted, prop)).sort(),
        onlyMobile: [...n.accepted].filter((prop) => declared.has(prop) && !has(w.accepted, prop) && has(webSet, prop)).sort(),
        values: compareValues(declared, w.values, n.values).filter((diff) => diff.name !== native.discriminant),
      };
    }).filter((diff) => diff.onlyWeb.length || diff.onlyMobile.length || diff.values.length)
    : [];
  docs[name] = {
    byType: native.byType,
    discriminant: native.discriminant,
    props: native.props.map((prop) => ({ ...prop, onlyMobile: web ? !has(webSet, prop.name) : false })),
    onlyWeb: web ? [...new Set([...web.filter((prop) => !has(native.accepted, prop)), ...sharedOnly.web])] : [],
    // Nome antigo da web (PlanCard `children`): a paridade não o conta, como o do celular.
    ...((names) => names.length ? { deprecatedWeb: names } : {})((webDoc?.props ?? []).filter((prop) => prop.deprecated).map((prop) => prop.name)),
    ...(sharedOnly.mobile.length ? { inheritedOnlyMobile: sharedOnly.mobile } : {}),
    // União sem discriminante (o CEP): as formas que o celular aceita, para a ficha dizer qual atender.
    ...(native.byType && !native.discriminant ? { forms: native.requires } : {}),
    valuesDiffer,
    ...(requiredDiffer ? { requiredDiffer } : {}),
    ...(variantsDiffer.length ? { variantsDiffer } : {}),
    example: example?.code ?? null,
    section: example?.section ?? null,
  };
}

const outputs = {
  [join(site, "nativeComponents.json")]: JSON.stringify(list, null, 2) + "\n",
  [join(site, "nativeDocs.json")]: JSON.stringify(docs, null, 2) + "\n",
};
if (process.argv.includes("--check")) {
  for (const [path, json] of Object.entries(outputs)) {
    if (!existsSync(path) || readFileSync(path, "utf8") !== json) {
      console.error(`${path.slice(root.length + 1)} desatualizado: rode node scripts/native-components.mjs`);
      process.exit(1);
    }
  }
  console.log(`OK: ${list.length} componentes do mobile.`);
} else {
  for (const [path, json] of Object.entries(outputs)) writeFileSync(path, json);
  console.log(`OK: ${list.length} componentes do mobile em src/pages/RefySitePage/nativeComponents.json e nativeDocs.json.`);
}
