// Regras puras do RichTextEditor, sem DOM: link seguro, HTML da lista branca para markdown e
// markdown para HTML da lista branca. O Mobile tem uma cópia igual (packages/native).

/** Protocolos aceitos em links. Relativo, javascript:, data: e o resto viram texto comum. */
const SCHEMES = ["http", "https", "mailto"];

/**
 * Link seguro ou `null`. Tira espaço nas pontas e caracteres de controle (o navegador ignora
 * "java\tscript:"), exige protocolo e só aceita http, https e mailto.
 */
export function safeHref(raw: string): string | null {
  const cleaned = raw.trim().replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028\u2029\ufeff]/g, "");
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(cleaned);
  if (!scheme || !SCHEMES.includes(scheme[1].toLowerCase())) return null;
  const rest = cleaned.slice(scheme[0].length);
  if (scheme[1].toLowerCase() === "mailto") return /^[^\s@]+@[^\s@]+/.test(rest) ? cleaned : null;
  return /^\/\/[^\s/?#]+/.test(rest) ? cleaned : null;
}

/** O que a pessoa digita no campo de link: "site.com" ganha https://, "ana@x.com" ganha mailto:. */
export function linkFromInput(raw: string): string | null {
  const text = raw.trim();
  if (!text) return null;
  if (/^[a-z][a-z0-9+.-]*:/i.test(text)) return safeHref(text);
  if (/^[^\s@/]+@[^\s@/]+\.[^\s@/]+$/.test(text)) return safeHref(`mailto:${text}`);
  return safeHref(`https://${text.replace(/^\/+/, "")}`);
}

export const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const NAMED: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0", "#39": "'" };
export const decodeEntities = (text: string) =>
  text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+\d*|#39);/gi, (whole, code: string) => {
    const lower = code.toLowerCase();
    if (lower in NAMED) return NAMED[lower];
    if (lower.startsWith("#x")) return safeChar(parseInt(lower.slice(2), 16), whole);
    if (lower.startsWith("#")) return safeChar(parseInt(lower.slice(1), 10), whole);
    return whole;
  });
const safeChar = (code: number, fallback: string) => (code > 0 && code < 0x110000 ? String.fromCodePoint(code) : fallback);

// ---------------------------------------------------------------- HTML -> árvore da lista branca

type Tag = "p" | "h2" | "h3" | "blockquote" | "ul" | "ol" | "li" | "strong" | "em" | "a" | "mention" | "br" | "hr";
interface El {
  tag: Tag;
  href?: string;
  id?: string;
  children: Node[];
}
type Node = El | string;

const TAG_MAP: Record<string, Tag> = {
  p: "p", div: "p", h1: "h2", h2: "h2", h3: "h3", h4: "h3", h5: "h3", h6: "h3", blockquote: "blockquote",
  ul: "ul", ol: "ol", li: "li", strong: "strong", b: "strong", em: "em", i: "em", a: "a", br: "br", hr: "hr",
};
/** Elementos que somem com o conteúdo, não só a etiqueta. */
const DROP = new Set(["script", "style", "template", "iframe", "object", "embed", "noscript", "svg", "math", "head", "title", "textarea", "select", "xmp", "noembed", "noframes", "frameset", "frame", "applet", "plaintext"]);

const attr = (attrs: string, name: string) => {
  const found = new RegExp(`(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'>]+))`, "i").exec(attrs);
  return found ? decodeEntities(found[1] ?? found[2] ?? found[3] ?? "") : null;
};

/** Lê HTML qualquer e guarda só a lista branca; o resto vira texto ou some (script, style). */
function parse(html: string): El {
  const root: El = { tag: "p", children: [] };
  const stack: El[] = [root];
  const top = () => stack[stack.length - 1];
  const token = /<!--[\s\S]*?(?:-->|$)|<!\[CDATA\[[\s\S]*?(?:\]\]>|$)|<![^>]*>|<\?[^>]*>|<(\/?)([a-zA-Z][a-zA-Z0-9-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>|([^<]+)|</g;
  let skip: string | null = null;
  let match: RegExpExecArray | null;
  while ((match = token.exec(html))) {
    const [, closing, rawName, attrs = "", text] = match;
    if (skip) {
      if (closing && rawName?.toLowerCase() === skip) skip = null;
      continue;
    }
    if (text !== undefined || match[0] === "<") {
      top().children.push(decodeEntities(text ?? "<"));
      continue;
    }
    if (!rawName) continue;
    const name = rawName.toLowerCase();
    if (DROP.has(name)) {
      if (!closing && !/\/\s*$/.test(attrs)) skip = name;
      continue;
    }
    let tag: Tag | undefined = TAG_MAP[name];
    let extra: Partial<El> = {};
    if (name === "span" && closing) tag = "mention";
    else if (name === "span") {
      const id = attr(attrs, "data-mention-id");
      if (id) {
        tag = "mention";
        extra = { id: id.slice(0, 200) };
      }
    }
    if (!tag) continue;
    if (closing) {
      const at = stack.map((el) => el.tag).lastIndexOf(tag);
      if (at > 0) stack.length = at;
      continue;
    }
    if (tag === "a") {
      const href = safeHref(attr(attrs, "href") ?? "");
      if (!href) continue;
      extra = { href };
    }
    // Como o parser do navegador: bloco novo fecha o parágrafo aberto; item novo fecha o item aberto.
    if (BLOCKS.has(tag) && tag !== "li" && stack.length > 1 && ["p", "h2", "h3"].includes(top().tag)) stack.pop();
    if (tag === "li") {
      const list = Math.max(stack.map((el) => el.tag).lastIndexOf("ul"), stack.map((el) => el.tag).lastIndexOf("ol"));
      if (list > 0) stack.length = list + 1;
    }
    const el: El = { tag, children: [], ...extra };
    top().children.push(el);
    if (tag !== "br" && tag !== "hr") stack.push(el);
  }
  return root;
}

// ---------------------------------------------------------------- árvore -> markdown

const escapeMd = (text: string) => text.replace(/([\\`*_[\]])/g, "\\$1");
const startEscape = (line: string) => line.replace(/^(\s*)(#{1,6}\s|>|[-+*]\s|\d+[.)]\s|---)/, (_, space: string, mark: string) => `${space}\\${mark}`);
const textOf = (node: Node): string => (typeof node === "string" ? node : node.children.map(textOf).join(""));

function inlineMd(nodes: Node[]): string {
  return nodes
    .map((node) => {
      if (typeof node === "string") return escapeMd(node.replace(/[ \t\r\n]+/g, " "));
      const inner = () => inlineMd(node.children);
      switch (node.tag) {
        case "br": return "  \n";
        case "strong": { const s = inner(); return s.trim() ? `**${s}**` : s; }
        case "em": { const s = inner(); return s.trim() ? `_${s}_` : s; }
        case "a": return `[${inner()}](${node.href!.replace(/[()\s]/g, encodeURIComponent)})`;
        case "mention": return textOf(node);
        case "hr": return "";
        default: return inner();
      }
    })
    .join("");
}

const BLOCKS = new Set<Tag>(["p", "h2", "h3", "blockquote", "ul", "ol", "li", "hr"]);
const isBlock = (node: Node) => typeof node !== "string" && BLOCKS.has(node.tag);
const clean = (line: string) => line.replace(/\u00a0/g, " ").replace(/[ \t]+$/g, "").replace(/^[ \t]+/, "");
const paragraph = (nodes: Node[]) => {
  const lines = inlineMd(nodes).split("\n").map((line, index, all) => (index < all.length - 1 && line.endsWith("  ") ? clean(line) + "  " : clean(line)));
  const text = lines.join("\n").replace(/^\n+|\n+$/g, "");
  return text.trim() ? startEscape(text) : "";
};

function listMd(list: El): string {
  let n = 0;
  return list.children
    .filter((child) => typeof child !== "string" || child.trim())
    .map((child) => {
      n += 1;
      const marker = list.tag === "ol" ? `${n}. ` : "- ";
      const kids = typeof child !== "string" && child.tag === "li" ? child.children : [child];
      const inline = kids.filter((kid) => !isBlock(kid) || (typeof kid !== "string" && kid.tag === "p"));
      const nested = kids.filter((kid) => typeof kid !== "string" && (kid.tag === "ul" || kid.tag === "ol")) as El[];
      const flat = inline.flatMap((kid) => (typeof kid !== "string" && kid.tag === "p" ? [...kid.children, { tag: "br", children: [] } as El] : [kid]));
      while (flat.length && typeof flat[flat.length - 1] !== "string" && (flat[flat.length - 1] as El).tag === "br") flat.pop();
      const pad = " ".repeat(marker.length);
      const first = (paragraph(flat) || "").split("\n").map((line, index) => (index ? pad + line : line)).join("\n");
      const sub = nested.map((inner) => listMd(inner).split("\n").map((line) => pad + line).join("\n"));
      return [marker + first, ...sub].join("\n");
    })
    .join("\n");
}

function blocksMd(nodes: Node[]): string[] {
  const out: string[] = [];
  let run: Node[] = [];
  const flush = () => {
    const text = paragraph(run);
    if (text) out.push(text);
    run = [];
  };
  for (const node of nodes) {
    if (!isBlock(node)) {
      run.push(node);
      continue;
    }
    flush();
    const el = node as El;
    if (el.tag === "hr") out.push("---");
    else if (el.tag === "ul" || el.tag === "ol") {
      const text = listMd(el);
      if (text) out.push(text);
    } else if (el.tag === "blockquote") {
      const inner = blocksMd(el.children).join("\n\n");
      if (inner) out.push(inner.split("\n").map((line) => (line ? `> ${line}` : ">")).join("\n"));
    } else if (el.tag === "h2" || el.tag === "h3") {
      const text = inlineMd(el.children).replace(/\s*\n\s*/g, " ").replace(/\u00a0/g, " ").trim();
      if (text) out.push(`${el.tag === "h2" ? "##" : "###"} ${text}`);
    } else if (el.tag === "li") out.push(listMd({ tag: "ul", children: [el] }));
    else out.push(...blocksMd(el.children));
  }
  flush();
  return out;
}

/** HTML (qualquer um: o que não está na lista branca é ignorado) para markdown. */
export function htmlToMarkdown(html: string): string {
  return blocksMd(parse(html).children).join("\n\n");
}

// ---------------------------------------------------------------- markdown -> HTML da lista branca

/** Pessoa conhecida, para "@Ana Souza" virar menção no HTML. */
export interface MentionLabel {
  id: string;
  label: string;
}

function inlineHtml(src: string, mentions: MentionLabel[]): string {
  let out = "";
  let i = 0;
  while (i < src.length) {
    const char = src[i];
    if (char === "\\" && i + 1 < src.length && /[\\`*_[\]#>+\-.!()]/.test(src[i + 1])) {
      out += escapeHtml(src[i + 1]);
      i += 2;
      continue;
    }
    if (src.startsWith("  \n", i) || src.startsWith("\\\n", i)) {
      out += "<br>";
      i += src[i] === "\\" ? 2 : 3;
      continue;
    }
    if (char === "\n") {
      out = out.replace(/ +$/, "") + "<br>";
      i += 1;
      continue;
    }
    if (src.startsWith("**", i)) {
      const end = src.indexOf("**", i + 2);
      if (end > i + 2) {
        out += `<strong>${inlineHtml(src.slice(i + 2, end), mentions)}</strong>`;
        i = end + 2;
        continue;
      }
    }
    if (char === "_" || char === "*") {
      const before = i === 0 ? " " : src[i - 1];
      const end = src.indexOf(char, i + 1);
      const after = end < 0 ? "" : src[end + 1] ?? " ";
      const fits = end > i + 1 && src[i + 1] !== " " && (char === "*" || (!/[\p{L}\p{N}]/u.test(before) && !/[\p{L}\p{N}]/u.test(after)));
      if (fits) {
        out += `<em>${inlineHtml(src.slice(i + 1, end), mentions)}</em>`;
        i = end + 1;
        continue;
      }
    }
    if (char === "[") {
      const link = /^\[((?:\\.|[^\]\\])*)\]\(([^)\s]+)\)/.exec(src.slice(i));
      if (link) {
        const href = safeHref(link[2]);
        out += href ? `<a href="${escapeHtml(href)}">${inlineHtml(link[1], mentions)}</a>` : inlineHtml(link[1], mentions);
        i += link[0].length;
        continue;
      }
    }
    if (char === "@" && mentions.length && (i === 0 || /[\s(]/.test(src[i - 1]))) {
      const person = mentions.find((m) => src.startsWith(m.label, i + 1));
      if (person) {
        out += `<span data-mention-id="${escapeHtml(person.id)}">@${escapeHtml(person.label)}</span>`;
        i += 1 + person.label.length;
        continue;
      }
    }
    out += escapeHtml(char);
    i += 1;
  }
  return out;
}

interface ListFrame {
  tag: "ul" | "ol";
  indent: number;
}

/** Markdown do editor (o subconjunto que ele escreve) para HTML da lista branca. Todo texto é escapado. */
export function markdownToHtml(markdown: string, mentions: MentionLabel[] = []): string {
  const people = [...mentions].sort((a, b) => b.label.length - a.label.length);
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
  const out: string[] = [];
  let para: string[] = [];
  const lists: ListFrame[] = [];
  const flush = () => {
    if (para.length) out.push(`<p>${inlineHtml(para.join("\n"), people)}</p>`);
    para = [];
  };
  const closeLists = (indent = -1) => {
    while (lists.length && lists[lists.length - 1].indent > indent) out.push(`</li></${lists.pop()!.tag}>`);
  };
  for (let index = 0; index < lines.length; index++) {
    const line = lines[index];
    const item = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/.exec(line);
    if (item && !/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) {
      flush();
      const indent = item[1].length;
      const tag = /\d/.test(item[2]) ? "ol" : "ul";
      closeLists(indent);
      const current = lists[lists.length - 1];
      if (current && current.indent === indent && current.tag === tag) out.push("</li><li>");
      else if (current && current.indent === indent) {
        out.push(`</li></${lists.pop()!.tag}><${tag}><li>`);
        lists.push({ tag, indent });
      } else {
        out.push(`<${tag}><li>`);
        lists.push({ tag, indent });
      }
      out.push(inlineHtml(item[3], people));
      continue;
    }
    if (lists.length && /^\s+\S/.test(line)) {
      out.push(`<br>${inlineHtml(line.trim(), people)}`);
      continue;
    }
    closeLists();
    if (!line.trim()) {
      flush();
      continue;
    }
    const heading = /^(#{1,6})\s+(.*)$/.exec(line);
    if (heading) {
      flush();
      const tag = heading[1].length <= 2 ? "h2" : "h3";
      out.push(`<${tag}>${inlineHtml(heading[2].replace(/\s+#+\s*$/, ""), people)}</${tag}>`);
      continue;
    }
    if (/^\s{0,3}([-*_])(\s*\1){2,}\s*$/.test(line)) {
      flush();
      out.push("<hr>");
      continue;
    }
    if (/^\s{0,3}>/.test(line)) {
      flush();
      const quoted: string[] = [];
      while (index < lines.length && /^\s{0,3}>/.test(lines[index])) quoted.push(lines[index++].replace(/^\s{0,3}>\s?/, ""));
      index -= 1;
      const inner = markdownToHtml(quoted.join("\n"), people);
      if (inner) out.push(`<blockquote>${inner}</blockquote>`);
      continue;
    }
    para.push(line);
  }
  flush();
  closeLists();
  return out.join("");
}

/** Limpa HTML sem DOM: lista branca, link seguro, nada de atributo além de href e da menção. */
export function sanitizeHtmlString(html: string): string {
  return renderHtml(parse(html).children, true);
}

function renderHtml(nodes: Node[], root: boolean): string {
  let out = "";
  let run = "";
  const flush = () => {
    if (run.replace(/<br>/g, "").trim()) out += `<p>${run}</p>`;
    run = "";
  };
  for (const node of nodes) {
    const html = typeof node === "string" ? escapeHtml(node) : renderEl(node);
    if (root && !isBlock(node)) run += html;
    else {
      if (root) flush();
      out += html;
    }
  }
  if (root) flush();
  return out;
}

function renderEl(el: El): string {
  const inner = renderHtml(el.children, false);
  if (!inner && el.tag !== "br" && el.tag !== "hr" && el.tag !== "li") return "";
  switch (el.tag) {
    case "br": return "<br>";
    case "hr": return "<hr>";
    case "a": return `<a href="${escapeHtml(el.href!)}">${inner}</a>`;
    case "mention": return `<span data-mention-id="${escapeHtml(el.id!)}">${escapeHtml(textOf(el))}</span>`;
    default: return `<${el.tag}>${inner}</${el.tag}>`;
  }
}
