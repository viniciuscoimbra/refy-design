// Auditoria de conformidade com o refy (viniciuscoimbra/refy-design#23). Mede conformidade, não
// gosto: uso de tokens, famílias do refy contra controles crus e checagens de acessibilidade, com os
// números de audit-criteria.json. O que não dá para medir sai "não medido", nunca como nota.
// O núcleo só recebe texto: a rede (fetchSite) e a data ficam com quem chama.
import { readFileSync, readdirSync, realpathSync } from "node:fs";
import { extname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { parseHtml } from "./translate.mjs";

const here = fileURLToPath(new URL("./", import.meta.url));
export const CRITERIA = JSON.parse(readFileSync(join(here, "audit-criteria.json"), "utf8"));
const criterion = (id) => CRITERIA.criteria.find((c) => c.id === id);
const foundations = JSON.parse(readFileSync(join(here, "../../src/tokens/foundations.tokens.json"), "utf8"));
const REFY_TOKENS = new Set(["base", "light", "dark", "editorial"].flatMap((g) => Object.keys(foundations[g] ?? {}).filter((k) => !k.startsWith("$")).map((k) => "--" + k)));

// Tokens que o refy publica no tokens.css além dos de fundação ($extensions > org.refy.css: gráfico,
// sombra, elevação). Contam como token do refy no uso; o contrato continua medido pelos de fundação.
const PUBLISHED_TOKENS = new Set(["base", "light", "dark", "editorial"].flatMap((g) => Object.keys(foundations[g]?.$extensions?.["org.refy.css"] ?? {}).filter((k) => k.startsWith("--"))));

const round = (n) => Math.round(n * 10) / 10;
const share = (ok, total) => (total ? round((ok / total) * 100) : null);
export function gradeOf(score) {
  return CRITERIA.grades.find((g) => score >= g.min).letter;
}

// ---- CSS -------------------------------------------------------------------------------------
const TOKENS = criterion("tokens");
const PROPS = new Set(TOKENS.properties);
const NEUTRAL = new Set(TOKENS.neutral);
const NEUTRAL_RADIUS = new Set(TOKENS.neutralRadius);
const SHORTHANDS = new Set(["background", "border", "border-top", "border-right", "border-bottom", "border-left", "border-block", "border-inline", "border-block-start", "border-block-end", "border-inline-start", "border-inline-end", "outline"]);
const COLOR_WORDS = "aliceblue|antiquewhite|aqua|aquamarine|azure|beige|bisque|black|blanchedalmond|blue|blueviolet|brown|burlywood|cadetblue|chartreuse|chocolate|coral|cornflowerblue|cornsilk|crimson|cyan|darkblue|darkcyan|darkgoldenrod|darkgray|darkgreen|darkgrey|darkkhaki|darkmagenta|darkolivegreen|darkorange|darkorchid|darkred|darksalmon|darkseagreen|darkslateblue|darkslategray|darkslategrey|darkturquoise|darkviolet|deeppink|deepskyblue|dimgray|dimgrey|dodgerblue|firebrick|floralwhite|forestgreen|fuchsia|gainsboro|ghostwhite|gold|goldenrod|gray|green|greenyellow|grey|honeydew|hotpink|indianred|indigo|ivory|khaki|lavender|lavenderblush|lawngreen|lemonchiffon|lightblue|lightcoral|lightcyan|lightgoldenrodyellow|lightgray|lightgreen|lightgrey|lightpink|lightsalmon|lightseagreen|lightskyblue|lightslategray|lightslategrey|lightsteelblue|lightyellow|lime|limegreen|linen|magenta|maroon|mediumaquamarine|mediumblue|mediumorchid|mediumpurple|mediumseagreen|mediumslateblue|mediumspringgreen|mediumturquoise|mediumvioletred|midnightblue|mintcream|mistyrose|moccasin|navajowhite|navy|oldlace|olive|olivedrab|orange|orangered|orchid|palegoldenrod|palegreen|paleturquoise|palevioletred|papayawhip|peachpuff|peru|pink|plum|powderblue|purple|rebeccapurple|red|rosybrown|royalblue|saddlebrown|salmon|sandybrown|seagreen|seashell|sienna|silver|skyblue|slateblue|slategray|slategrey|snow|springgreen|steelblue|tan|teal|thistle|tomato|turquoise|violet|wheat|white|whitesmoke|yellow|yellowgreen";
const COLOR = new RegExp(`#[0-9a-f]{3,8}\\b|\\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\\(|\\b(?:${COLOR_WORDS})\\b`, "i");
const VAR = /var\(\s*(--[\w-]+)/g;

// Declarações de um texto CSS, com o bloco onde estão: definições de variável e @font-face saem.
function declarations(css) {
  const out = [];
  const text = String(css).replace(/\/\*[\s\S]*?\*\//g, "");
  const stack = [];
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"' || ch === "'") { const end = text.indexOf(ch, i + 1); if (end > 0) i = end; continue; }
    if (ch === "{") { stack.push(text.slice(start, i).trim().toLowerCase()); start = i + 1; }
    else if (ch === "}" || ch === ";") {
      const body = text.slice(start, i);
      if (body.includes(":")) out.push({ text: body, block: stack[stack.length - 1] ?? "" });
      if (ch === "}") stack.pop();
      start = i + 1;
    }
  }
  return out;
}
function split(text) {
  const at = text.indexOf(":");
  const prop = text.slice(0, at).trim();
  // Nome de variável CSS diferencia maiúsculas; propriedade comum não.
  return [prop.startsWith("--") ? prop : prop.toLowerCase(), text.slice(at + 1).replace(/!important\s*$/i, "").trim()];
}

// Texto de um valor sem os nomes das variáveis, para achar cor solta, inclusive no valor reserva
// de var(--x, #333).
const withoutVarNames = (value) => value.replace(/var\(\s*--[\w-]+\s*,?/g, "");
// Cor dentro de url() é nome de arquivo, não cor.
const withoutUrls = (value) => value.replace(/url\([^)]*\)/gi, "url()");
// Neutros que são cor: contam em background, border e outline; none e 0 não.
const NEUTRAL_COLOR = new Set([...NEUTRAL].filter((v) => !["none", "0", "0px"].includes(v)));

class TokenCount {
  constructor() { this.definitions = new Map(); this.uses = []; this.fromPackage = false; }
  // Token do refy só vale se o CSS lido o define ou se a pasta depende do pacote, que traz o tema.
  refy(name) { return (REFY_TOKENS.has(name) || PUBLISHED_TOKENS.has(name)) && (this.fromPackage || this.definitions.has(name)); }
  // `rules`: na pasta, a mesma regra (seletor, propriedade e valor) repetida em blocos <style> de
  // várias páginas conta uma vez.
  addCss(css, where, rules) {
    for (const { text, block } of declarations(css)) {
      if (block.startsWith("@font-face")) continue;
      const [prop, value] = split(text);
      if (rules && !prop.startsWith("--")) { const key = `${block}|${prop}|${value}`; if (rules.has(key)) { rules.repeats++; continue; } rules.add(key); }
      if (prop.startsWith("--")) { if (!this.definitions.has(prop)) this.definitions.set(prop, []); this.definitions.get(prop).push(value); continue; }
      if (PROPS.has(prop)) this.uses.push({ prop, value, where });
    }
  }
  addDeclarations(list, where) { for (const text of list) this.addCss(`x{${text}}`, where); }
  // Variável própria conforme: toda definição dela aponta só para token do refy (ou para outra
  // variável conforme) e não traz cor solta.
  // A cadeia de definições da variável chega a uma cor solta (inclusive em valor reserva)?
  literalIn(name, seen = new Set()) {
    if (this.refy(name) || seen.has(name) || seen.size > 8) return false;
    seen.add(name);
    return (this.definitions.get(name) ?? []).some((v) => COLOR.test(withoutVarNames(withoutUrls(v))) || [...v.matchAll(VAR)].some((m) => this.literalIn(m[1], new Set(seen))));
  }
  conforming(name, seen = new Set()) {
    if (this.refy(name)) return true;
    if (seen.has(name) || seen.size > 8) return false;
    seen.add(name);
    const values = this.definitions.get(name);
    if (!values?.length) return false;
    return values.every((v) => {
      const refs = [...v.matchAll(VAR)].map((m) => m[1]);
      return refs.length > 0 && !COLOR.test(withoutVarNames(withoutUrls(v))) && refs.every((r) => this.conforming(r, new Set(seen)));
    });
  }
  classify({ prop, value }) {
    const v = value.toLowerCase();
    const refs = [...value.matchAll(VAR)].map((m) => m[1]);
    const colorFree = withoutUrls(v);
    // background, border e outline só contam quando trazem cor ou var(): border: none não é uso de cor.
    if (SHORTHANDS.has(prop) && !refs.length && !COLOR.test(colorFree)) return NEUTRAL_COLOR.has(v) ? "neutral" : null;
    if (refs.length) {
      if (COLOR.test(withoutVarNames(colorFree))) return "literal";
      if (refs.every((r) => this.refy(r))) return "refy";
      if (refs.every((r) => this.conforming(r))) return "alias";
      return refs.some((r) => this.literalIn(r)) ? "literal" : "ownVariable";
    }
    if (NEUTRAL.has(v) || (prop.includes("radius") && NEUTRAL_RADIUS.has(v))) return "neutral";
    return "literal";
  }
  result() {
    const breakdown = { refy: 0, alias: 0, neutral: 0, ownVariable: 0, literal: 0 };
    const examples = [], ownNames = new Map();
    for (const use of this.uses) {
      const kind = this.classify(use);
      if (!kind) continue;
      breakdown[kind]++;
      if (kind === "literal" && examples.length < 12) examples.push(`${use.where}: ${use.prop}: ${use.value.slice(0, 60)}`);
      if (kind === "ownVariable") for (const [, n] of use.value.matchAll(VAR)) if (!this.refy(n) && !this.conforming(n)) ownNames.set(n, (ownNames.get(n) ?? 0) + 1);
    }
    const total = Object.values(breakdown).reduce((a, b) => a + b, 0);
    const conforming = breakdown.refy + breakdown.alias + breakdown.neutral;
    const base = { id: "tokens", conforming, total, breakdown, examples, ownVariables: [...ownNames].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([name, uses]) => ({ name, uses })) };
    if (total < TOKENS.minSample) return { ...base, measured: false, reason: `Only ${total} color, font, radius or shadow declarations were read; the minimum is ${TOKENS.minSample}.` };
    return { ...base, measured: true, score: share(conforming, total), threshold: TOKENS.threshold, meets: (conforming / total) * 100 >= TOKENS.threshold };
  }
  contract(extra = this.fromPackage) {
    const defined = [...REFY_TOKENS].filter((n) => this.definitions.has(n)).length;
    const ratio = defined / REFY_TOKENS.size;
    return { found: extra || ratio >= CRITERIA.contract.minDefinedShare, defined, expected: REFY_TOKENS.size, share: round(ratio * 100), ...(extra ? { dependency: "@refy-design/web" } : {}) };
  }
}

// ---- HTML: acessibilidade ----------------------------------------------------------------------
const A11Y = criterion("accessibility");
const elements = (node) => (node.children ?? []).filter((c) => c.tag);
function all(node, test, out = []) {
  for (const child of elements(node)) { if (test(child)) out.push(child); all(child, test, out); }
  return out;
}
function textOf(node) {
  if (node.text !== undefined) return node.text;
  if (["script", "style", "template"].includes(node.tag)) return "";
  if (node.tag === "img") return node.attrs.alt ?? "";
  if (node.tag === "svg") return node.attrs["aria-label"] ?? "";
  return (node.children ?? []).map(textOf).join(" ");
}
// aria-labelledby só nomeia quando o elemento citado existe e tem texto.
const labelledBy = (node, nodeById) => (node.attrs["aria-labelledby"] ?? "").split(/\s+/).filter(Boolean).some((id) => {
  const target = nodeById.get(id);
  return target && target !== node && (textOf(target).trim() || (target.attrs["aria-label"] ?? "").trim());
});
const hasName = (node, nodeById) => {
  const a = node.attrs;
  if ((a["aria-label"] ?? "").trim() || (a.title ?? "").trim()) return true;
  if (labelledBy(node, nodeById)) return true;
  return textOf(node).trim().length > 0;
};
// Checagens de um documento: cada uma com conformes e aplicáveis.
function accessibilityChecks(html) {
  const root = parseHtml(html);
  const every = all(root, () => true);
  const byId = new Map(), nodeById = new Map();
  for (const n of every) if (n.attrs.id) { byId.set(n.attrs.id, (byId.get(n.attrs.id) ?? 0) + 1); if (!nodeById.has(n.attrs.id)) nodeById.set(n.attrs.id, n); }
  const count = (list, ok) => ({ ok: list.filter(ok).length, applicable: list.length });
  const htmlTag = every.find((n) => n.tag === "html");
  const title = every.find((n) => n.tag === "title");
  const labels = every.filter((n) => n.tag === "label");
  const fields = every.filter((n) => ["select", "textarea"].includes(n.tag) || (n.tag === "input" && !/^(hidden|submit|button|reset|image)$/i.test(n.attrs.type ?? "")));
  const labelled = (f) => {
    if (hasName({ ...f, children: [] }, nodeById)) return true;
    if (f.attrs.id && labels.some((l) => l.attrs.for === f.attrs.id && textOf(l).trim())) return true;
    for (let up = f.parent; up && up.tag; up = up.parent) if (up.tag === "label") return textOf(up).trim().length > 0;
    return false;
  };
  const buttons = every.filter((n) => n.tag === "button" || n.attrs.role === "button" || (n.tag === "input" && /^(submit|button|reset)$/i.test(n.attrs.type ?? "")));
  const buttonNamed = (b) => (b.tag === "input" ? Boolean((b.attrs.value ?? "").trim()) || hasName({ ...b, children: [] }, nodeById) : hasName(b, nodeById));
  const viewport = every.find((n) => n.tag === "meta" && (n.attrs.name ?? "").toLowerCase() === "viewport");
  const zoomOk = (m) => {
    const content = (m.attrs.content ?? "").toLowerCase().replace(/\s+/g, "");
    if (/user-scalable=(no|0)\b/.test(content)) return false;
    const max = /maximum-scale=([\d.]+)/.exec(content);
    return !max || parseFloat(max[1]) >= 2;
  };
  const withId = every.filter((n) => n.attrs.id);
  const all8 = {
    lang: { ok: htmlTag && (htmlTag.attrs.lang ?? "").trim() ? 1 : 0, applicable: htmlTag ? 1 : 0 },
    title: { ok: title && textOf(title).trim() ? 1 : 0, applicable: 1 },
    // Imagem decorativa (role presentation ou none, aria-hidden) não precisa de alt, como no axe-core.
    "image-alt": count(every.filter((n) => n.tag === "img"), (n) => "alt" in n.attrs || ["presentation", "none"].includes(n.attrs.role) || n.attrs["aria-hidden"] === "true"),
    "field-name": count(fields, labelled),
    "button-name": count(buttons, buttonNamed),
    "link-name": count(every.filter((n) => n.tag === "a" && "href" in n.attrs), (n) => hasName(n, nodeById)),
    zoom: viewport ? { ok: zoomOk(viewport) ? 1 : 0, applicable: 1 } : { ok: 0, applicable: 0 },
    "unique-id": count(withId, (n) => byId.get(n.attrs.id) === 1),
  };
  // Só as checagens publicadas em audit-criteria.json entram.
  const checks = Object.fromEntries(A11Y.checks.filter((id) => all8[id]).map((id) => [id, all8[id]]));
  // Casca de app que monta no navegador: sem texto e sem nada que se possa checar no corpo.
  const body = all(root, (n) => n.tag === "body")[0];
  const inBody = (list) => list.some((n) => { for (let up = n.parent; up; up = up.parent) if (up === body) return true; return false; });
  const auditable = body && (inBody(fields) || inBody(buttons) || inBody(every.filter((n) => (n.tag === "a" && "href" in n.attrs) || n.tag === "img")));
  const empty = !body || (!textOf(body).trim() && !auditable);
  return { checks, empty };
}
/** Acessibilidade de um ou mais documentos HTML: cada um checado sozinho, conformes e aplicáveis somados. */
function accessibility(documents) {
  const list = (Array.isArray(documents) ? documents : [documents]).map(accessibilityChecks);
  const checks = {};
  for (const id of A11Y.checks) checks[id] = list.reduce((sum, d) => ({ ok: sum.ok + (d.checks[id]?.ok ?? 0), applicable: sum.applicable + (d.checks[id]?.applicable ?? 0) }), { ok: 0, applicable: 0 });
  const applying = Object.values(checks).filter((c) => c.applicable);
  const empty = list.every((d) => d.empty);
  const base = { id: "accessibility", checks, notMeasured: [...A11Y.notMeasured] };
  if (empty || applying.length < A11Y.minSample)
    return { ...base, measured: false, reason: empty ? "The served HTML has no content (an app that only renders in the browser)." : `Only ${applying.length} checks applied; the minimum is ${A11Y.minSample}.` };
  const raw = applying.reduce((sum, c) => sum + c.ok / c.applicable, 0) / applying.length * 100;
  return { ...base, measured: true, score: round(raw), threshold: A11Y.threshold, meets: raw >= A11Y.threshold };
}

// ---- nota ------------------------------------------------------------------------------------
function finish(target, contract, criteria, sources) {
  const measured = Object.values(criteria).filter((c) => c.measured);
  let grade = null, gradeReason;
  const missing = CRITERIA.required.filter((id) => !criteria[id].measured);
  if (!contract.found) gradeReason = `No grade: the refy token contract was not found (${contract.defined} of ${contract.expected} foundation tokens defined; the minimum is ${CRITERIA.contract.minDefinedShare * 100}%).`;
  else if (missing.length) gradeReason = `No grade: ${missing.join(" and ")} not measured. ${missing.map((id) => criteria[id].reason).join(" ")}`;
  else {
    const weight = (c) => criterion(c.id).weight;
    const score = round(measured.reduce((s, c) => s + c.score * weight(c), 0) / measured.reduce((s, c) => s + weight(c), 0));
    grade = { score, letter: gradeOf(score), coverage: { measured: measured.length, total: CRITERIA.criteria.length } };
  }
  return { tool: "refy_audit", methodVersion: CRITERIA.methodVersion, target, contract, grade, ...(gradeReason ? { gradeReason } : {}), criteria, sources };
}

async function sha256(text) {
  const bytes = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(text)));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Argumento seguro para colar no shell: endereço com & ou ? não vira outro comando. */
export const shellArg = (value) => (/^[\w@%+=:,./-]+$/.test(value) ? value : `'${String(value).replace(/'/g, "'\\''")}'`);
// HTML sem comentários, scripts e templates: CSS escrito ali não é estilo da página.
const liveHtml = (html) => String(html).replace(/<!--[\s\S]*?-->/g, "").replace(/<(script|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, "");
function addHtmlStyles(count, html, where, isNew = () => true, rules) {
  const live = liveHtml(html);
  for (const [, inline] of live.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) if (isNew(inline, "style")) count.addCss(inline, where === undefined ? "<style>" : where, rules);
  // style= lido dos elementos que o parser monta: nome em qualquer caixa, e nunca de dentro de outro atributo.
  const attrs = all(parseHtml(live), (n) => typeof n.attrs.style === "string").flatMap((n) => n.attrs.style.split(";")).filter((d) => d.includes(":"));
  count.addDeclarations(attrs, where === undefined ? 'style=""' : where);
}

const FAMILIES_FROM_URL = "Not measured from a URL: a refy component and a raw control produce the same published HTML, and refy families leave no stable marker. Run refy_audit on the project folder to measure it.";

/** Auditoria de uma página publicada, a partir do que fetchSite leu (HTML servido e folhas). */
export async function auditSite({ url, html, css = [], stylesheets = [], failed = [], skipped = 0, omitted = [] }) {
  const count = new TokenCount();
  css.forEach((text, i) => count.addCss(text, stylesheets[i] ?? `stylesheet ${i + 1}`));
  addHtmlStyles(count, html);
  const criteria = {
    tokens: count.result(),
    families: { id: "families", measured: false, reason: FAMILIES_FROM_URL },
    accessibility: accessibility(html),
  };
  const sources = {
    html: { url, sha256: await sha256(html) },
    stylesheets: await Promise.all(css.map(async (text, i) => ({ url: stylesheets[i], sha256: await sha256(text) }))),
    failed: [...failed],
    skipped,
    omitted: [...omitted],
  };
  const report = finish({ kind: "url", url, reading: "served-html" }, count.contract(), criteria, sources);
  return { ...report, reproduce: `npx -p @refy-design/web refy audit ${shellArg(url)}` };
}

// ---- pasta -----------------------------------------------------------------------------------
const SKIPPED = new Set(["node_modules", "dist", "build", "coverage", "storybook-static", "out", "_site", "vendor", "vendors", "third_party", "third-party"]);
const SKIP_REASON = (name) => (name === "node_modules" ? "dependencies (node_modules)" : name.startsWith(".") ? "hidden folder (such as .git or .next)" : /^(vendors?|third[-_]party)$/.test(name) ? `third-party code folder (${name})` : `build output folder (${name})`);
const SOURCES = new Set([".tsx", ".jsx", ".ts", ".js", ".mjs", ".css", ".html"]);
function walk(base, dir, out, skip) {
  for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const path = join(dir, entry.name);
    const where = relative(base, path).split(sep).join("/");
    if (skip.has(where)) { skip.get(where).seen = true; continue; }
    if (entry.isDirectory() && (entry.name.startsWith(".") || SKIPPED.has(entry.name))) { out.ignored.push({ path: where, reason: SKIP_REASON(entry.name) }); continue; }
    if (entry.name.startsWith(".")) continue;
    if (entry.isDirectory()) walk(base, path, out, skip);
    else if (entry.isFile() && /\.min\.(css|js)$/.test(entry.name)) out.ignored.push({ path: where, reason: "minified file (third-party or build output)" });
    else if (entry.isFile() && SOURCES.has(extname(entry.name)) && !entry.name.endsWith(".d.ts")) out.files.push(path);
  }
  return out;
}
const kebab = (name) => name.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
const RAW_CONTROL = /<(button|input|select|textarea)\b/g;
const SCRIPT_WITH_JSX = /\.(tsx|jsx|js|mjs)$/;
// Código sem comentários e sem texto entre aspas: `<button>` dentro de string não é controle.
// Aspas só na mesma linha, para não engolir o apóstrofo de um texto de JSX.
const codeOnly = (text) => text
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/`(?:[^`\\]|\\.)*`/g, "``")
  .replace(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g, '""')
  .replace(/(^|[^:])\/\/[^\n]*/g, "$1");
// Mesmo texto com comentários e conteúdo de strings trocados por espaço, no mesmo comprimento:
// acha a posição no código de verdade e lê o valor no original.
function masked(text) {
  return text.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|`(?:[^`\\]|\\.)*`|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g, (m, offset, all) => {
    if (m.startsWith("//") && all[offset - 1] === ":") return m; // https:// dentro de JSX
    if (m.startsWith("/")) return m.replace(/[^\n]/g, " ");
    return m[0] + m.slice(1, -1).replace(/[^\n]/g, " ") + m[m.length - 1];
  });
}
// Objetos do atributo style={{ ... }} do JSX (nome exato, fora de comentário e string).
function jsxStyleObjects(text) {
  const code = masked(text), out = [];
  for (const match of code.matchAll(/(?<=\s)style\s*=\s*\{\s*\{/g)) {
    let depth = 1, i = match.index + match[0].length;
    for (; i < code.length && depth; i++) { if (code[i] === "{") depth++; else if (code[i] === "}") depth--; }
    out.push(text.slice(match.index + match[0].length, i - 1));
  }
  return out;
}
// Imports ativos do pacote: comentário fora, caminho lido no original.
function refyImports(text) {
  const code = masked(text);
  const names = new Set(), spaces = new Set();
  for (const m of code.matchAll(/import\s*(?:type\s*)?\{([^}]*)\}\s*from\s*["']/g)) {
    const at = m.index + m[0].length;
    if (!/^@refy-design\/web(?:\/[\w-]+)?["']/.test(text.slice(at))) continue;
    for (const part of m[1].split(",")) { const name = part.trim().split(/\s+as\s+/).pop()?.trim(); if (name && /^[A-Z]/.test(name)) names.add(name); }
  }
  for (const m of code.matchAll(/import\s*\*\s*as\s+([A-Za-z_$][\w$]*)\s*from\s*["']/g))
    if (/^@refy-design\/web(?:\/[\w-]+)?["']/.test(text.slice(m.index + m[0].length))) spaces.add(m[1]);
  return { names, spaces };
}
// Arquivo de dentro da raiz, pelo caminho real: link simbólico para fora é recusado.
function insideRoot(base, path) {
  try {
    const real = realpathSync(path);
    const rel = relative(base, real);
    return rel !== ".." && !rel.startsWith(".." + sep) && !isAbsolute(rel) ? real : null;
  } catch { return null; }
}

/** Auditoria de uma pasta dentro do projeto. Recusa, antes de ler, caminho fora da raiz. */
export function auditFolder(root, folder = ".", { exclude = [], includeGenerated = false } = {}) {
  const base = realpathSync(root);
  const absolute = realpathSync(resolve(base, folder));
  const rel = relative(base, absolute);
  if (rel === ".." || rel.startsWith(".." + sep) || isAbsolute(rel)) throw Error(`Folder outside the project: ${folder}`);
  return (async () => {
    // Exclusões: --exclude (ou exclude do MCP) e o campo exclude de refy-agent.config.json.
    const skip = new Map();
    const toRel = (path) => relative(base, resolve(base, path)).split(sep).join("/");
    for (const path of exclude) if (typeof path === "string" && path.trim()) skip.set(toRel(path), { reason: "excluded with --exclude", seen: false });
    const configPath = insideRoot(base, join(base, "refy-agent.config.json"));
    if (configPath) try {
      for (const item of JSON.parse(readFileSync(configPath, "utf8")).exclude ?? [])
        if (item && typeof item.path === "string" && typeof item.reason === "string") skip.set(toRel(item.path), { reason: `excluded in refy-agent.config.json: ${item.reason}`, seen: false });
    } catch {}
    const walked = walk(base, absolute, { files: [], ignored: [] }, skip);
    const ignored = [...walked.ignored, ...[...skip].filter(([, v]) => v.seen).map(([path, v]) => ({ path, reason: v.reason }))];
    const files = walked.files.filter((path) => insideRoot(base, path));
    const count = new TokenCount();
    // Saída gerada repete o mesmo CSS em centenas de páginas: cada folha ou bloco igual conta uma vez.
    const firstSeen = new Map();
    const pageRules = Object.assign(new Set(), { repeats: 0 });
    const isNew = (where) => (text, kind) => {
      const key = `${kind}:${text}`;
      const known = firstSeen.get(key);
      if (known) { known.copies++; return false; }
      firstSeen.set(key, { kind, first: where, copies: 0 });
      return true;
    };
    let dependency = false;
    const manifest = insideRoot(base, join(base, "package.json"));
    const read = [];
    if (manifest) try {
      const text = readFileSync(manifest, "utf8");
      read.push({ path: "package.json", sha256: await sha256(text) });
      const pkg = JSON.parse(text);
      dependency = Boolean({ ...pkg.dependencies, ...pkg.devDependencies }["@refy-design/web"]);
    } catch {}
    count.fromPackage = dependency;
    let refyElements = 0, rawControls = 0;
    const htmlFiles = [];
    for (const path of files) {
      const text = readFileSync(path, "utf8");
      const where = relative(base, path).split(sep).join("/");
      const ext = extname(path);
      // HTML com <meta name="generator"> saiu de um gerador de site: não é fonte do projeto.
      const generator = ext === ".html" && !includeGenerated && /<meta\b[^>]*\bname\s*=\s*["']?generator\b[^>]*>/i.exec(text);
      if (generator) { ignored.push({ path: where, reason: `generated page (meta generator: ${/content\s*=\s*["']([^"']*)/i.exec(generator[0])?.[1] ?? "unnamed"})` }); continue; }
      // Folha minificada sem tokens do refy (uma linha de 200 KB do Swagger UI, por exemplo) é de terceiros ou de build.
      if (ext === ".css" && !includeGenerated && text.length > 20000 && text.length / (text.split("\n").length) > 2000 && [...text.matchAll(/(--[\w-]+)\s*:/g)].filter(([, n]) => REFY_TOKENS.has(n)).length < 10) {
        ignored.push({ path: where, reason: "minified stylesheet without refy tokens (third-party or build output)" });
        continue;
      }
      if (where !== "package.json") read.push({ path: where, sha256: await sha256(text) });
      if (ext === ".css") { if (isNew(where)(text, "stylesheet")) count.addCss(text, where); }
      else if (ext === ".html") { htmlFiles.push(text); addHtmlStyles(count, text, where, isNew(where), pageRules); }
      else {
        const { names, spaces } = refyImports(text);
        if (SCRIPT_WITH_JSX.test(path)) {
          const code = codeOnly(text);
          for (const name of names) refyElements += (code.match(new RegExp(`<${name}\\b`, "g")) ?? []).length;
          for (const space of spaces) refyElements += (code.match(new RegExp(`<${space.replace(/\$/g, "\\$")}\\.[A-Z]\\w*\\b`, "g")) ?? []).length;
          rawControls += (code.match(RAW_CONTROL) ?? []).length;
        }
        const objects = SCRIPT_WITH_JSX.test(path) ? jsxStyleObjects(text) : [];
        const styles = objects.flatMap((object) => [...object.matchAll(/(?:\b([a-zA-Z]+)|"([a-zA-Z-]+)"|'([a-zA-Z-]+)')\s*:\s*(?:"([^"]*)"|'([^']*)')/g)]).map(([, k, qk, sk, a, b]) => [kebab(k ?? qk ?? sk), a ?? b]).filter(([k]) => PROPS.has(k));
        count.addDeclarations(styles.map(([k, v]) => `${k}:${v}`), where);
      }
    }
    const FAM = criterion("families");
    const famTotal = refyElements + rawControls;
    const famScore = share(refyElements, famTotal), famMeets = famTotal > 0 && (refyElements / famTotal) * 100 >= FAM.threshold;
    const families = famTotal < FAM.minSample
      ? { id: "families", measured: false, conforming: refyElements, total: famTotal, reason: `Only ${famTotal} refy components and raw controls were found; the minimum is ${FAM.minSample}.` }
      : { id: "families", measured: true, conforming: refyElements, total: famTotal, score: famScore, threshold: FAM.threshold, meets: famMeets };
    const a11y = htmlFiles.length
      ? accessibility(htmlFiles)
      : { id: "accessibility", measured: false, notMeasured: [...A11Y.notMeasured], reason: "The folder has no .html file, and the static checks read HTML. Audit the published page by URL to measure accessibility." };
    const path = rel ? rel.split(sep).join("/") : ".";
    const report = finish({ kind: "folder", path, reading: "source-files" }, count.contract(), { tokens: count.result(), families, accessibility: a11y }, {
      files: read,
      ignored,
      repeated: [...firstSeen.values()].filter((v) => v.copies).sort((a, b) => b.copies - a.copies).slice(0, 20),
      repeatedRules: pageRules.repeats,
    });
    const flags = exclude.filter((p) => typeof p === "string" && p.trim()).map((p) => ` --exclude ${shellArg(p)}`).join("") + (includeGenerated ? " --include-generated" : "");
    return { ...report, reproduce: `npx -p @refy-design/web refy audit ${shellArg(path)}${flags}` };
  })();
}

// ---- selo ------------------------------------------------------------------------------------
const escapeXml = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
// Largura da Verdana em 11 px, em em, para o texto caber sem sobra; textLength fixa a largura
// quando o leitor usar outra fonte.
const VERDANA = { " ": 0.352, ".": 0.364, "·": 0.364, "-": 0.431, "/": 0.454, A: 0.684, B: 0.686, C: 0.698, D: 0.771, E: 0.632,
  a: 0.601, c: 0.521, d: 0.623, e: 0.596, f: 0.352, i: 0.274, l: 0.274, m: 0.973, n: 0.633, o: 0.607, r: 0.427, s: 0.521, t: 0.394, u: 0.633, y: 0.592 };
const textWidth = (text, bold = "") => Math.round([...text].reduce((sum, ch) => sum + (/\d/.test(ch) ? 0.636 : VERDANA[ch] ?? 0.62), 0) * 11 + bold.length * 0.8);
/** Selo SVG de um relatório guardado: nota, cobertura, data e a versão do refy que mediu. */
export function badgeSvg(report) {
  if (!report.grade) throw Error("A badge needs a measured grade; this report has none.");
  const { letter, coverage } = report.grade;
  const version = report.measuredWith?.version;
  const left = "refy conformance";
  const rest = ` · ${coverage.measured}/${coverage.total} criteria · ${report.date} · refy ${version}`;
  const title = `refy conformance audit: grade ${letter}, ${coverage.measured} of ${coverage.total} criteria measured, ${report.date}, audited with refy ${version}`;
  const pad = 7, lt = textWidth(left), rt = textWidth(letter + rest, letter);
  const lw = lt + pad * 2, rw = rt + pad * 2, w = lw + rw;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="20" role="img" aria-label="${escapeXml(title)}"><title>${escapeXml(title)}</title>` +
    `<rect width="${w}" height="20" rx="3" fill="#1d4ed8"/><rect width="${lw + 3}" height="20" rx="3" fill="#1f2937"/><rect x="${lw}" width="3" height="20" fill="#1d4ed8"/>` +
    `<rect x="0.5" y="0.5" width="${w - 1}" height="19" rx="2.5" fill="none" stroke="#9ca3af" stroke-opacity="0.6"/>` +
    `<g fill="#ffffff" font-family="Verdana,DejaVu Sans,sans-serif" font-size="11"><text x="${pad}" y="14" textLength="${lt}" lengthAdjust="spacingAndGlyphs">${left}</text>` +
    `<text x="${lw + pad}" y="14" textLength="${rt}" lengthAdjust="spacingAndGlyphs"><tspan font-weight="bold">${escapeXml(letter)}</tspan>${escapeXml(rest)}</text></g></svg>\n`;
}
