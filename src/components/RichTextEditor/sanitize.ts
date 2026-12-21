// Limpeza do HTML no navegador. O HTML de fora (colar, soltar, value) é lido num documento inerte
// do DOMParser, que não roda script nem carrega imagem, e reescrito só com a lista branca: o texto
// sai escapado e as etiquetas saem fixas. Sem DOMParser (servidor), vale o leitor puro.
import { escapeHtml, safeHref, sanitizeHtmlString } from "./richText";

const MAP: Record<string, string> = {
  p: "p", div: "p", h1: "h2", h2: "h2", h3: "h3", h4: "h3", h5: "h3", h6: "h3", blockquote: "blockquote",
  ul: "ul", ol: "ol", li: "li", strong: "strong", b: "strong", em: "em", i: "em",
};
const DROP = new Set(["script", "style", "template", "iframe", "object", "embed", "noscript", "svg", "math", "head", "title", "textarea", "select", "img", "picture", "video", "audio", "canvas", "input", "link", "meta", "base", "frame", "frameset"]);

function walk(node: Node): string {
  let out = "";
  node.childNodes.forEach((child) => {
    if (child.nodeType === 3) {
      out += escapeHtml(child.nodeValue ?? "");
      return;
    }
    if (child.nodeType !== 1) return;
    const el = child as Element;
    const name = el.localName;
    if (DROP.has(name)) return;
    if (name === "br" || name === "hr") out += `<${name}>`;
    else if (name === "a") {
      const href = safeHref(el.getAttribute("href") ?? "");
      out += href ? `<a href="${escapeHtml(href)}">${walk(el)}</a>` : walk(el);
    } else if (name === "span" && el.getAttribute("data-mention-id")) {
      out += `<span data-mention-id="${escapeHtml(el.getAttribute("data-mention-id")!)}">${escapeHtml(el.textContent ?? "")}</span>`;
    } else if (MAP[name]) out += `<${MAP[name]}>${walk(el)}</${MAP[name]}>`;
    else out += walk(el);
  });
  return out;
}

/** HTML de qualquer origem para o HTML da lista branca do editor. */
export function sanitizeHtml(html: string): string {
  if (!html) return "";
  if (typeof DOMParser === "undefined") return sanitizeHtmlString(html);
  const doc = new DOMParser().parseFromString(html, "text/html");
  return sanitizeHtmlString(walk(doc.body));
}
