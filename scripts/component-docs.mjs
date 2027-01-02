import assert from "node:assert/strict";
import { readAiTests, aiTestSummary } from "./ai-tests.mjs";
import { parseComponentUsage } from "./component-usage.mjs";
import { parseCollectionRegistry, collectionIdsFor } from "./collection-registry.mjs";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
  renameSync,
  mkdtempSync,
  symlinkSync,
  rmSync,
} from "node:fs";
import { resolve, join, relative, basename } from "node:path";
import { tmpdir } from "node:os";
import { execFileSync, spawnSync } from "node:child_process";
import ts from "typescript";
import { themeValues } from "./tokens.mjs";
import { format } from "prettier";

const root = process.cwd();
const guides = JSON.parse(
  readFileSync("src/pages/PlaygroundPage/componentGuides.json", "utf8"),
);
const check = process.argv.includes("--check");
const dir = "src/pages/PlaygroundPage/documentation";

// Tokens do componente: os ganchos de src/tokens/component-hooks.json que o CSS da família lê,
// com o valor que vale quando o tema não define o gancho (o fallback do var()).
// Selo de maturidade da ficha: estado calculado por scripts/maturity-evidence.mjs.
const maturityRegistry = JSON.parse(readFileSync("src/catalog/maturity.json", "utf8"));
// Teste de IA da família (scripts/ai-tests.mjs); sem registro, a ficha diz "ainda não medido".
const aiTests = readAiTests();
const componentHooks = new Set(JSON.parse(readFileSync("src/tokens/component-hooks.json", "utf8")));
const lightValues = themeValues("light");
// Prefixo da família em kebab-case: Button → --button-, DatePicker → --date-picker-.
const familyPrefix = (id) => `--${id.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase()}-`;
function familyTokens(id) {
  const folder = `src/components/${id}`;
  if (!existsSync(folder)) return [];
  const found = new Map();
  for (const file of readdirSync(folder).filter((name) => name.endsWith(".module.css")).sort()) {
    const css = readFileSync(join(folder, file), "utf8");
    for (const match of css.matchAll(/var\(\s*(--[\w-]+)\s*(,)?/g)) {
      const name = match[1];
      const own = name.startsWith(familyPrefix(id)) && (componentHooks.has(name) || name in lightValues);
      if (!own || found.has(name)) continue;
      let fallback = "";
      if (match[2]) {
        let depth = 1, i = match.index + match[0].length;
        const start = i;
        for (; i < css.length && depth; i++) {
          if (css[i] === "(") depth++;
          else if (css[i] === ")") depth--;
        }
        fallback = css.slice(start, i - 1).replace(/\s+/g, " ").trim();
      }
      // Sem fallback no var(), o padrão é o valor que a fundação dá ao token no modo claro.
      found.set(name, fallback || lightValues[name] || "");
    }
  }
  return [...found].sort(([a], [b]) => a.localeCompare(b)).map(([name, fallback]) => ({ name, fallback }));
}
const files = readdirSync("src/components").flatMap((name) => {
  const path = `src/components/${name}/${name}.stories.tsx`;
  return existsSync(path) ? [resolve(path)] : [];
});
const program = ts.createProgram(
  [
    ...files,
    resolve("src/index.ts"),
    resolve("src/locales/pt.tsx"),
    resolve("src/pages/PlaygroundPage/catalog.ts"),
  ],
  {
    target: ts.ScriptTarget.ES2020,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    jsx: ts.JsxEmit.ReactJSX,
    strict: true,
    skipLibCheck: true,
    esModuleInterop: true,
    resolveJsonModule: true,
  },
);
const checker = program.getTypeChecker();
const printer = ts.createPrinter({
  newLine: ts.NewLineKind.LineFeed,
  removeComments: false,
});
const unwrap = (node) => {
  while (
    node &&
    (ts.isSatisfiesExpression(node) ||
      ts.isAsExpression(node) ||
      ts.isParenthesizedExpression(node))
  )
    node = node.expression;
  return node;
};
const aliased = (symbol) =>
  symbol?.flags & ts.SymbolFlags.Alias
    ? checker.getAliasedSymbol(symbol)
    : symbol;
const index = program.getSourceFile(resolve("src/index.ts"));
const exports = checker.getExportsOfModule(checker.getSymbolAtLocation(index));
const preferred = new Map();
for (const symbol of exports) preferred.set(aliased(symbol), symbol.name);
const property = (node, name) => {
  node = unwrap(node);
  if (!node) return undefined;
  if (ts.isIdentifier(node))
    return property(
      checker.getSymbolAtLocation(node)?.valueDeclaration?.initializer,
      name,
    );
  if (!node || !ts.isObjectLiteralExpression(node)) return undefined;
  let found;
  for (const prop of node.properties) {
    if (ts.isSpreadAssignment(prop))
      found = property(prop.expression, name) ?? found;
    else if (
      prop.name?.getText().replaceAll(/['"]/g, "") === name &&
      ts.isPropertyAssignment(prop)
    )
      found = prop.initializer;
  }
  return found;
};
const catalogFile = program.getSourceFile(
  resolve("src/pages/PlaygroundPage/catalog.ts"),
);
const catalogNode = catalogFile.statements
  .flatMap((s) =>
    ts.isVariableStatement(s) ? [...s.declarationList.declarations] : [],
  )
  .find((d) => d.name.getText() === "componentCatalog").initializer;
const catalog = catalogNode.elements.map((node) =>
  Object.fromEntries(
    ["id", "label", "level", "story", "note"].map((key) => [
      key,
      property(node, key)?.text,
    ]),
  ),
);
const usageGuide = parseComponentUsage(
  readFileSync("docs/COMPONENT_USAGE.md", "utf8"),
  catalog.map((entry) => entry.id),
);
const canonical = (code) =>
  code.replace(
    /\b(PropertyActionGroup|PropertyCard|PropertyMedia|SwipeDeck|VisitSchedulePicker|EventTimeline)(Props|Item|Action|Mode)?\b/g,
    (_, name, suffix = "") =>
      ({
        PropertyActionGroup: "DecisionActions",
        PropertyCard: "ContentCard",
        PropertyMedia: "MediaGallery",
        SwipeDeck: "DecisionDeck",
        VisitSchedulePicker: "SchedulePicker",
        EventTimeline: "ActivityTimeline",
      })[name] + suffix,
  );
const title = (name) =>
  name.replace(/([a-zá-ú])([A-ZÁ-Ú])/g, "$1 $2").replaceAll("_", " ");

/** `const photos = { shopTeapot: "https://refy.design/demo/loja-bule.webp", ... };` */
function demoAssetDeclaration(fromFile, module, local) {
  const index = resolve(fromFile, "..", module, "index.ts");
  const text = readFileSync(index, "utf8");
  const files = Object.fromEntries(
    [...text.matchAll(/^import (\w+) from "\.\/([^"]+)";$/gm)].map((m) => [m[1], m[2]]),
  );
  const object = /export const \w+ = \{([\s\S]*?)\};/.exec(text)?.[1] ?? "";
  const entries = [...object.matchAll(/(\w+)(?:\s*:\s*(\w+))?\s*,?/g)]
    .filter((m) => files[m[2] ?? m[1]] && new RegExp(`\\b${local}\\.${m[1]}\\b`).test(readFileSync(fromFile, "utf8")))
    .map((m) => `  ${m[1]}: "https://refy.design/demo/${files[m[2] ?? m[1]]}",`);
  return `const ${local} = {\n${entries.join("\n")}\n};`;
}

async function exampleSource(sf, meta, story) {
  const imports = new Map();
  const declarations = new Map();
  const visited = new Set();
  function addImport(module, imported, local, typeOnly = false) {
    const key = `${module}:${local}`;
    imports.set(key, { module, imported, local, typeOnly });
  }
  function gather(node) {
    if (!node) return;
    function identifier(item) {
      const symbol =
        ts.isShorthandPropertyAssignment(item.parent) &&
        item.parent.name === item
          ? checker.getShorthandAssignmentValueSymbol(item.parent)
          : checker.getSymbolAtLocation(item);
      if (!symbol || visited.has(symbol)) return;
      visited.add(symbol);
      const declaration = symbol.declarations?.[0];
      if (!declaration) return;
      if (
        ts.isImportSpecifier(declaration) ||
        ts.isImportClause(declaration) ||
        ts.isNamespaceImport(declaration)
      ) {
        let statement = declaration;
        while (statement && !ts.isImportDeclaration(statement))
          statement = statement.parent;
        const module = statement.moduleSpecifier.text;
        const local = declaration.name.text;
        const imported = ts.isImportSpecifier(declaration)
          ? (declaration.propertyName?.text ?? local)
          : ts.isNamespaceImport(declaration)
            ? "*"
            : "default";
        if (module === "react")
          return addImport(
            module,
            imported,
            local,
            statement.importClause?.isTypeOnly || declaration.isTypeOnly,
          );
        if (module.startsWith("@storybook/")) return;
        // Fotos e mídia de demonstração: a story usa o arquivo do pacote do site; o exemplo
        // mostra o endereço público em refy.design/demo, que roda fora do repositório.
        const demoAssets = /(^|\/)blocks\/(photos|media)$/.exec(module);
        if (demoAssets) {
          declarations.set(local, demoAssetDeclaration(sf.fileName, module, local));
          return;
        }
        // Provedor de um idioma: o exemplo mostra o caminho público dele, que é o que o refy check aceita
        // com idioma fixo. O de "@refy-design/web" leva três dicionários e o check o recusa assim.
        const singleLocale = /(^|\/)locales\/(pt|es)$/.exec(module);
        if (singleLocale)
          return addImport(`@refy-design/web/locales/${singleLocale[2]}`, imported, local);
        const target = aliased(symbol);
        if (preferred.has(target))
          return addImport(
            "@refy-design/web",
            preferred.get(target),
            local,
            statement.importClause?.isTypeOnly || declaration.isTypeOnly,
          );
        if (!module.startsWith("."))
          return addImport(
            module,
            imported,
            local,
            statement.importClause?.isTypeOnly || declaration.isTypeOnly,
          );
        const original = target?.valueDeclaration ?? target?.declarations?.[0];
        if (!original)
          throw new Error(
            `Dependência não resolvida: ${local} em ${sf.fileName}`,
          );
        collect(original);
        if (original.name && original.name.getText() !== local)
          declarations.set(
            `${local}:alias`,
            `const ${local} = ${original.name.getText()};`,
          );
        return;
      }
      if (declaration.getSourceFile().fileName.includes("/node_modules/"))
        return;
      collect(declaration);
    }
    function walk(item) {
      if (ts.isIdentifier(item)) identifier(item);
      ts.forEachChild(item, walk);
    }
    walk(node);
  }
  function collect(declaration) {
    let top;
    if (
      ts.isVariableDeclaration(declaration) &&
      ts.isVariableDeclarationList(declaration.parent) &&
      ts.isVariableStatement(declaration.parent.parent) &&
      ts.isSourceFile(declaration.parent.parent.parent)
    )
      top = declaration.parent.parent;
    else if (
      (ts.isFunctionDeclaration(declaration) ||
        ts.isInterfaceDeclaration(declaration) ||
        ts.isTypeAliasDeclaration(declaration) ||
        ts.isEnumDeclaration(declaration) ||
        ts.isModuleDeclaration(declaration)) &&
      ts.isSourceFile(declaration.parent)
    )
      top = declaration;
    else return;
    const key = `${top.getSourceFile().fileName}:${top.pos}`;
    if (declarations.has(key)) return;
    const source = top.getText().replace(/^export\s+(default\s+)?/, "");
    declarations.set(key, "");
    for (const ambient of top
      .getSourceFile()
      .statements.filter(
        (node) =>
          ts.isModuleDeclaration(node) &&
          node.flags & ts.NodeFlags.GlobalAugmentation,
      ))
      if (ambient !== top) collect(ambient);
    gather(top);
    declarations.delete(key);
    declarations.set(key, source);
  }
  const component = property(meta, "component");
  assert(component, `Componente de meta ausente: ${sf.fileName}`);
  const render = property(story, "render") ?? property(meta, "render");
  const baseArgs = property(meta, "args");
  const storyArgs = property(story, "args");
  function argProperties(node) {
    node = unwrap(node);
    if (!node) return [];
    if (ts.isIdentifier(node))
      return argProperties(
        aliased(checker.getSymbolAtLocation(node))?.valueDeclaration
          ?.initializer,
      );
    if (ts.isPropertyAccessExpression(node) && node.name.text === "args")
      return argProperties(property(node.expression, "args"));
    if (!ts.isObjectLiteralExpression(node))
      throw new Error(`Args não suportados: ${node.getText()}`);
    return node.properties.flatMap((prop) =>
      ts.isSpreadAssignment(prop) ? argProperties(prop.expression) : [prop],
    );
  }
  const args = [
    ...new Map(
      [baseArgs, storyArgs]
        .flatMap(argProperties)
        .map((prop) => [prop.name.getText(), prop]),
    ).values(),
  ];
  let body = "";
  let needsArgs = !render;
  if (render) {
    gather(render);
    let fn = unwrap(render);
    if (ts.isIdentifier(fn))
      fn =
        checker.getSymbolAtLocation(fn)?.valueDeclaration?.initializer ??
        checker.getSymbolAtLocation(fn)?.valueDeclaration;
    assert(
      ts.isArrowFunction(fn) ||
        ts.isFunctionExpression(fn) ||
        ts.isFunctionDeclaration(fn),
      `Render não suportado: ${render.getText()}`,
    );
    needsArgs = false;
    if (fn.parameters.length) {
      const parameterSymbol = checker.getSymbolAtLocation(
        fn.parameters[0].name,
      );
      function referencesParameter(node) {
        if (
          ts.isIdentifier(node) &&
          checker.getSymbolAtLocation(node) === parameterSymbol
        )
          needsArgs = true;
        ts.forEachChild(node, referencesParameter);
      }
      referencesParameter(fn.body);
    }
    if (needsArgs)
      assert(
        fn.parameters.length === 1 && ts.isIdentifier(fn.parameters[0].name),
        `Parâmetros inesperados: ${fn.getText()}`,
      );
    body = ts.isBlock(fn.body)
      ? fn.body.statements.map((node) => node.getText()).join("\n")
      : `return (${fn.body.getText()});`;
    if (needsArgs && fn.parameters[0].name.text !== "args")
      body = `const ${fn.parameters[0].name.text} = args;\n${body}`;
  } else {
    gather(component);
    body = `return <${component.getText()} {...args} />;`;
  }
  let argsDeclaration = "";
  if (needsArgs) {
    args.forEach(gather);
    gather(component);
    if (args.length) {
      addImport("react", "ComponentProps", "ComponentProps", true);
      const keys = [
        ...new Set(
          args.map((arg) => arg.name.getText().replaceAll(/['"]/g, "")),
        ),
      ]
        .map((key) => JSON.stringify(key))
        .join(" | ");
      argsDeclaration = `const args: Pick<ComponentProps<typeof ${component.getText()}>, ${keys}> = { ${args.map((arg) => arg.getText()).join(", ")} };\n`;
    } else argsDeclaration = "const args = {};\n";
  }
  const importCode = [...imports.values()]
    .sort(
      (a, b) =>
        a.module.localeCompare(b.module) || a.local.localeCompare(b.local),
    )
    .map(
      ({ module, imported, local, typeOnly }) =>
        `import ${typeOnly ? "type " : ""}${imported === "default" ? local : imported === "*" ? `* as ${local}` : `{ ${imported}${imported !== local ? ` as ${local}` : ""} }`} from '${module}';`,
    )
    .join("\n");
  const code = `${importCode}\n\n${[...declarations.values()].filter(Boolean).join("\n\n")}\n\nexport function Example() {\n${argsDeclaration}${body}\n}\n`;
  const clean = canonical(code).replace(/\b(\w+) as \1\b/g, "$1");
  const parsed = ts.createSourceFile(
    "example.tsx",
    clean,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  return (
    await format(printer.printFile(parsed), {
      parser: "typescript",
      singleQuote: true,
      printWidth: 88,
      tabWidth: 2,
      trailingComma: "all",
    })
  ).trim();
}

function propsFor(symbol) {
  const target = aliased(symbol);
  const declaration = target?.valueDeclaration ?? target?.declarations?.[0];
  if (
    !declaration ||
    !declaration.getSourceFile().fileName.includes("/src/components/")
  )
    return null;
  let type = checker.getTypeOfSymbolAtLocation(target, declaration);
  // Componente com sobrecarga (o Select com filhos ou com `options`) junta as props de todas as
  // assinaturas: obrigatória só se toda assinatura exigir, e o tipo vem de onde a prop não é `never`.
  // A assinatura antiga é a última, e a ordem das linhas segue a dela.
  const params = type.getCallSignatures().map((call) => call.parameters[0]).filter(Boolean).reverse();
  if (!params.length) return null;
  const signatures = params.map((param) => checker.getTypeOfSymbolAtLocation(param, declaration));
  // Lido da declaração, sem pedir o tipo ao checker: pedir antes da hora muda a ordem das uniões
  // nas fichas de outros componentes.
  const absent = (prop) => prop.valueDeclaration?.type?.kind === ts.SyntaxKind.NeverKeyword;
  const merged = new Map();
  for (const signature of signatures)
    for (const prop of signature.getProperties()) {
      const seen = merged.get(prop.name);
      if (!seen || (absent(seen) && !absent(prop))) merged.set(prop.name, prop);
    }
  const optionalSomewhere = new Set(signatures.length < 2 ? [] : [...merged.keys()].filter((name) => signatures.some((signature) => {
    const prop = signature.getProperty(name);
    return !prop || prop.flags & ts.SymbolFlags.Optional || absent(prop);
  })));
  const props = { getProperties: () => [...merged.values()] };
  const own = props
    .getProperties()
    .filter((prop) =>
      prop.declarations?.some((d) =>
        d.getSourceFile().fileName.includes("/src/components/") ||
        d.getSourceFile().fileName.includes("/src/contracts/"),
      ),
    );
  // Atributo HTML herdado só entra quando é do controle de formulário que o componente desenha:
  // `value`/`onChange` de um <div> ou de um <button> não são estado do componente, e listá-los
  // com descrição de estado fazia a IA usar `value` no Checkbox. Caixa de marcar ganha `checked`.
  const formControl = /^(InputHTMLAttributes|SelectHTMLAttributes|TextareaHTMLAttributes)$/;
  const declaredIn = (prop) => prop.declarations?.map((d) => d.parent?.name?.getText?.()).find(Boolean) ?? "";
  const checkable = checkableComponent(declaration);
  const inherited = props
    .getProperties()
    .filter((prop) => {
      if (["dir", "htmlFor", "children", "className", "style", "id", "type", "placeholder", "disabled", "onClick", "onFocus", "onBlur", "onKeyDown", "aria-label"].includes(prop.name))
        return true;
      // `required` e companhia: o guia de formulário manda usá-los, e a ficha que os omitia fazia a IA duvidar.
      if (["value", "defaultValue", "onChange", "required", "name", "autoComplete", "inputMode", "aria-describedby", "aria-invalid"].includes(prop.name)) return formControl.test(declaredIn(prop));
      if (["checked", "defaultChecked"].includes(prop.name)) return checkable;
      // `maxLength` do campo de texto e `form` do botão: as IAs do teste combinado de 23/12 cortaram o
      // texto à mão e trocaram o submit por onClick porque a ficha não os listava.
      if (["maxLength", "minLength"].includes(prop.name)) return /^(InputHTMLAttributes|TextareaHTMLAttributes)$/.test(declaredIn(prop));
      if (prop.name === "form") return /^(ButtonHTMLAttributes|InputHTMLAttributes|SelectHTMLAttributes|TextareaHTMLAttributes)$/.test(declaredIn(prop));
      return false;
    });
  const chosen = [
    ...new Map(
      [...own, ...inherited].map((prop) => [prop.name, prop]),
    ).values(),
  ];
  const defaults = {};
  function findDefaults(node) {
    if (ts.isParameter(node) && ts.isObjectBindingPattern(node.name))
      for (const binding of node.name.elements)
        if (binding.initializer)
          defaults[binding.propertyName?.getText() ?? binding.name.getText()] =
            binding.initializer.getText();
    ts.forEachChild(node, findDefaults);
  }
  findDefaults(declaration);
  // Componente com prop `locale` se embrulha num LocaleOverride e passa as props ao corpo
  // `<Nome>Scoped`, no mesmo arquivo: os padrões moram na desestruturação desse corpo.
  const scoped = `${target.name}Scoped`;
  for (const statement of declaration.getSourceFile().statements)
    if (ts.isFunctionDeclaration(statement) && statement.name?.text === scoped) findDefaults(statement);
    else if (ts.isVariableStatement(statement))
      for (const variable of statement.declarationList.declarations)
        if (variable.name.getText() === scoped) findDefaults(variable);
  const rows = chosen.map((prop) => ({
    name: prop.name,
    ...deprecation(prop),
    ...(defaults[prop.name] ? { defaultValue: defaults[prop.name] } : {}),
    type: checker
      .typeToString(
        checker.getTypeOfSymbolAtLocation(
          prop,
          prop.valueDeclaration ?? declaration,
        ),
        undefined,
        ts.TypeFormatFlags.NoTruncation,
      )
      .replace(/import\("[^"]+"\)\./g, ""),
    required: !(prop.flags & ts.SymbolFlags.Optional) && !optionalSomewhere.has(prop.name),
    description:
      ts.displayPartsToString(prop.getDocumentationComment(checker)) ||
      nativeDescription(prop, declaredIn(prop), checkable) ||
      ({
        children: "Content shown by the component.",
        value: "Value in controlled state.",
        defaultValue: "Initial value in uncontrolled state.",
        onChange: "Callback called when the value changes.",
        onClick: "Activation callback.",
        disabled: "Disables interaction.",
        loading: "Shows the loading state.",
        label: "Label that identifies the control.",
        title: "Content title.",
        description: "Supporting text.",
        items: "Items shown by the component.",
        className: "Extra CSS class.",
        style: "The component's inline styles.",
        variant: "Visual variant.",
        size: "Size variant.",
        maxLength: "Maximum number of characters the field accepts.",
        minLength: "Minimum number of characters for the field to be valid.",
        form: "Id of the form this control belongs to, so a button outside the <form> still submits it.",
      }[prop.name] ??
        ""),
  }));
  if (!rows.length) return null;
  const member = { name: symbol.name, props: rows };
  const types = new Map();
  for (const prop of chosen)
    for (const decl of prop.declarations ?? [])
      if (ownFile(decl) && decl.type) collectTypes(decl.type, types, 0);
  memberTypes.set(member, types);
  return member;
}

// Tipo do refy citado nas props (`TabItem[]`, `BadgeTone`): o catálogo mostrava só o nome, e 16 de
// 20 IAs da medição de 22/12 adivinharam o formato. Cada tipo vai definido na ficha, com os campos
// ou os valores aceitos, até dois níveis abaixo da prop.
const memberTypes = new WeakMap();
const ownFile = (decl) => /\/src\/(components|contracts|lib|locales)\//.test(decl.getSourceFile().fileName);
const clean = (text) => text.replace(/\s+/g, " ").trim();
const docOf = (symbol) => clean(ts.displayPartsToString(symbol.getDocumentationComment(checker)));
const typeText = (type, node) =>
  checker.typeToString(type, node, ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.InTypeAlias)
    .replace(/import\("[^"]+"\)\./g, "")
    .replace(/\bReact\./g, "");
// Percorre a anotação de tipo como está escrita (o checker achata `BadgeTone | undefined` e perde o nome).
function collectTypes(typeNode, found, depth) {
  const visit = (node) => {
    if (ts.isTypeReferenceNode(node)) {
      const symbol = aliased(checker.getSymbolAtLocation(node.typeName));
      const decl = symbol?.declarations?.find(ownFile);
      if (decl && !found.has(symbol.name) && (ts.isTypeAliasDeclaration(decl) || ts.isInterfaceDeclaration(decl) || ts.isEnumDeclaration(decl))) {
        found.set(symbol.name, null);
        found.set(symbol.name, defineType(symbol, decl, found, depth));
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(typeNode);
}
function fieldsOf(members, found, depth) {
  return members.filter((m) => m.name).map((m) => {
    const symbol = checker.getSymbolAtLocation(m.name);
    if (m.type && depth < 2) collectTypes(m.type, found, depth + 1);
    const doc = symbol ? docOf(symbol) : "";
    return {
      name: m.name.getText().replace(/^['"]|['"]$/g, ""),
      type: m.type ? clean(m.type.getText()) : "unknown",
      required: !m.questionToken,
      ...(doc ? { description: doc } : {}),
    };
  });
}
function defineType(symbol, decl, found, depth) {
  const description = docOf(symbol);
  const base = { name: symbol.name, ...(description ? { description } : {}) };
  if (ts.isEnumDeclaration(decl)) return { ...base, values: decl.members.map((m) => m.name.getText()) };
  if (ts.isInterfaceDeclaration(decl)) {
    const type = checker.getDeclaredTypeOfSymbol(symbol);
    if (type.getProperties().length > 40)
      return { ...base, definition: `object with ${type.getProperties().length} fields; see the package types` };
    return {
      ...base,
      fields: type.getProperties().map((field) => {
        const fieldDecl = field.declarations?.[0];
        if (fieldDecl?.type && ownFile(fieldDecl) && depth < 2) collectTypes(fieldDecl.type, found, depth + 1);
        const doc = docOf(field);
        return {
          name: field.name,
          type: fieldDecl?.type ? clean(fieldDecl.type.getText()) : typeText(checker.getTypeOfSymbolAtLocation(field, decl), decl),
          required: !(field.flags & ts.SymbolFlags.Optional),
          ...(doc ? { description: doc } : {}),
        };
      }),
    };
  }
  const node = decl.type;
  const parts = ts.isUnionTypeNode(node) ? node.types : [node];
  if (parts.every((part) => ts.isLiteralTypeNode(part)))
    return { ...base, values: parts.map((part) => part.getText()) };
  if (ts.isTypeLiteralNode(node)) return { ...base, fields: fieldsOf(node.members, found, depth) };
  if (parts.every((part) => ts.isTypeLiteralNode(part)))
    return { ...base, variants: parts.map((part) => fieldsOf(part.members, found, depth)) };
  if (depth < 2) collectTypes(node, found, depth + 1);
  return { ...base, definition: clean(node.getText().replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "")) };
}

// Caixa de marcar e interruptor: o estado é `checked`, não `value`.
function checkableComponent(declaration) {
  const text = declaration.getSourceFile().getFullText();
  return /type=["'](checkbox|radio)["']|role=["']switch["']/.test(text);
}
function nativeDescription(prop, owner, checkable) {
  if (!/^(InputHTMLAttributes|SelectHTMLAttributes|TextareaHTMLAttributes)$/.test(owner) && !(checkable && prop.name === "defaultChecked")) return "";
  const target = checkable ? "event.target.checked" : "event.target.value";
  return {
    value: checkable ? "Value sent with the form when checked. The on/off state is `checked`." : "Value in controlled state.",
    defaultValue: checkable ? "Value sent with the form when checked. The initial state is `defaultChecked`." : "Initial value in uncontrolled state.",
    checked: "On/off state in controlled mode.",
    defaultChecked: "Initial on/off state in uncontrolled mode.",
    onChange: `Native change event: read \`${target}\`. \`onValueChange\` receives the value directly.`,
  }[prop.name] ?? "";
}
// A marca `@deprecated` vai junto com a propriedade: sem ela, a doc mostrava como válida uma
// propriedade que o código manda trocar. AI-05: `@deprecated Use value.` vira { replacement: "value" } na ficha e no catálogo de agentes.
function deprecation(prop) {
  const tag = prop.getJsDocTags(checker).find((t) => t.name === "deprecated");
  if (!tag) return {};
  const note = ts.displayPartsToString(tag.text ?? []).trim();
  const replacement = note.match(/\bUse\s+`?([A-Za-z_$][\w$]*)`?/)?.[1];
  return { deprecated: { ...(replacement ? { replacement } : {}), ...(note ? { note } : {}) } };
}
// AI-05: exemplo publicado não ensina prop deprecada. Lê o JSX do exemplo e recusa atributo
// deprecado em qualquer membro da API (pelo nome público ou pelo nome de origem).
function deprecatedUses(code, api) {
  const deprecated = new Map();
  for (const member of api)
    for (const prop of member.props)
      if (prop.deprecated) {
        if (!deprecated.has(member.name)) deprecated.set(member.name, new Map());
        deprecated.get(member.name).set(prop.name, prop.deprecated.replacement);
      }
  if (!deprecated.size) return [];
  const sf = ts.createSourceFile("example.tsx", code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const found = [];
  const visit = (node) => {
    if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) && ts.isIdentifier(node.tagName)) {
      const props = deprecated.get(canonical(node.tagName.text)) ?? deprecated.get(node.tagName.text);
      for (const attribute of node.attributes.properties)
        if (props && ts.isJsxAttribute(attribute) && props.has(attribute.name.getText(sf)))
          found.push(`${node.tagName.text} ${attribute.name.getText(sf)} (use ${props.get(attribute.name.getText(sf)) ?? "a substituta da ficha"})`);
    }
    // Exemplo derivado de args: `const args: Pick<ComponentProps<typeof ContentCard>, …> = { price: … }`.
    if (ts.isVariableDeclaration(node) && node.type && node.initializer && ts.isObjectLiteralExpression(node.initializer)) {
      const owner = node.type.getText(sf).match(/typeof\s+([A-Z]\w*)/)?.[1];
      const props = owner && (deprecated.get(canonical(owner)) ?? deprecated.get(owner));
      for (const item of props ? node.initializer.properties : [])
        if (item.name && props.has(item.name.getText(sf).replace(/^['"]|['"]$/g, "")))
          found.push(`${owner} ${item.name.getText(sf)} (use ${props.get(item.name.getText(sf).replace(/^['"]|['"]$/g, "")) ?? "a substituta da ficha"})`);
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return found;
}
const collections = parseCollectionRegistry(readFileSync("src/catalog/collections.json", "utf8"), catalog.map(entry => entry.id));
const allProps = exports.map(propsFor).filter(Boolean);
const memberNames = new Set(allProps.map((item) => item.name));
function typesFor(api) {
  const merged = new Map();
  for (const member of api)
    for (const [name, definition] of memberTypes.get(member) ?? [])
      if (definition && !memberNames.has(name) && !merged.has(name)) merged.set(name, definition);
  return [...merged.values()].sort((a, b) => a.name.localeCompare(b.name));
}
let total = 0;
mkdirSync(dir, { recursive: true });
const generated = [];
for (const entry of catalog) {
  const file = files.find((file) => file.endsWith(`/${entry.id}.stories.tsx`));
  const sf = program.getSourceFile(file);
  const assignment = sf.statements.find(ts.isExportAssignment);
  assert(assignment, entry.id);
  const meta = assignment.expression;
  const stories = sf.statements.flatMap((statement) =>
    ts.isVariableStatement(statement) &&
    statement.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
      ? [...statement.declarationList.declarations].filter((d) =>
          ts.isObjectLiteralExpression(unwrap(d.initializer)),
        )
      : [],
  );
  const examples = [];
  for (const story of stories) {
    let code;
    try {
      code = await exampleSource(sf, meta, story.initializer);
    } catch (error) {
      throw new Error(`${entry.id}/${story.name.getText()}: ${error.message}`, {
        cause: error,
      });
    }
    examples.push({
      id: story.name.getText(),
      label:
        property(story.initializer, "name")?.text ??
        title(story.name.getText()),
      description: ts
        .displayPartsToString(
          checker
            .getSymbolAtLocation(story.name)
            ?.getDocumentationComment(checker),
        )
        .replace(/\s+/g, " ")
        .trim(),
      code,
    });
  }
  assert(
    examples.some((example) => example.id === entry.story),
    `Story principal não documentada: ${entry.id}/${entry.story}`,
  );
  const componentSymbol = aliased(
    checker.getSymbolAtLocation(property(meta, "component")),
  );
  const publicName = preferred.get(componentSymbol);
  assert(publicName, `Export público ausente: ${entry.id}`);
  const related = exports.filter((symbol) =>
    aliased(symbol)?.declarations?.some((d) =>
      relative(root, d.getSourceFile().fileName).startsWith(
        `src/components/${entry.id}/`,
      ),
    ),
  );
  const api = allProps.filter((item) =>
    related.some((symbol) => symbol.name === item.name),
  );
  for (const example of examples) {
    const uses = deprecatedUses(example.code, api);
    assert(!uses.length, `${entry.id}/${example.id} usa prop deprecada: ${uses.join(", ")}`);
  }
  const imports = new Set();
  for (const source of program
    .getSourceFiles()
    .filter(
      (f) =>
        relative(root, f.fileName).startsWith(`src/components/${entry.id}/`) &&
        !f.fileName.includes(".stories."),
    )) {
    for (const statement of source.statements)
      if (
        ts.isImportDeclaration(statement) &&
        statement.importClause?.namedBindings &&
        ts.isNamedImports(statement.importClause.namedBindings)
      )
        for (const item of statement.importClause.namedBindings.elements) {
          if (item.isTypeOnly || statement.importClause.isTypeOnly) continue;
          const target = aliased(checker.getSymbolAtLocation(item.name));
          if (preferred.has(target) && /^[A-Z]/.test(preferred.get(target)))
            imports.add(preferred.get(target));
        }
  }
  assert(guides[entry.id], `Descrição ausente: ${entry.id}`);
  const doc = {
    id: entry.id,
    description: guides[entry.id],
    usage: usageGuide.families.get(entry.id),
    collections: collectionIdsFor(collections, entry.id),
    publicName: canonical(publicName),
    selected: entry.story,
    import: `import { ${canonical(publicName)} } from '@refy-design/web';`,
    composition: [...imports].map(canonical).sort(),
    api: api
      .filter(
        (item, index, all) =>
          all.findIndex(
            (other) => canonical(other.name) === canonical(item.name),
          ) === index,
      )
      .map((item) => ({ ...item, name: canonical(item.name) })),
    types: typesFor(api),
    examples,
    tokens: familyTokens(entry.id),
    maturity: (({ state, gaps }) => (gaps ? { state, gaps } : { state }))(maturityRegistry.families[entry.id] ?? { state: "nao-avaliado" }),
    ...(aiTests[entry.id] ? { aiTests: aiTestSummary(aiTests[entry.id]) } : {}),
  };
  assert(doc.api.length, `API vazia: ${entry.id}`);
  const path = `${dir}/${entry.id}.json`,
    content = JSON.stringify(doc, null, 2) + "\n";
  if (check)
    assert.equal(
      readFileSync(path, "utf8"),
      content,
      `Documentação desatualizada: ${entry.id}. Execute npm run docs:build.`,
    );
  else if (!existsSync(path) || readFileSync(path, "utf8") !== content) {
    writeFileSync(`${path}.tmp`, content);
    renameSync(`${path}.tmp`, path);
  }
  generated.push(doc);
  total += examples.length;
}
// ThemeProvider e LocaleProvider não são famílias do catálogo, mas toda tela usa um deles; a medição
// de 22/12 achou 6 de 20 IAs procurando a ficha e recebendo "Unknown family".
const providerSummary = {
  ThemeProvider: "Applies a theme and a color mode to every Refy component inside it. Put one around the app; nest another to show a part in a different theme.",
  LocaleProvider: "Sets the language of the texts the components bring (buttons, empty states) and of dates and numbers. Without it, English applies. A site in one language imports it from '@refy-design/web/locales/pt' (or '/locales/es') and wraps the app in `<LocaleProvider>` with no props: one dictionary, and the props below belong to this import. The LocaleProvider from '@refy-design/web' (`switchingLanguagesImport`) is another one, only for a screen that switches language: there `locale` is required, it ships en, pt and es (about 21 kB gzip more), and refy check refuses it with a fixed locale. Never mix the two: the root one with the `messages` of '/locales/pt' still needs `locale`.",
};
// O LocaleProvider de um idioma é o que a tela comum usa, e o refy check recusa o de três idiomas com
// locale fixo. A ficha mostrava só o de três: no teste às cegas do Stack (26/12), uma sessão copiou o
// import da ficha com locale="pt-BR" e as três telas reprovaram.
// No A/B do Haiku (26/12), com a ficha nova, uma sessão juntou o LocaleProvider da raiz com o `messages` de
// /locales/pt e sem `locale`, porque a ficha dava `locale` como opcional sem dizer de qual import: as três telas
// reprovaram no tsc. A ficha agora diz qual import é cada um e que não se misturam.
const providerModules = {
  LocaleProvider: { file: "src/locales/pt.tsx", from: "@refy-design/web/locales/pt" },
};
const providerDocs = Object.keys(providerSummary).map((name) => {
  const module = providerModules[name];
  const moduleExports = module ? checker.getExportsOfModule(checker.getSymbolAtLocation(program.getSourceFile(resolve(module.file)))) : exports;
  const symbol = moduleExports.find((item) => item.name === name);
  assert(symbol, `Export público ausente: ${name}`);
  const target = aliased(symbol);
  const declaration = target.valueDeclaration ?? target.declarations[0];
  const param = checker.getTypeOfSymbolAtLocation(target, declaration).getCallSignatures()[0].parameters[0];
  const propsType = checker.getTypeOfSymbolAtLocation(param, declaration);
  const types = new Map();
  const props = propsType.getProperties()
    .filter((prop) => prop.declarations?.some(ownFile) || ["style", "className"].includes(prop.name))
    .map((prop) => {
      const decl = prop.declarations?.find(ownFile);
      if (decl?.type) collectTypes(decl.type, types, 0);
      const doc = docOf(prop);
      return {
        name: prop.name,
        type: decl?.type ? clean(decl.type.getText()) : typeText(checker.getTypeOfSymbolAtLocation(prop, declaration), declaration),
        required: !(prop.flags & ts.SymbolFlags.Optional),
        ...(doc ? { description: doc } : {}),
      };
    });
  return {
    name,
    description: providerSummary[name],
    import: `import { ${name} } from '${module?.from ?? "@refy-design/web"}';`,
    ...(module ? { switchingLanguagesImport: `import { ${name} } from '@refy-design/web';` } : {}),
    props,
    types: [...types.values()].filter(Boolean).sort((a, b) => a.name.localeCompare(b.name)),
  };
});
{
  const path = "src/pages/PlaygroundPage/providers.json";
  const content = JSON.stringify(providerDocs, null, 2) + "\n";
  if (check) assert.equal(readFileSync(path, "utf8"), content, "Documentação desatualizada: providers. Execute npm run docs:build.");
  else if (!existsSync(path) || readFileSync(path, "utf8") !== content) writeFileSync(path, content);
}
console.log(
  `Documentação: ${generated.length} famílias / ${total} exemplos derivados das fontes reais.`,
);
if (process.argv.includes("--compile")) {
  const temp = mkdtempSync(join(tmpdir(), "refy-doc-examples-"));
  try {
    symlinkSync(resolve("node_modules"), join(temp, "node_modules"), "dir");
    mkdirSync(join(temp, "examples"));
    for (const doc of generated)
      for (const example of doc.examples)
        writeFileSync(join(temp, "examples", `${doc.id}.${example.id}.tsx`), example.code);
    writeFileSync(
      join(temp, "tsconfig.json"),
      JSON.stringify({
        compilerOptions: {
          target: "ES2020",
          module: "ESNext",
          moduleResolution: "Bundler",
          jsx: "react-jsx",
          strict: true,
          noUnusedLocals: true,
          noUnusedParameters: true,
          skipLibCheck: true,
          noEmit: true,
          esModuleInterop: true,
          resolveJsonModule: true,
          paths: {
            "@refy-design/web": [resolve("dist/index.d.ts")],
            "@refy-design/web/locales/*": [resolve("dist/locales/*.d.ts")],
          },
        },
        include: ["examples/*.tsx"],
      }),
    );
    execFileSync(
      process.execPath,
      [
        resolve("node_modules/typescript/bin/tsc"),
        "-p",
        join(temp, "tsconfig.json"),
      ],
      { stdio: "inherit" },
    );
    console.log(
      `OK: ${total} exemplos compilam contra a API pública, sem imports internos ou Storybook.`,
    );
    checkExamples(temp);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}

// A IA copia os exemplos da ficha. Exemplo que o refy check recusa ensina o erro que o check vai cobrar
// da pessoa: em 26/12, 15 exemplos com LocaleProvider de três idiomas e locale fixo, achados só porque
// uma sessão do teste às cegas copiou um deles. A lista de dívida é fechada e só diminui: erro novo
// reprova, e item da lista que deixou de falhar também, até sair dela.
function checkExamples(temp) {
  const debtPath = "src/catalog/example-check-debt.json";
  const debt = JSON.parse(readFileSync(debtPath, "utf8"));
  const result = spawnSync(process.execPath, [resolve("tools/refy-agent/cli.mjs"), "check", "examples"], { cwd: temp, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  const report = JSON.parse(result.stdout);
  const found = {};
  for (const finding of report.findings ?? [])
    if (finding.severity === "error") {
      const id = basename(finding.file).replace(/\.tsx$/, "");
      (found[id] ??= new Set()).add(finding.rule);
    }
  const problems = [];
  for (const [id, rules] of Object.entries(found))
    for (const rule of rules)
      if (!(debt[id] ?? []).includes(rule)) problems.push(`${id}: o refy check recusa (${rule}). Conserte a story; a lista de dívida não cresce.`);
  for (const [id, rules] of Object.entries(debt))
    for (const rule of rules)
      if (!found[id]?.has(rule)) problems.push(`${id}: ${rule} não falha mais. Tire da lista em ${debtPath}.`);
  if (problems.length) {
    console.error(problems.join("\n"));
    throw new Error(`Exemplos das fichas e refy check: ${problems.length} divergência(s).`);
  }
  const open = Object.values(debt).reduce((sum, rules) => sum + rules.length, 0);
  console.log(`OK: refy check nos exemplos; ${Object.keys(debt).length} exemplos com ${open} regras ainda na lista de dívida.`);
}
