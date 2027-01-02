import { loadTypeScript } from "./typescript.mjs";
import { readFileSync, realpathSync, existsSync, lstatSync, readdirSync, statSync } from "node:fs";
import { resolve, relative, extname, sep, isAbsolute, join } from "node:path";
const inputOnly = new Set(["Input", "NumberInput", "PasswordInput", "PhoneInput", "TagsInput", "TimePicker", "Combobox", "Multiselect"]);

const controls = {
  button: "Button ou IconButton",
  input: "Input/Checkbox/RadioGroup/Switch conforme a intenção",
  select: "Select ou Combobox",
  textarea: "Textarea",
  dialog: "Modal ou Drawer",
};
const appearance =
  /^(?:color|background(?:Color|Image)?|font(?:Family|Size|Weight)?|lineHeight|letterSpacing|border(?:Radius|Color|Width|Style|TopLeftRadius|TopRightRadius|BottomLeftRadius|BottomRightRadius|(?:Top|Right|Bottom|Left)(?:Color|Width|Style)?)?|boxShadow|textShadow|outline(?:Color|Width|Style)?)$/;
const cssAppearance =
  /^(?:color|background(?:-color|-image)?|font(?:-family|-size|-weight)?|line-height|letter-spacing|border(?:-(?:radius|color|width|style|top-left-radius|top-right-radius|bottom-left-radius|bottom-right-radius|(?:top|right|bottom|left)(?:-(?:color|width|style))?))?|box-shadow|text-shadow|outline(?:-(?:color|width|style))?)$/;
const safeValue = (value) =>
  /^var\(\s*--[\w-]+\s*\)$/.test(value.trim()) ||
  /^(?:inherit|initial|unset|revert|revert-layer|transparent|currentColor|none|0(?:px)?|normal)$/.test(
    value.trim(),
  );
const sourceExtensions = [".tsx", ".jsx", ".ts", ".js", ".mjs", ".cjs", ".css"];
const skippedDirectories = new Set(["node_modules", "dist", "build", "coverage", "storybook-static"]);
const colorLiteral = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(/i;
// Wildcard exports cover one segment; "@refy-design/web/*" only resolves to documented component families.
function isPublicImport(name, catalog) {
  if (catalog.publicImports.includes(name)) return true;
  const families = new Set(catalog.components.flatMap((c) => [c.id, c.publicName]));
  return catalog.publicImports.some((pattern) => {
    if (!pattern.endsWith("/*")) return false;
    const prefix = pattern.slice(0, -1);
    if (!name.startsWith(prefix)) return false;
    const rest = name.slice(prefix.length);
    if (pattern === catalog.package + "/*") return families.has(rest);
    return rest.length > 0 && !rest.split("/").some((part) => part === ".." || part === "" || part === ".");
  });
}
const absoluteSpecifier = (name) => /^(?:\/|file:|[A-Za-z]:[\\/])/.test(name);
const refyInternals = /(?:^|\/)(?:refy-design|@refy-design\/web)\/(?:dist|src)\//;
// Lexical safety check only; full CSS grammar/semantic validation belongs to the consumer build.
function validateCssSyntax(code, file) {
  const stack = [];
  let quote = null;
  let comment = false;
  for (let i = 0; i < code.length; i++) {
    const c = code[i], next = code[i + 1];
    if (comment) {
      if (c === "*" && next === "/") { comment = false; i++; }
      continue;
    }
    if (quote) {
      if (c === "\\") { i++; continue; }
      if (c === quote) quote = null;
      else if (c === "\n" || c === "\r") throw Error(`Cannot parse ${file}: unterminated CSS string`);
      continue;
    }
    if (c === "/" && next === "*") { comment = true; i++; continue; }
    if (c === '"' || c === "'") { quote = c; continue; }
    if ("{[(".includes(c)) stack.push(c);
    if ("}])".includes(c) && stack.pop() !== ({ "}": "{", "]": "[", ")": "(" })[c])
      throw Error(`Cannot parse ${file}: unbalanced CSS delimiter`);
  }
  if (comment || quote || stack.length) throw Error(`Cannot parse ${file}: incomplete CSS comment, string or delimiter`);
  const clean = code.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, '"value"');
  if (/(?:^|[;{])\s*[\w-]+\s*:\s*(?:;|})/.test(clean))
    throw Error(`Cannot parse ${file}: empty CSS declaration`);
}
const SURFACE = /^(?:border(?:-(?:top|right|bottom|left|color|width|style))*|background(?:-color|-image)?|border-radius|border-(?:top|bottom)-(?:left|right)-radius|box-shadow)$/;
const kebab = (name) => name.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
// AI-02: o que fazer com cada achado de aparência literal. Ordem: fallback literal em token
// conhecido, token do tema definido na tela, caixa com borda/fundo/sombra, valor que já existe
// num token, e por fim literal sem token.
export function literalSuggestion(property, value, catalog) {
  const prop = kebab(property);
  const known = new Set(catalog.themeTokens ?? []);
  const fallbacks = [...String(value).matchAll(/var\(\s*(--[\w-]+)\s*,\s*([^()]+?)\s*\)/g)].filter(([, token]) => known.has(token));
  if (fallbacks.length)
    return `Remova o fallback: ${fallbacks.map(([, token]) => `${token} é token do tema e sempre tem valor; escreva var(${token})`).join("; ")}.`;
  if (known.has(prop)) return `${prop} é token do tema: defina no arquivo de tema (ThemeProvider), não no CSS da tela.`;
  if (SURFACE.test(prop))
    return "Caixa com borda, fundo, raio ou sombra é um Card: use <Card> do @refy-design/web e deixe a aparência com o tema (--card-border-width, --card-radius, --card-background). Mantenha no CSS da tela só o layout (display, gap, grid, padding).";
  const literal = String(value).trim();
  const same = Object.entries(catalog.tokenValues ?? {}).filter(([, v]) => v === literal).map(([token]) => token);
  if (same.length) return `Use ${same.slice(0, 3).map((t) => `var(${t})`).join(" ou ")}, que já vale ${literal} no tema padrão.`;
  return `Não há token com o valor ${literal} no tema padrão. Use um token próximo (refy_component lista os da família) ou, se a marca pede esse valor, ponha no tema ou no hook do componente (--<família>-*), não no CSS da tela.`;
}
// AI-07: hook ou token do tema declarado com outro token (`--card-radius: var(--app-radius)`) é o
// caminho documentado de personalizar por região, breakpoint ou estado.
const tokenReference = (value) => /^var\(\s*--[\w-]+\s*\)$/.test(String(value).trim());
// Família e escala de texto são do tema. Na página, até `var(--text-h2)` é escolha da IA: num teste
// com o mesmo pedido 5 vezes, cada rodada pegou outro token para o mesmo título.
const typographyProperty = /^(?:font-family|font-size|fontFamily|fontSize)$/;
// Fundo de bloco pintado na página com token próprio (creme, dourado) sai em uma rodada e não em outra,
// e o texto dos componentes perde contraste em cima dele (benchmark de 24/12: 3 nós do axe num Stat sobre creme).
const backgroundProperty = /^(?:background|background-color|backgroundColor)$/;
const backgroundMessage = (property) => `${property} on a page paints a block the components were not checked against, and it appears in one round and not in the next. Page background is --bg in the theme; a highlighted block is a Card; the brand band is SiteHeader or Hero.`;
const typographyMessage = (property) =>
  `${property} on a page picks the type for the theme. Leave the text to the component that owns it (Hero, SectionHeader, PageHeader, Card, Stat) or to the plain element, and change family or scale in the theme.`;
// Cor de texto que a página escolhe com token (dourado da marca, --hero-accent) não passa pela conta de
// contraste que o tema faz para --ink-*: no benchmark de 25/12 o nome da marca saiu em #aa7d37 sobre
// #eeefe8 (3,18:1) numa rodada e em --ink-1 nas outras quatro. Com o tema conhecido, a conta é feita aqui.
const textColorProperty = /^color$/;
function hexLuminance(hex) {
  let h = String(hex).trim().replace(/^#/, "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  if (!/^[0-9a-f]{6}$/i.test(h)) return undefined;
  const ch = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}
export function themeResolver(theme, catalog) {
  const light = theme?.modes?.light ?? {}, base = theme?.tokens ?? {}, fallback = catalog.tokenValues ?? {};
  const raw = (name) => light[name] ?? base[name] ?? fallback[name];
  return (name) => {
    let value = raw(name);
    for (let i = 0; i < 4 && value; i++) {
      const ref = /^var\(\s*(--[\w-]+)\s*(?:,[^)]*)?\)$/.exec(String(value).trim());
      if (!ref) break;
      value = raw(ref[1]);
    }
    return value;
  };
}
export function textContrast(token, resolve) {
  const fg = hexLuminance(resolve(token));
  if (fg === undefined) return undefined;
  const ratios = ["--bg", "--surface"].map((bg) => hexLuminance(resolve(bg))).filter((l) => l !== undefined)
    .map((bg) => (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05));
  return ratios.length ? Math.min(...ratios) : undefined;
}
const textContrastMessage = (property, token, ratio) =>
  `${property}: var(${token}) gives ${ratio.toFixed(2)}:1 over the page background; text needs 4.5:1. Leave the text color to the component or to --ink-1/--ink-2, and keep the brand accent for the piece that owns it (Hero accent, SiteHeader tone).`;
const THEME_CORE = ["--bg", "--surface", "--ink-1", "--ink-2", "--ink-3", "--line", "--primary", "--on-primary"];
const propertyName = (prop) => prop.name && (prop.name.text ?? prop.name.getText()).replace(/^['"]|['"]$/g, "");
// Blocos do CSS com o seletor de cada um, para saber a que regra pertence uma declaração.
function cssBlocks(clean) {
  const blocks = [], stack = [];
  let start = 0;
  for (let i = 0; i < clean.length; i++) {
    const c = clean[i];
    if (c === "{") { stack.push({ prelude: clean.slice(start, i).trim(), open: i }); start = i + 1; }
    else if (c === "}") { const block = stack.pop(); if (block) blocks.push({ ...block, close: i }); start = i + 1; }
    else if (c === ";") start = i + 1;
  }
  return blocks;
}
const paintsBackground = (blocks, clean, pos) => {
  const block = blocks.filter((b) => b.open < pos && pos < b.close).sort((a, b) => b.open - a.open)[0];
  return !!block && /(?:^|[;{\s])background(?:-color)?\s*:/.test(clean.slice(block.open, block.close));
};
const selectorAt = (blocks, pos) =>
  blocks.filter((b) => b.open < pos && pos < b.close && !b.prelude.startsWith("@")).sort((a, b) => b.open - a.open)[0]?.prelude ?? "";
// Classe no último composto de algum seletor da lista: é ela que recebe a declaração.
const subjectClasses = (selector) =>
  selector.split(",").flatMap((part) => {
    const compound = part.trim().split(/\s*[>+~]\s*|\s+/).pop() ?? "";
    return [...compound.matchAll(/\.([\w-]+)/g)].map((m) => m[1]);
  });
const PROPERTY_WORDS = [
  [/radius/, ["radius"]],
  [/^border|^outline/, ["border", "line", "outline"]],
  [/^background/, ["background", "surface", "bg"]],
  [/shadow/, ["shadow", "elevation"]],
  [/^font|line-height|letter-spacing/, ["font", "size", "weight", "leading", "tracking"]],
  [/^color$/, ["ink", "color", "text", "foreground"]],
];
export function hookSuggestion(property, component) {
  const words = PROPERTY_WORDS.find(([pattern]) => pattern.test(property))?.[1] ?? [];
  const hooks = (component.hooks ?? []).filter((hook) => words.some((word) => hook.includes(word))).slice(0, 4);
  return hooks.length
    ? `${property} de ${component.publicName} vem do tema: declare ${hooks.join(" ou ")} no escopo do ${component.publicName} (no tema ou no CSS como hook: var(--token)), em vez de mudar a propriedade pela classe.`
    : `${property} de ${component.publicName} não tem hook próprio: use o tema ou peça o hook ao Refy, em vez de mudar a propriedade pela classe.`;
}
// AI-09: tokens que o tema do projeto declara, em tokens ou em qualquer modo. Aceita um RefyTheme
// ou um objeto cujos valores são temas.
export function projectThemeTokens(theme) {
  const names = new Set();
  const collect = (item) => {
    if (!item || typeof item !== "object") return;
    for (const name of Object.keys(item.tokens ?? {})) names.add(name);
    for (const group of Object.values(item.modes ?? {})) for (const name of Object.keys(group ?? {})) names.add(name);
  };
  if (theme && typeof theme === "object" && ("tokens" in theme || "modes" in theme)) collect(theme);
  else for (const value of Object.values(theme ?? {})) collect(value);
  return names;
}
// Sem --theme, vale o primeiro que existir: theme.json na raiz ou o src/tema.json que as instruções mandam
// o `refy-agent theme` escrever. Na rodada de 25/12 nenhuma IA passou --theme, e o check rodava sem o tema.
const DEFAULT_THEMES = ["theme.json", "src/tema.json", "src/theme.json"];
export function readProjectTheme(root, input) {
  const path = input ? resolve(root, input) : resolve(root, DEFAULT_THEMES.find((f) => existsSync(resolve(root, f))) ?? "theme.json");
  if (!input && !existsSync(path)) return null;
  let text;
  try { text = readFileSync(path, "utf8"); }
  catch (error) { throw Error(`Cannot read theme ${input ?? "theme.json"}: ${error.message}`); }
  try { return { file: relative(root, path).split(sep).join("/"), theme: JSON.parse(text) }; }
  catch (error) { throw Error(`Cannot read theme ${input ?? "theme.json"}: ${error.message}`); }
}
export function localFile(root, input) {
  const absolute = realpathSync(resolve(root, input)),
    rel = relative(root, absolute);
  if (rel === ".." || rel.startsWith(".." + sep) || isAbsolute(rel))
    throw Error(`Path outside project: ${input}`);
  if (!sourceExtensions.includes(extname(absolute)))
    throw Error(`Unsupported source file: ${input}`);
  return { absolute, file: rel.split(sep).join("/") };
}
function expandDirectory(root, absolute, out) {
  for (const entry of readdirSync(absolute, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (entry.name.startsWith(".") || skippedDirectories.has(entry.name)) continue;
    const path = join(absolute, entry.name);
    if (entry.isDirectory()) expandDirectory(root, path, out);
    else if (entry.isFile() && sourceExtensions.includes(extname(entry.name)) && !entry.name.endsWith(".d.ts"))
      out.push(relative(root, path).split(sep).join("/"));
  }
}
export async function inspectFiles(root, files, catalog, options = {}) {
  root = realpathSync(root);
  // AI-09: --theme <arquivo>, um tema já lido (MCP) ou o primeiro de DEFAULT_THEMES.
  const project = options.theme !== undefined && typeof options.theme === "object"
    ? { file: null, theme: options.theme }
    : readProjectTheme(root, options.theme);
  const projectTokens = projectThemeTokens(project?.theme);
  const ts = await loadTypeScript([root]);
  if (!ts)
    throw Error(
      "inspect/check require TypeScript in the consumer: npm install --save-dev typescript",
    );
  try {
    return await inspectWith(ts, root, files, catalog, options, projectTokens, project);
  } finally {
    ts.close();
  }
}
async function inspectWith(ts, root, files, catalog, options, projectTokens, project) {
  const resolveToken = themeResolver(project?.theme, catalog);
  const contrastOf = (value) => {
    const ref = /^var\(\s*(--[\w-]+)\s*(?:,[^)]*)?\)$/.exec(String(value).trim());
    if (!ref) return undefined;
    const ratio = textContrast(ref[1], resolveToken);
    return ratio !== undefined && ratio < 4.5 ? { token: ref[1], ratio } : undefined;
  };
  const staticText = (node) =>
    node && (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node))
      ? node.text
      : undefined;
  const configPath = resolve(root, "refy-agent.config.json");
  if (existsSync(configPath) && !lstatSync(configPath).isFile())
    throw Error(
      "Configuration must be a regular project file, not a symlink or directory.",
    );
  const config = existsSync(configPath)
    ? JSON.parse(readFileSync(configPath, "utf8"))
    : { version: 1, exceptions: [] };
  const lists = ["include", "exclude", "themeFiles"];
  const boards = config.boards;
  if (
    config.version !== 1 ||
    !Array.isArray(config.exceptions) ||
    Object.keys(config).some((k) => !["version", "exceptions", "boards", ...lists].includes(k)) ||
    (boards !== undefined && (!boards || !Array.isArray(boards.dirs) || typeof boards.registry !== "string" || Object.keys(boards).some((k) => !["dirs", "registry"].includes(k)))) ||
    lists.some((k) => k in config && !Array.isArray(config[k]))
  )
    throw Error("Invalid refy-agent.config.json");
  const include = config.include ?? [], exclude = config.exclude ?? [], themeFiles = config.themeFiles ?? [];
  if (include.some((p) => typeof p !== "string" || p.includes("*")) || themeFiles.some((p) => typeof p !== "string" || p.includes("*")))
    throw Error("include and themeFiles entries must be exact project paths, without wildcards.");
  for (const item of exclude)
    if (!item || Object.keys(item).some((k) => !["path", "reason"].includes(k)) || typeof item.path !== "string" || item.path.includes("*") || typeof item.reason !== "string" || item.reason.trim().length < 12)
      throw Error("Each exclude requires exact path and concrete reason (12+ characters).");
  if (!files.length) files = include;
  if (!files.length && !boards)
    throw Error(
      "Provide explicit .tsx/.jsx/.ts/.js/.mjs/.cjs/.css files or directories inside this project, or list them in refy-agent.config.json include.",
    );
  const rules = ["input-children", "raw-control", "appearance-literal", "typography-local", "page-title-local", "card-title-local", "heading-local", "background-local", "text-contrast", "theme-incomplete", "router-missing", "image-loading", "locale-provider-single", "color-literal", "internal-import", "absolute-import", "board-source", "page-width-unset"];
  for (const item of config.exceptions) {
    if (
      !item ||
      Object.keys(item).some((k) => !["file", "rule", "reason", "count"].includes(k)) ||
      ("count" in item && (!Number.isInteger(item.count) || item.count < 1)) ||
      typeof item.file !== "string" ||
      item.file.includes("*") ||
      !rules.includes(item.rule) ||
      typeof item.reason !== "string" ||
      item.reason.trim().length < 12
    )
      throw Error(
        "Each exception requires exact file, known rule and concrete reason (12+ characters).",
      );
    if (localFile(root, item.file).file !== item.file)
      throw Error("Exception file must use canonical project-relative path.");
  }
  const canonical = (p) => {
    const absolute = resolve(root, p);
    if (!existsSync(absolute)) throw Error(`Configured path does not exist: ${p}`);
    const rel = relative(root, realpathSync(absolute));
    if (rel === ".." || rel.startsWith(".." + sep) || isAbsolute(rel)) throw Error(`Path outside project: ${p}`);
    return rel.split(sep).join("/");
  };
  const boardFindings = [];
  const excluded = exclude.map((item) => ({ path: canonical(item.path), reason: item.reason }));
  const isExcluded = (file) => excluded.some(({ path }) => file === path || file.startsWith(path + "/"));
  const themes = new Set(themeFiles.map(canonical));
  const expanded = [];
  for (const input of files) {
    const absolute = resolve(root, input);
    if (existsSync(absolute) && statSync(absolute).isDirectory()) {
      const rel = canonical(input);
      expandDirectory(root, realpathSync(absolute), expanded);
      if (rel === "") continue;
    } else expanded.push(input);
  }
  files = expanded;
  // Boards (pranchas) in delivery folders must be captures of registered source code.
  const boardFiles = [];
  if (boards) {
    const registryPath = canonical(boards.registry);
    const registry = JSON.parse(readFileSync(resolve(root, registryPath), "utf8"));
    const entries = Array.isArray(registry) ? registry : registry.pranchas ?? [];
    const sourceOf = new Map();
    for (const entry of entries)
      for (const capture of [].concat(entry.capturas ?? entry.captures ?? entry.capture ?? []))
        sourceOf.set(capture, [].concat(entry.origem ?? entry.source ?? []));
    for (const dir of boards.dirs) {
      const rel = canonical(dir), found = [];
      const walk = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) { const p = join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.(?:png|jpe?g|webp|gif)$/i.test(e.name)) found.push(relative(root, p).split(sep).join("/")); } };
      walk(resolve(root, rel));
      for (const image of found.sort()) {
        boardFiles.push(image);
        const sources = sourceOf.get(image) ?? [];
        const missing = sources.filter((s) => !existsSync(resolve(root, s)));
        if (!sources.length || missing.length)
          boardFindings.push({ image, message: !sources.length
            ? `Board ${image} has no source code registered in ${registryPath}; a board must be a capture of code that composes Refy components.`
            : `Board ${image} registers missing source ${missing.join(", ")}.` });
      }
    }
  }
  const themeTokens = new Set(catalog.themeTokens);
  const used = new Map();
  const findings = [],
    components = new Set(),
    scanned = [];
  const add = (file, source, pos, rule, message, severity = "error", extra = {}) => {
    const before = source.slice(0, pos),
      line = before.split("\n").length,
      column = pos - (before.lastIndexOf("\n") + 1) + 1;
    const exception = config.exceptions.find((e) => {
      if (e.file !== file || e.rule !== rule) return false;
      if (!e.count) return true;
      const key = config.exceptions.indexOf(e);
      if ((used.get(key) ?? 0) >= e.count) return false;
      used.set(key, (used.get(key) ?? 0) + 1);
      return true;
    });
    findings.push({
      file,
      line,
      column,
      rule,
      severity,
      message,
      ...extra,
      ...(exception ? { exception: exception.reason } : {}),
    });
  };
  // Nome exportado → { prop deprecada: substituta }. PropertyCard é o nome de origem de ContentCard.
  const deprecatedProps = new Map(Object.entries(catalog.deprecatedProps ?? {}));
  const sourceNames = { PropertyCard: "ContentCard", PropertyActionGroup: "DecisionActions", PropertyMedia: "MediaGallery", SwipeDeck: "DecisionDeck", VisitSchedulePicker: "SchedulePicker", EventTimeline: "ActivityTimeline" };
  for (const [from, to] of Object.entries(sourceNames)) if (deprecatedProps.has(to) && !deprecatedProps.has(from)) deprecatedProps.set(from, deprecatedProps.get(to));
  // AI-09: um aviso por token, com a contagem de usos; o primeiro uso dá arquivo e linha.
  const unknown = new Map();
  const warnUnknown = (file, source, pos, value) => {
    const token = value.trim().match(/^var\(\s*(--[\w-]+)\s*\)$/)?.[1];
    if (!token || themeTokens.has(token) || projectTokens.has(token)) return;
    const entry = unknown.get(token);
    if (entry) entry.count++;
    else unknown.set(token, { file, source, pos, count: 1 });
  };
  // AI-08: classe passada a componente do Refy, por arquivo TSX; o CSS é avaliado depois de ler tudo.
  const byName = new Map(catalog.components.map((c) => [c.publicName, c]));
  const componentClasses = new Map();
  const backgroundRules = [];
  const cssRules = [];
  const handSkipLinks = [];
  let siteHeaderUsed = false;
  let localeProviderUsed = false;
  let firstTextComponent = null;
  // Rota sem roteador em volta compila e passa no tsc, mas a página abre em branco (benchmark de 25/12:
  // um painel montou Routes e useNavigate sem BrowserRouter, e as três rotas caíram).
  let routerUse = null, routerProvider = false;
  for (const input of files) {
    const { absolute, file } = localFile(root, input);
    if (scanned.includes(file) || isExcluded(file)) continue;
    scanned.push(file);
    const code = readFileSync(absolute, "utf8");
    if (/\b(?:BrowserRouter|HashRouter|MemoryRouter|StaticRouter|RouterProvider|createBrowserRouter|createHashRouter|createMemoryRouter)\b/.test(code)) routerProvider = true;
    if (!routerUse && /from\s+["']react-router(?:-dom)?["']/.test(code)) {
      const m = /\b(?:Routes|useRoutes|useNavigate|useLocation|useParams|Outlet)\b/.exec(code.replace(/import[\s\S]*?from\s+["'][^"']+["'];?/g, (x) => x.replace(/[^\n]/g, " ")));
      if (m) routerUse = { file, code, pos: m.index };
    }
    if (extname(file) === ".css") {
      validateCssSyntax(code, file);
      const clean = code.replace(/\/\*[\s\S]*?\*\//g, (m) =>
        m.replace(/[^\n]/g, " "),
      );
      const blocks = cssBlocks(clean);
      for (const match of clean.matchAll(
        /([\w-]+)\s*:\s*([^;{}]+)(?:;|(?=\}))/g,
      )) {
        if (themes.has(file)) continue;
        if (typographyProperty.test(match[1]) && tokenReference(match[2])) {
          add(file, code, match.index, "typography-local", typographyMessage(match[1]));
          continue;
        }
        // Com fundo na mesma regra (texto sobre --primary), o par é outro; o fundo já cai no background-local.
        if (textColorProperty.test(match[1]) && !paintsBackground(blocks, clean, match.index)) {
          const low = contrastOf(match[2]);
          if (low) { add(file, code, match.index, "text-contrast", textContrastMessage(match[1], low.token, low.ratio)); continue; }
        }
        // Classe passada a componente do Refy cai no class-override, que aponta o hook; o resto é fundo de bloco.
        if (backgroundProperty.test(match[1]) && tokenReference(match[2]))
          backgroundRules.push({ file, code, pos: match.index, property: match[1], selector: selectorAt(blocks, match.index) });
        if (colorLiteral.test(match[2])) {
          add(file, code, match.index, "color-literal", `${match[1]} uses a literal color; colors belong to the theme (ThemeProvider/theme file) as tokens.`);
          continue;
        }
        const hook = themeTokens.has(match[1]);
        if (cssAppearance.test(match[1]) || (hook && tokenReference(match[2])))
          warnUnknown(file, code, match.index, match[2]);
        if (cssAppearance.test(match[1]))
          cssRules.push({ file, code, pos: match.index, property: match[1], selector: selectorAt(blocks, match.index) });
        if (
          (cssAppearance.test(match[1]) && !safeValue(match[2])) ||
          (hook && !tokenReference(match[2]))
        )
          add(
            file,
            code,
            match.index,
            "appearance-literal",
            hook
              ? `${match[1]} is a Refy theme token; declare it with var(--token) and keep the value in the theme.`
              : `${match[1]} should use a public theme token; keep structural layout local.`,
            "error",
            { suggestion: literalSuggestion(match[1], match[2], catalog) },
          );
      }
      continue;
    }
    const sf = ts.createSourceFile(
      file,
      code,
      ts.ScriptTarget.Latest,
      true,
      [".tsx", ".jsx", ".js", ".mjs", ".cjs"].includes(extname(file))
        ? ts.ScriptKind.TSX
        : ts.ScriptKind.TS,
    );
    if (sf.parseDiagnostics.length)
      throw Error(
        `Cannot parse ${file}: ${ts.flattenDiagnosticMessageText(sf.parseDiagnostics[0].messageText, " ")}`,
      );
    const localRefy = new Map(); // nome local → nome exportado pelo Refy
    const fullLocale = new Set(); // nomes locais do LocaleProvider da entrada principal (três idiomas)
    const checkSpecifier = (name, node) => {
      if (absoluteSpecifier(name))
        add(file, code, node.getStart(sf), refyInternals.test(name) ? "internal-import" : "absolute-import",
          refyInternals.test(name)
            ? `Import Refy from the public entry "@refy-design/web" instead of the checkout path ${name}.`
            : `Absolute path ${name} only works on one machine; use a package or a relative path.`);
      else if (refyInternals.test(name) || (name.startsWith("@refy-design/web/") && !isPublicImport(name, catalog)))
        add(file, code, node.getStart(sf), "internal-import", `Use documented public exports instead of ${name}.`);
    };
    const visit = (node) => {
      if ((ts.isExportDeclaration(node) || ts.isImportDeclaration(node)) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier) && ts.isExportDeclaration(node))
        checkSpecifier(node.moduleSpecifier.text, node);
      if (ts.isCallExpression(node) && node.arguments.length && ts.isStringLiteral(node.arguments[0]) &&
        (node.expression.kind === ts.SyntaxKind.ImportKeyword || (ts.isIdentifier(node.expression) && node.expression.text === "require")))
        checkSpecifier(node.arguments[0].text, node);
      if (
        ts.isImportDeclaration(node) &&
        ts.isStringLiteral(node.moduleSpecifier)
      ) {
        const name = node.moduleSpecifier.text;
        checkSpecifier(name, node);
        if ((name === "@refy-design/web" || name.startsWith("@refy-design/web/")) && node.importClause?.namedBindings && ts.isNamedImports(node.importClause.namedBindings))
          for (const item of node.importClause.namedBindings.elements)
            localRefy.set(item.name.text, (item.propertyName ?? item.name).text);
        if (
          name === "@refy-design/web" &&
          node.importClause?.namedBindings &&
          ts.isNamedImports(node.importClause.namedBindings)
        )
          for (const item of node.importClause.namedBindings.elements) {
            components.add((item.propertyName ?? item.name).text);
            if ((item.propertyName ?? item.name).text === "LocaleProvider") fullLocale.add(item.name.text);
          }
      }
      if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
        const tag = node.tagName.getText(sf),
          props = node.attributes.properties;
        const refyComponent = byName.get(localRefy.get(tag));
        if (refyComponent) {
          const classAttr = props.find((p) => ts.isJsxAttribute(p) && p.name.getText(sf) === "className")?.initializer;
          const expression = classAttr && ts.isJsxExpression(classAttr) ? classAttr.expression : classAttr;
          const names = staticText(expression)?.split(/\s+/) ??
            (expression && ts.isPropertyAccessExpression(expression) ? [expression.name.text] : []);
          for (const name of names.filter(Boolean)) if (!componentClasses.has(name)) componentClasses.set(name, refyComponent);
        }
        const deprecated = deprecatedProps.get(localRefy.get(tag));
        if (deprecated)
          for (const p of props) {
            if (!ts.isJsxAttribute(p)) continue;
            const prop = p.name.getText(sf);
            if (!Object.hasOwn(deprecated, prop)) continue;
            const replacement = deprecated[prop];
            add(file, code, p.getStart(sf), "deprecated-prop",
              `${localRefy.get(tag)} ${prop} is deprecated${replacement ? `; use ${replacement}` : ""}.`, "warning",
              { suggestion: replacement ? `Troque ${prop} por ${replacement}: a prop antiga continua funcionando, mas sai numa versão futura.` : `Veja a ficha de ${localRefy.get(tag)} para a substituta.` });
          }
        // Campos que desenham um <input>, elemento vazio: texto dentro derruba a página no React (#137).
        // Switch e Checkbox aceitam children como rótulo; estes não têm onde pôr.
        if (inputOnly.has(localRefy.get(tag))) {
          const inner = ts.isJsxOpeningElement(node) && node.parent.children.some((c) => !ts.isJsxText(c) || c.text.trim());
          const attr = props.some((p) => ts.isJsxAttribute(p) && p.name.getText(sf) === "children");
          if (inner || attr)
            add(file, code, node.getStart(sf), "input-children",
              `${localRefy.get(tag)} renders an <input>, which takes no children; React throws error #137 at runtime. Use label.`,
              "error", { suggestion: `Passe o texto em label: <${tag} label="…" />.` });
        }
        if (controls[tag])
          add(
            file,
            code,
            node.getStart(sf),
            "raw-control",
            `Use ${controls[tag]}; justify intrinsic/external widgets explicitly.`,
          );
        // Sob um SiteHeader, Hero e Section sem width ocupam a janela toda e o texto não começa na linha
        // do cabeçalho, que fica na largura de conteúdo. Só a seção de topo conta: dentro de outra peça
        // do Refy (Card, Section) a largura é a do pai.
        if (["Hero", "Section"].includes(localRefy.get(tag)) && !props.some((p) => ts.isJsxAttribute(p) && p.name.getText(sf) === "width")
          && [...localRefy].some(([local, name]) => name === "SiteHeader" && new RegExp(`<${local}[\\s/>]`).test(code))) {
          let up = node.parent?.parent, nested = false;
          while (up && !nested) {
            if (ts.isJsxElement(up) && localRefy.has(up.openingElement.tagName.getText(sf))) nested = true;
            up = up.parent;
          }
          if (!nested)
            add(file, code, node.getStart(sf), "page-width-unset",
              `${localRefy.get(tag)} under a SiteHeader without width spans the whole window, so its text does not line up with the header. Write width="content", the header's width; "wide" only for a gallery without a title.`,
              "warning", { suggestion: `<${tag} width="content" …>` });
        }
        // width="wide" é mais largo que o cabeçalho (90rem contra 72rem): o título da seção sai da linha
        // do cabeçalho e da do Hero. Na tela da loja Barro, a 1440px, eram 144px de diferença.
        const widthAttr = props.find((p) => ts.isJsxAttribute(p) && p.name.getText(sf) === "width");
        const widthInit = widthAttr?.initializer && ts.isJsxExpression(widthAttr.initializer) ? widthAttr.initializer.expression : widthAttr?.initializer;
        // O título pode vir dentro de Stack ou div; uma Section aninhada tem a largura dela e não conta.
        const titled = (parent) => ts.forEachChild(parent, (child) => {
          if (ts.isJsxElement(child) || ts.isJsxSelfClosingElement(child)) {
            const name = localRefy.get((ts.isJsxElement(child) ? child.openingElement : child).tagName.getText(sf));
            if (name === "SectionHeader") return true;
            if (name === "Section") return undefined;
          }
          return titled(child) || undefined;
        });
        if (localRefy.get(tag) === "Section" && widthInit && ts.isStringLiteralLike(widthInit) && widthInit.text === "wide"
          && [...localRefy].some(([local, name]) => name === "SiteHeader" && new RegExp(`<${local}[\\s/>]`).test(code))
          && ts.isJsxElement(node.parent) && node.parent.children.some((child) => (ts.isJsxElement(child) && localRefy.get(child.openingElement.tagName.getText(sf)) === "Section" ? false : titled(child)) || (ts.isJsxSelfClosingElement(child) || ts.isJsxElement(child)) && localRefy.get((ts.isJsxElement(child) ? child.openingElement : child).tagName.getText(sf)) === "SectionHeader"))
          add(file, code, node.getStart(sf), "page-width-wide-title",
            `Section width="wide" is wider than the SiteHeader, so its SectionHeader starts off the header's line. Use width="content"; keep "wide" for a section with only a gallery or media, without a title.`,
            "warning", { suggestion: `<${tag} width="content" …>` });
        // Hero centralizado (o padrão) sobre seções com título à esquerda monta o topo em dois eixos: foi o
        // que fez a loja Barro ser reprovada em 01/01/2027. Na 1.x a escolha é do tema (--hero-align); com
        // o token declarado, qualquer valor, a decisão já foi tomada e o aviso cala.
        if (localRefy.get(tag) === "Hero" && !projectTokens.has("--hero-align")
          && (ts.isJsxSelfClosingElement(node) || (ts.isJsxElement(node.parent) && node.parent.children.every((child) => ts.isJsxText(child) && !child.text.trim())))
          && [...localRefy].some(([local, name]) => name === "SiteHeader" && new RegExp(`<${local}[\\s/>]`).test(code))
          && [...localRefy].some(([local, name]) => name === "SectionHeader" && new RegExp(`<${local}[\\s/>]`).test(code)))
          add(file, code, node.getStart(sf), "page-hero-axis",
            `Hero is centered by default, and the SectionHeader below starts at the left: the top of the page reads on two axes. Declare "--hero-align": "start" in the theme so title, lead and actions start on the header's line, or give the Hero media (children) to hold the center.`,
            "warning", { suggestion: `"--hero-align": "start"` });
        if (tag === "h1")
          add(file, code, node.getStart(sf), "page-title-local",
            "The page title belongs to Hero title on the home page and PageHeader title on every other page, including the confirmation step. A loose h1 gets a different size each round; SectionHeader is a block title (h2), never the page title.");
        if (fullLocale.has(tag) && props.some((p) => ts.isJsxAttribute(p) && p.name.getText(sf) === "locale" && p.initializer && ts.isStringLiteral(p.initializer)))
          add(file, code, node.getStart(sf), "locale-provider-single",
            'A LocaleProvider with a fixed locale ships the en, pt and es dictionaries (about 21 kB gzip) for a site that speaks one. Import LocaleProvider from "@refy-design/web/locales/pt" (or "/locales/es") instead; the root LocaleProvider is for switching languages on screen.');
        if (tag === "img" && !props.some((p) => ts.isJsxAttribute(p) && p.name.getText(sf) === "loading"))
          add(file, code, node.getStart(sf), "image-loading",
            'An img without loading downloads on page open, even far below the fold. Write loading="lazy" on every image below the first screen, and loading="eager" with fetchPriority="high" only on the first big image.');
        if (/^h[2-6]$/.test(tag)) {
          // Título solto dentro de Card herda o tamanho do texto do cartão e sai diferente a cada rodada.
          let up = node.parent?.parent;
          while (up && !(ts.isJsxElement(up) && localRefy.has(up.openingElement.tagName.getText(sf)))) up = up.parent;
          const owner = up && localRefy.get(up.openingElement.tagName.getText(sf));
          // Prose existe para dar a tipografia do tema a h2-h6 de texto corrido: título ali dentro não é solto.
          if (owner === "Prose") {
            // nada a apontar
          } else if (owner === "Card" || owner === "CardBody")
            add(file, code, node.getStart(sf), "card-title-local",
              `A ${tag} inside Card takes its size from the card text and changes each round. Put the title in CardHeader title, or use the card made for the content (PlanCard for a price, EntityCard for a person or place).`);
          else
            add(file, code, node.getStart(sf), "heading-local",
              `A loose ${tag} gets the browser default size (21 px for h2, 16.38 px for h3 on a 14 px body), so the same title changes size each round. Use SectionHeader for a block or step title, or the title prop of the component that holds it (Modal, Drawer, EmptyState, Callout).`);
        }
        if (tag === "div" || tag === "span") {
          const role = props.find(
            (p) => ts.isJsxAttribute(p) && p.name.getText(sf) === "role",
          );
          const roleValue = role?.initializer;
          const roleText = staticText(
            roleValue && ts.isJsxExpression(roleValue)
              ? roleValue.expression
              : roleValue,
          );
          if (
            ["button", "checkbox", "combobox", "switch", "radio"].includes(roleText)
          )
            add(
              file,
              code,
              node.getStart(sf),
              "raw-control",
              `Interactive role ${roleText} should use a public control or an explicit widget exception.`,
            );
        }
        const style = props.find(
          (p) => ts.isJsxAttribute(p) && p.name.getText(sf) === "style",
        );
        if (
          style?.initializer &&
          ts.isJsxExpression(style.initializer) &&
          style.initializer.expression &&
          ts.isObjectLiteralExpression(style.initializer.expression)
        )
          for (const prop of style.initializer.expression.properties) {
            if (!ts.isPropertyAssignment(prop)) continue;
            const key = prop.name.getText(sf).replace(/^['"]|['"]$/g, "");
            if (themeTokens.has(key)) {
              add(
                file,
                code,
                prop.getStart(sf),
                "appearance-literal",
                `${key} belongs in the public ThemeProvider configuration, not a page style.`,
                "error",
                { suggestion: literalSuggestion(key, "", catalog) },
              );
              continue;
            }
            if (!appearance.test(key)) continue;
            const value = prop.initializer;
            const text = staticText(value);
            if (typographyProperty.test(key) && text !== undefined && tokenReference(text)) {
              add(file, code, prop.getStart(sf), "typography-local", typographyMessage(key));
              continue;
            }
            if (textColorProperty.test(key) && text !== undefined &&
                !style.initializer.expression.properties.some((q) => ts.isPropertyAssignment(q) && backgroundProperty.test(q.name.getText(sf).replace(/^['"]|['"]$/g, "")))) {
              const low = contrastOf(text);
              if (low) { add(file, code, prop.getStart(sf), "text-contrast", textContrastMessage(key, low.token, low.ratio)); continue; }
            }
            if (backgroundProperty.test(key) && text !== undefined && tokenReference(text)) {
              add(file, code, prop.getStart(sf), "background-local", backgroundMessage(key));
              continue;
            }
            if (text !== undefined)
              warnUnknown(file, code, prop.getStart(sf), text);
            if (
              (text !== undefined || ts.isNumericLiteral(value)) &&
              !safeValue(text ?? value.text)
            )
              add(
                file,
                code,
                prop.getStart(sf),
                "appearance-literal",
                `${key} should use a public theme token.`,
                "error",
                { suggestion: literalSuggestion(key, text ?? String(value.text), catalog) },
              );
          }
      }
      // Tema escrito à mão com meia dúzia de cores: o resto cai no tema padrão, e a página sai com a
      // tinta cinza do Refy no meio das cores da marca (benchmark de 25/12, 1 de 5 painéis).
      if (ts.isPropertyAssignment(node) && propertyName(node) === "light" && ts.isObjectLiteralExpression(node.initializer) &&
        ts.isObjectLiteralExpression(node.parent) && ts.isPropertyAssignment(node.parent.parent) && propertyName(node.parent.parent) === "modes") {
        const declared = new Set(node.initializer.properties.filter(ts.isPropertyAssignment).map(propertyName));
        const missing = THEME_CORE.filter((t) => !declared.has(t));
        if (missing.length)
          add(file, code, node.getStart(sf), "theme-incomplete",
            `The light mode declares ${declared.size} tokens and leaves ${missing.join(", ")} to the default theme, so text and surfaces come out in Refy gray next to the brand colors. Generate the whole theme with npm exec --offline -- refy-agent theme <name> <color> > src/tema.json and change only the colors the request names.`);
      }
      ts.forEachChild(node, visit);
    };
    visit(sf);
    // Página inteira montada peça por peça: a IA barata busca família por família e nunca passa pelo
    // tradutor, que diz o template de partida e a peça de cada região. O aviso não reprova.
    const used = new Set(localRefy.values());
    if (used.has("SiteHeader")) siteHeaderUsed = true;
    if (used.has("LocaleProvider")) localeProviderUsed = true;
    const withText = ["Table", "Pagination", "AppShell", "Modal", "AlertDialog", "DateInput", "Calendar", "BulkActionBar", "SiteHeader", "ToastRegion"].find((name) => used.has(name));
    if (withText && !firstTextComponent) firstTextComponent = { file, code, name: withText };
    for (const match of code.matchAll(/<a\b[^>]*href=(?:"#|'#|\{`#)[^>]*>\s*(?:Pular|Ir para o conte|Skip|Saltar)/gi))
      handSkipLinks.push({ file, code, pos: match.index });
    const frame = ["SiteHeader", "SiteFooter", "Hero", "AppShell", "Sidebar", "Topbar"].filter((name) => used.has(name));
    if (frame.length || used.size >= 8)
      add(file, code, 0, "page-without-translate",
        `This file builds a whole page (${frame.length ? frame.join(", ") : `${used.size} Refy families`}). Compare it with the assembly from npx -p @refy-design/web refy translate "<what the page has, in plain words>" (MCP: refy_translate): template to start from, piece per region and what to ask the person.`,
        "warning");
  }
  // Rodada que decide 2 do benchmark (25/12): o link de pular escrito à mão ficava por cima da
  // marca no SiteHeader e o Lighthouse reprovava a área de toque. O SiteHeader já traz o dele.
  // Rodada de conserto 9 do benchmark (25/12): um painel em português montou Table e AppShell sem
  // LocaleProvider, e "Rows per page", "Close" e "Skip to content" saíram em inglês na página.
  const pageLang = (() => {
    try { return /<html[^>]*\blang=["']([a-z]{2})/i.exec(readFileSync(join(root, "index.html"), "utf8"))?.[1]?.toLowerCase(); }
    catch { return undefined; }
  })();
  if (firstTextComponent && !localeProviderUsed && pageLang && pageLang !== "en")
    add(firstTextComponent.file, firstTextComponent.code, 0, "locale-missing",
      `index.html declares lang="${pageLang}" but no checked file mounts LocaleProvider, so ${firstTextComponent.name} and the other Refy components write their own text (labels, buttons, screen reader names) in English. Wrap the app in LocaleProvider from @refy-design/web/locales/${pageLang === "es" ? "es" : "pt"}.`,
      "error");
  if (siteHeaderUsed)
    for (const { file, code, pos } of handSkipLinks)
      add(file, code, pos, "skip-link-duplicate",
        "SiteHeader already renders a \"Skip to content\" link that jumps to <main>. Remove this one; a hand-made skip link tends to sit over the logo and fails the touch target check.",
        "error");
  for (const rule of cssRules) {
    const component = subjectClasses(rule.selector).map((name) => componentClasses.get(name)).find(Boolean);
    if (component)
      add(rule.file, rule.code, rule.pos, "class-override",
        `${rule.selector} changes ${rule.property} of a Refy ${component.publicName}; appearance of Refy components comes from the theme or a component hook.`,
        "warning", { suggestion: hookSuggestion(rule.property, component) });
  }
  if (routerUse && !routerProvider)
    add(routerUse.file, routerUse.code, routerUse.pos, "router-missing",
      "This file uses React Router, but none of the checked files mounts a router (BrowserRouter or RouterProvider). It builds and type-checks, and every route opens blank. Wrap the app in <BrowserRouter> in src/main.tsx, and pass that file to the check too.");
  for (const rule of backgroundRules)
    if (!subjectClasses(rule.selector).some((name) => componentClasses.has(name)))
      add(rule.file, rule.code, rule.pos, "background-local", backgroundMessage(rule.property));
  for (const [token, { file, source, pos, count }] of unknown)
    add(file, source, pos, "unverified-token",
      `${token} is not in the Refy catalog${project ? " nor in the project theme" : ""} (${count} ${count === 1 ? "use" : "uses"}). Verify that this project defines and scopes it; no computed-style validation was performed.`,
      "warning", { token, count });
  for (const { image, message } of boardFindings) add(image, "", 0, "board-source", message);
  return {
    schemaVersion: 1,
    scanned,
    boards: boardFiles,
    excluded,
    themeFiles: [...themes],
    ...(project ? { projectTheme: project.file ?? "(inline)", projectTokens: projectTokens.size } : {}),
    components: [...components].sort(),
    findings,
    passed: !findings.some((f) => f.severity === "error" && !f.exception),
    limits: catalog.limits,
  };
}
