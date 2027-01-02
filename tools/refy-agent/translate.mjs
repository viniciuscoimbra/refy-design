// Tradução de uma tela existente para o Refy: lê a estrutura de um site (ou a descrição de uma
// tela) e devolve, região por região, o que o Refy já tem, o que se compõe na página e o que falta.
//
// O método é o de uma auditoria de migração bem feita:
// 1. Comparar pelo COMPORTAMENTO, não pelo nome. Um "select" com busca é um Combobox; um campo de
//    CPF não é um Input qualquer, é um Input que perde a máscara se ninguém disser.
// 2. Decidir em escada: template inteiro > família pronta > composição na página > estender o
//    mais próximo (e escrever o que se perde) > família nova só com três usos provados.
// 3. Toda linha diz o que foi observado, o que o Refy usa, o que muda e por quê.
//
// Determinístico e sem modelo: as mesmas entradas devolvem a mesma tradução.
import { expandQuery, normalize, searchCatalog, searchTemplates } from "./search.mjs";
import { imageOf } from "./screen-parts.mjs";

// ---- HTML -------------------------------------------------------------------------------------
const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
const SKIP = new Set(["script", "style", "noscript", "template", "svg"]);
const NOT_CONTENT = new Set([...SKIP, "head", "title", "meta", "link"]);
const AUTO_CLOSE = { li: ["li"], p: ["p"], option: ["option"], tr: ["tr", "td", "th"], td: ["td", "th"], th: ["td", "th"], dt: ["dt", "dd"], dd: ["dt", "dd"] };
const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const decode = (value) =>
  String(value).replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (all, code) => {
    if (code[0] === "#") return String.fromCodePoint(code[1] === "x" || code[1] === "X" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10));
    return ENTITIES[code.toLowerCase()] ?? all;
  });

/** Árvore tolerante: {tag, attrs, children, parent}; texto em nós {text}. */
export function parseHtml(html) {
  const root = { tag: "#root", attrs: {}, children: [] };
  const stack = [root];
  const top = () => stack[stack.length - 1];
  const source = String(html ?? "");
  // Minúsculas uma vez só: refazer a cada <svg> ou <script> custava 18 ms numa página de 157 KB.
  const lower = source.toLowerCase();
  const token = /<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>|<![^>]*>|<\/\s*([a-zA-Z][\w:-]*)\s*>|<([a-zA-Z][\w:-]*)((?:\s+[^\s=/>]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>/g;
  let last = 0, match;
  while ((match = token.exec(source))) {
    if (match.index > last) {
      const text = decode(source.slice(last, match.index));
      if (text.trim()) top().children.push({ text, parent: top() });
    }
    last = token.lastIndex;
    const [, closing, opening, rawAttrs, selfClose] = match;
    if (closing) {
      const tag = closing.toLowerCase();
      const at = stack.map((n) => n.tag).lastIndexOf(tag);
      if (at > 0) stack.length = at;
      continue;
    }
    if (!opening) continue;
    const tag = opening.toLowerCase();
    if (SKIP.has(tag)) {
      // Conteúdo cru: pula até o fechamento, sem montar filhos.
      const end = lower.indexOf(`</${tag}`, last);
      const node = { tag, attrs: attributes(rawAttrs), children: [], parent: top() };
      top().children.push(node);
      if (!selfClose && end >= 0) {
        token.lastIndex = source.indexOf(">", end) + 1 || source.length;
        last = token.lastIndex;
      }
      continue;
    }
    if (AUTO_CLOSE[tag] && AUTO_CLOSE[tag].includes(top().tag)) stack.pop();
    const node = { tag, attrs: attributes(rawAttrs), children: [], parent: top() };
    top().children.push(node);
    if (!VOID.has(tag) && !selfClose) stack.push(node);
  }
  if (last < source.length) {
    const text = decode(source.slice(last));
    if (text.trim()) top().children.push({ text, parent: top() });
  }
  return root;
}
function attributes(raw) {
  const out = {};
  for (const [, name, a, b, c] of String(raw ?? "").matchAll(/([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g))
    out[name.toLowerCase()] = decode(a ?? b ?? c ?? "");
  return out;
}

const elements = (node) => (node.children ?? []).filter((c) => c.tag);
function walk(node, visit) {
  for (const child of elements(node)) {
    if (visit(child) === false) continue;
    walk(child, visit);
  }
}
function all(node, test) {
  const out = [];
  walk(node, (n) => { if (test(n)) out.push(n); });
  return out;
}
const first = (node, test) => all(node, test)[0];
function textOf(node) {
  if (!node) return "";
  if (node.text !== undefined) return node.text;
  if (SKIP.has(node.tag)) return "";
  return (node.children ?? []).map(textOf).join(" ");
}
const clean = (value, max = 90) => {
  const text = String(value ?? "").replace(/\s+/g, " ").trim();
  return text.length > max ? text.slice(0, max - 1) + "…" : text;
};
const classOf = (node) => `${node.attrs?.class ?? ""} ${node.attrs?.id ?? ""}`.toLowerCase();
const isTag = (...tags) => (node) => tags.includes(node.tag);
const HEADING = isTag("h1", "h2", "h3", "h4");
const headingOf = (node) => clean(textOf(first(node, HEADING) ?? {}), 70);
const linkTo = (node) => node.attrs?.href ?? "";
const looksLikeButton = (node) =>
  node.tag === "button" || node.attrs?.role === "button" || (node.tag === "a" && /\b(btn|button|cta)\b/.test(classOf(node))) || (node.tag === "input" && /^(submit|button)$/.test(node.attrs?.type ?? ""));
const hiddenField = (node) => node.tag === "input" && /^(hidden)$/.test(node.attrs?.type ?? "");

// ---- leitura de campos ------------------------------------------------------------------------
function labelFor(field, root) {
  const id = field.attrs.id;
  if (id) {
    const label = first(root, (n) => n.tag === "label" && n.attrs.for === id);
    if (label) return clean(textOf(label), 60);
  }
  for (let up = field.parent; up && up.tag; up = up.parent) if (up.tag === "label") return clean(textOf(up), 60);
  return clean(field.attrs["aria-label"] || field.attrs.placeholder || field.attrs.name || field.attrs.id || field.attrs.type || field.tag, 60);
}

const HINT = (field, label) => normalize(`${label} ${field.attrs.name ?? ""} ${field.attrs.id ?? ""} ${field.attrs.placeholder ?? ""} ${field.attrs.autocomplete ?? ""}`);

/** Um controle de formulário → a decisão no Refy, pelo contrato que ele mostra. */
export function translateField(field, root) {
  const label = labelFor(field, root);
  const hint = HINT(field, label);
  const type = (field.attrs.type ?? (field.tag === "input" ? "text" : field.tag)).toLowerCase();
  const contract = [];
  if ("required" in field.attrs) contract.push("required");
  if (field.attrs.pattern) contract.push(`pattern ${field.attrs.pattern}`);
  if (field.attrs.maxlength) contract.push(`max ${field.attrs.maxlength} characters`);
  if (field.attrs.inputmode) contract.push(`inputmode ${field.attrs.inputmode}`);
  const row = (refy, decision, reason, extra = {}) => ({ field: label, observed: `<${field.tag}${field.tag === "input" ? ` type="${type}"` : ""}>`, contract, refy, decision, reason, ...extra });
  const rulesNote = contract.some((c) => c.startsWith("pattern") || c === "required") ? " Required and pattern rules stay in the page's validation." : "";

  if (field.tag === "select") {
    const options = all(field, isTag("option")).filter((o) => clean(textOf(o)) && o.attrs.value !== "");
    contract.push(`${options.length} options`);
    if ("multiple" in field.attrs) return row(["Multiselect"], "reuse", "Several values from one list." + rulesNote);
    if (options.length >= 10) return row(["Combobox"], "reuse", `Long list (${options.length} options): a searchable field finds the option faster than scrolling a native list.` + rulesNote);
    if (options.length && options.length <= 4) return row(["Select"], "reuse", `Short list (${options.length} options). If people should see every choice at once, RadioGroup or Segmented.` + rulesNote);
    return row(["Select"], "reuse", "One option from a medium list." + rulesNote);
  }
  if (field.tag === "textarea") return row(["Textarea"], "reuse", "Free text over more than one line." + rulesNote);
  if (field.attrs.role === "combobox" || field.attrs.list || field.attrs["aria-autocomplete"]) {
    contract.push("suggests while typing");
    return row(["Combobox"], "reuse", "The field suggests options as you type, which is a combobox whatever it is called. Loading and searching remote options stay in the page." + rulesNote);
  }
  if (field.attrs.role === "switch") return row(["Switch"], "reuse", "On and off with immediate effect.");
  switch (type) {
    case "checkbox": return row(["Checkbox"], "reuse", /termo|aceit|acept|agree|terms|privac/.test(hint) ? "Consent: a Checkbox with the link to the terms in the label." : "Independent yes or no.");
    case "radio": return row(["RadioGroup"], "reuse", "One choice among visible options. With a picture or description per option, ChoiceCard.");
    case "password": return row(["PasswordInput"], "reuse", "Password with show and hide. Strength rules and confirmation stay in the flow.");
    case "email": return row(["Input"], "reuse", 'Input with type="email"; the browser shows the email keyboard.' + rulesNote);
    case "tel": return row(["PhoneInput"], "reuse", "Phone with country and mask, instead of a bare tel field." + rulesNote);
    case "date": case "datetime-local": return row(/nasc|birth|naci/.test(hint) ? ["DateInput"] : ["DatePicker"], "reuse", /nasc|birth|naci/.test(hint) ? "Birth date is typed, not picked on a calendar: DateInput." : "A date picked on a calendar.");
    case "time": return row(["TimePicker"], "reuse", "Time of day.");
    case "number": return row(["NumberInput"], "reuse", "A quantity with limits and steps." + rulesNote);
    case "range": return row(["Slider"], "reuse", "A value dragged along a scale.");
    case "color": return row(["ColorField"], "reuse", "A color with preview and hex value.");
    case "file": return row(["FileUpload"], "reuse", `Files by picker and drag and drop${field.attrs.accept ? `, accepting ${field.attrs.accept}` : ""}. Size and type limits are props; the upload itself stays in the page.`);
    case "search": return row(["Input"], "reuse", 'Input with type="search" and a search icon. For a site-wide search with suggestions, Command.');
    case "submit": case "button": return null;
  }
  if (/one.?time|otp|codigo de verificacao|verification code|token/.test(hint)) return row(["Otp"], "reuse", "Verification code in slots, with paste.");
  if (/\bcc.?number|numero do cartao|card number|numero de tarjeta/.test(hint)) return row(["PaymentCardInput"], "reuse", "Card number, expiry and CVC with brand detection.");
  if (/\b(cpf|cnpj|documento|document|rg|dni|nif|ssn)\b/.test(hint))
    return row(["Input"], "extend", 'Refy has no document field with a mask. Use Input with inputMode="numeric" and format and validate the digits in the page; the value you keep is the digits only.', { gap: "Document field (CPF/CNPJ and similar) with mask and digits-only value" });
  if (/\b(valor|preco|price|amount|salario|renda|income|monto|importe)\b|r\$|us\$|€/.test(hint))
    return row(["Input"], "extend", 'Money typed freely has no field in Refy. NumberInput with formatOptions={{ style: "currency" }} covers values set with − and +; for typing, use Input with inputMode="decimal" and format in the page.', { gap: "Currency field typed freely (keeps a numeric value, shows the formatted amount)" });
  if (/\b(cep|zip|postal|codigo postal)\b/.test(hint)) return row(["PostalCodeInput"], "reuse", "Postal code with the address lookup injected by the page.");
  if (/\b(tel|telefone|celular|whatsapp|phone|telefono|movil)\b/.test(hint)) return row(["PhoneInput"], "reuse", "Phone with country and mask: the label says phone even though the field is plain text.");
  if (/\b(e-?mail|correo)\b/.test(hint)) return row(["Input"], "reuse", 'Input with type="email": the label asks for an email even though the field is plain text.' + rulesNote);
  if (/\b(nascimento|birth|nacimiento|data|fecha|date)\b/.test(hint)) return row(["DateInput"], "reuse", "The label asks for a date in a plain text field: DateInput keeps day, month and year in order.");
  if (/\b(busca|pesquis|search|buscar)\b/.test(hint)) return row(["Input"], "reuse", 'Input with type="search".');
  return row(["Input"], "reuse", "Text in one line." + rulesNote);
}

// ---- regiões ----------------------------------------------------------------------------------
const CURRENCY = /(R\$|US\$|\$|€|£)\s?\d/;
// Valor em moeda sozinho não é plano: painel de indicadores e notícia também têm R$ (retorno da #23,
// 01/01/2027). Plano pede período, ação de escolher ou assinar, ou nome de plano, no próprio item.
const PLAN_PERIOD = /\/\s?(mes|ano|month|year|mo|yr)\b|\bpor (mes|ano|usuario)\b|\bper (month|year|user)\b|\bal (mes|ano)\b|\b(mensal|mensais|mensual|monthly|yearly|annually|semestral)\b/;
const PLAN_ACTION = /^(escolher|assinar|contratar|comecar|quero|choose|select|subscribe|get started|buy|start|elegir|suscribirse|contratar|empezar|comprar)\b/;
const PLAN_NAME = /^(basico|basic|essencial|starter|inicial|pro|profissional|professional|plus|premium|business|empresa|empresarial|enterprise|free|gratis|gratuito|team|equipe|mensal|anual|monthly|annual|yearly)\b/;
const PLAN_HEADING = /\b(planos?|plans?|pricing|assinaturas?|subscriptions?|mensalidades?|suscripcion(es)?|membership)\b/;
function planSignal(node) {
  if (PLAN_PERIOD.test(normalize(clean(textOf(node), 600)))) return true;
  if (all(node, (n) => (looksLikeButton(n) || n.tag === "a") && PLAN_ACTION.test(normalize(clean(textOf(n), 40)))).length) return true;
  return all(node, HEADING).some((h) => PLAN_NAME.test(normalize(clean(textOf(h), 40))));
}
// Região montada por script: tbody vazio, <template> ou botão de acrescentar linha. O HTML servido
// pode não ter as linhas; a leitura depois da carga tem.
const ADD_ROW = /\b(adicionar|incluir|acrescentar|nova|novo|add|new|agregar|anadir)\b.{0,20}\b(linha|linhas|operacao|item|itens|registro|lancamento|row|line|entry|item|fila|linea|operacion|registro)\b/;
function scriptedRegion(node) {
  return Boolean(first(node, (n) => n.tag === "template" || (n.tag === "tbody" && !elements(n).length && !clean(textOf(n)).length) || (looksLikeButton(n) && ADD_ROW.test(normalize(clean(textOf(n), 60))))));
}
const FIELD_TAGS = new Set(["input", "select", "textarea"]);
const SECTION_TAGS = new Set(["header", "footer", "nav", "aside", "section", "article", "form", "table", "dialog", "details", "blockquote", "iframe", "video"]);
const WRAPPERS = new Set(["#root", "html", "body", "main", "div", "span", "center"]);

// Desce pelos invólucros até achar blocos com papel: um marco (header, section...) ou um div com
// título próprio. É o mesmo corte que uma pessoa faz ao olhar a página de cima para baixo.
function blocksOf(node, out = []) {
  for (const child of elements(node)) {
    if (NOT_CONTENT.has(child.tag) || hiddenField(child)) continue;
    const role = child.attrs.role;
    const direct = elements(child);
    const headed = direct.some(HEADING) || direct.some((d) => WRAPPERS.has(d.tag) && elements(d).some(HEADING) && elements(d).length <= 3);
    if (SECTION_TAGS.has(child.tag) || ["banner", "contentinfo", "navigation", "dialog", "alertdialog", "complementary", "region"].includes(role)) out.push(child);
    // Aviso de cookies costuma ser um div solto, sem título: texto curto e botão de aceitar.
    else if (WRAPPERS.has(child.tag) && /\bcookies?\b/i.test(textOf(child)) && textOf(child).length < 700 && all(child, looksLikeButton).length) out.push(child);
    else if (WRAPPERS.has(child.tag) && headed && textOf(child).trim().length > 0 && !all(child, (n) => SECTION_TAGS.has(n.tag) && n.tag !== "form" && n.tag !== "table").length) out.push(child);
    else if (WRAPPERS.has(child.tag) || child.tag === "main") blocksOf(child, out);
    else if (child.tag === "a" && /wa\.me|whatsapp/.test(linkTo(child))) out.push(child);
  }
  return out;
}

// Filhos repetidos com a mesma forma (mesma tag e mesma classe) = uma grade de cartões.
function repeated(node) {
  let best = [];
  const visit = (parent) => {
    const kids = elements(parent).filter((k) => !SKIP.has(k.tag));
    const groups = new Map();
    for (const kid of kids) {
      const key = `${kid.tag}.${(kid.attrs.class ?? "").split(/\s+/).filter((c) => !/active|current|is-|selected/.test(c)).sort().join(".")}`;
      groups.set(key, [...(groups.get(key) ?? []), kid]);
    }
    for (const group of groups.values())
      if (group.length >= 3 && group.length > best.length && group.every((g) => textOf(g).trim().length > 2)) best = group;
    kids.forEach(visit);
  };
  visit(node);
  return best;
}

const KEYWORDS = {
  faq: /\b(faq|perguntas frequentes|duvidas|preguntas frecuentes|frequently asked|questions)\b/,
  testimonial: /\b(depoimento|depoimentos|testemunho|testimonio|testimonial|o que (nossos )?clientes|dizem|reviews?|avaliacoes|resenas|opinioes)\b/,
  pricing: /\b(precos?|planos?|pricing|plans?|precios|tarifas|mensalidade)\b/,
  team: /\b(equipe|nosso time|team|equipo|profissionais|especialistas|quem somos)\b/,
  steps: /\b(como funciona|passo a passo|etapas|how it works|como funciona|paso a paso)\b/,
  contact: /\b(contato|fale conosco|contact|contacto|agende|agendar|marque)\b/,
  gallery: /\b(galeria|gallery|portfolio|antes e depois|resultados|fotos)\b/,
};

function region(name, block, refy, decision, reason, extra = {}) {
  return { region: name, heading: headingOf(block) || undefined, refy, decision, reason, ...extra, observed: extra.observed ?? describe(block) };
}
function describe(block) {
  const parts = [`<${block.tag}${block.attrs.class ? ` class="${clean(block.attrs.class, 40)}"` : ""}>`];
  const links = all(block, isTag("a")).length, images = all(block, isTag("img", "picture")).length, buttons = all(block, looksLikeButton).length;
  if (links) parts.push(`${links} link(s)`);
  if (buttons) parts.push(`${buttons} button(s)`);
  if (images) parts.push(`${images} image(s)`);
  return parts.join(", ");
}

function translateForm(form, root, skip) {
  const controls = all(form, (n) => FIELD_TAGS.has(n.tag) && !hiddenField(n)).filter((c) => !skip || !first(skip, (n) => n === c));
  return controls.map((c) => translateField(c, root)).filter(Boolean);
}

function classify(block, position, context, root) {
  const tag = block.tag, role = block.attrs.role, cls = classOf(block);
  const heading = normalize(headingOf(block));
  const words = normalize(clean(textOf(block), 4000));
  const fields = all(block, (n) => n.tag === "form").length || block.tag === "form" ? translateForm(block, root) : [];
  const withFields = (r) => (fields.length ? { ...r, fields } : r);

  if (/\bcookies?\b/.test(normalize(headingOf(block) + " " + clean(textOf(block), 300))) && clean(textOf(block), 2000).length < 700 && all(block, looksLikeButton).length)
    return region("cookie consent", block, ["StickyFooter", "Button"], "compose", "Consent that stays until answered: StickyFooter with the short text, the policy link and the accept and decline Buttons. Saving the answer stays in the page.");
  if (tag === "a") return region("floating contact", block, ["Fab"], "extend", "A floating chat link. Fab has no href: open the link from onClick, with a label that says where it goes.", { observed: `<a href="${clean(linkTo(block), 50)}">` });
  if (tag === "header" || role === "banner") {
    const links = all(block, isTag("a")).length;
    if (context === "app") return region("header", block, ["Topbar"], "reuse", "Top bar of an app: title, search and account.");
    return region("header", block, ["SiteHeader"], "reuse", `Header of a public site with ${links} link(s): SiteHeader takes the logo, the links (in a drawer on narrow screens) and one call to action always in view.`);
  }
  if (tag === "footer" || role === "contentinfo")
    return region("footer", block, ["SiteFooter"], "reuse", `Site footer: SiteFooter takes the link columns${all(block, isTag("ul")).length ? ` (${all(block, isTag("ul")).length} found)` : ""}, the legal line and social links.`);
  if (tag === "dialog" || role === "dialog" || role === "alertdialog")
    return region("dialog", block, [role === "alertdialog" ? "AlertDialog" : "Modal"], "reuse", role === "alertdialog" ? "Confirmation that interrupts the flow." : "Content over the page that keeps focus inside.");
  if ((tag === "nav" || role === "navigation") && /breadcrumb|trilha|migalha/.test(cls + normalize(block.attrs["aria-label"] ?? "")))
    return region("breadcrumb", block, ["Breadcrumb"], "reuse", "Path to the current page.");
  if (tag === "aside" || /sidebar|side-?nav|drawer/.test(cls)) {
    if (all(block, isTag("a")).length >= 4) return region("sidebar", block, ["Sidebar", "AppShell"], "compose", "Side menu with pages: Sidebar inside AppShell, which turns it into a drawer on the phone.");
    return region("aside", block, ["Section"], "compose", "Side content next to the main text: Section with aside.");
  }
  if (tag === "nav" || role === "navigation") {
    if (all(block, (n) => n.tag === "a" && /^\d+$/.test(clean(textOf(n)))).length >= 2) return region("pagination", block, ["Pagination"], "reuse", "Numbered pages.");
    return region("navigation", block, context === "app" ? ["Tabs"] : ["NavigationMenu"], "reuse", context === "app" ? "Sections of the same page: Tabs." : "Site navigation outside the header.");
  }
  if (tag === "table" || first(block, isTag("table"))) {
    const table = tag === "table" ? block : first(block, isTag("table"));
    const columns = all(first(table, isTag("thead")) ?? table, isTag("th")).length;
    const contract = [`${columns} column(s)`, `${all(table, isTag("tr")).length} row(s)`];
    const refy = ["Table"];
    if (all(table, (n) => n.attrs["aria-sort"] || (n.tag === "th" && first(n, isTag("button")))).length) contract.push("sortable");
    if (all(first(table, isTag("tbody")) ?? table, (n) => n.tag === "input" && n.attrs.type === "checkbox").length) { contract.push("row selection"); refy.push("BulkActionBar"); }
    // Célula com campo é entrada de dados (uma linha por lançamento), não comparação de planos.
    const inputs = all(first(table, isTag("tbody")) ?? table, (n) => FIELD_TAGS.has(n.tag) && !hiddenField(n) && n.attrs.type !== "checkbox");
    if (inputs.length) {
      const outside = translateForm(block, root, table);
      const scripted = scriptedRegion(block);
      const result = region("data entry", block, ["Section", "DataGrid", ...new Set(outside.flatMap((f) => f.refy)), "Button"], "compose", `A table whose cells are fields (${inputs.length} found): one row per entry, edited in place. DataGrid takes the rows; KeyValueEditor fits when each row is only a name and a value. ${outside.length ? `The ${outside.length} field(s) outside the table have their own decision below. ` : ""}Adding, removing and the calculation stay in the page.`, { contract, scripted });
      return outside.length ? { ...result, fields: outside } : result;
    }
    if (PLAN_HEADING.test(heading)) return region("plan comparison", block, ["ComparisonTable"], "reuse", "Plans compared feature by feature.", { contract });
    return region("table", block, refy, refy.length > 1 ? "compose" : "reuse", "Rows and columns of records. Sorting and selection are Table props; loading data and the actions stay in the page.", { contract });
  }
  if (all(block, isTag("details")).length >= 2 || KEYWORDS.faq.test(heading))
    return region("faq", block, ["Section", "SectionHeader", "Accordion"], "compose", `Questions that open one by one${all(block, isTag("details")).length ? ` (${all(block, isTag("details")).length} found)` : ""}: Accordion with items, inside a Section.`);
  if (all(block, isTag("blockquote")).length || KEYWORDS.testimonial.test(heading)) {
    const refy = ["Section", "SectionHeader", "Quote"];
    if (/★|☆|stars?|estrelas|rating/.test(words + cls)) refy.push("Rating");
    if (/carousel|carrossel|slider|swiper|slick|splide/.test(cls + all(block, (n) => /carousel|slider|swiper|slick|splide/.test(classOf(n))).length)) refy.push("Carousel");
    return region("testimonials", block, refy, "compose", "Testimonials: Quote with author, source and avatar per person" + (refy.includes("Carousel") ? ", one at a time in a Carousel." : ", side by side in the Section."));
  }
  const prices = (words.match(new RegExp(CURRENCY.source, "g")) ?? []).length;
  const planItems = prices ? repeated(block).filter(planSignal).length : 0;
  if (prices && (planItems >= 2 || (PLAN_HEADING.test(heading) && (planItems || planSignal(block)))))
    return region("pricing", block, ["Section", "SectionHeader", "PlanCard"], "compose", `Plans with price (${prices} price(s) found): one PlanCard per plan, with features, period and the choose action.`);
  const iframes = all(block, isTag("iframe")).concat(tag === "iframe" ? [block] : []);
  const map = iframes.find((f) => /google\.[^/]+\/maps|maps\.google|openstreetmap|maps\.app|mapbox|waze/.test(f.attrs.src ?? ""));
  if (map) return region("map", block, ["Section"], "page", "An embedded map from a map service. Refy has no static map: keep the provider's embed in the page, with the address as text next to it.", { gap: "Static map with the address pin (Refy maps are for picking areas)" });
  const video = all(block, isTag("video")).concat(tag === "video" ? [block] : []).length || iframes.some((f) => /youtube|youtu\.be|vimeo/.test(f.attrs.src ?? ""));
  if (video && !first(block, isTag("h1"))) return region("video", block, ["Video"], "reuse", "A video behind a cover: Video loads nothing from the platform before the click.");
  if (fields.length || tag === "form") {
    const visible = fields.length;
    if (visible === 1 && /email/.test(normalize(fields[0].observed + fields[0].field))) return withFields(region("newsletter", block, ["Input", "Button"], "compose", "One email field and a button: Input and Button side by side."));
    if (all(block, (n) => n.tag === "input" && n.attrs.type === "password").length) return withFields(region("sign in", block, ["Input", "PasswordInput", "Button"], "template", "Sign-in form: start from the access templates.", { template: "login-01" }));
    return withFields(region(KEYWORDS.contact.test(heading + " " + words.slice(0, 200)) ? "contact form" : "form", block, ["Section", ...new Set(fields.flatMap((f) => f.refy)), "Button"], "compose", `Form with ${visible} field(s): each field below has its own decision.`));
  }
  if (position <= 1 && first(block, isTag("h1"))) {
    const actions = all(block, looksLikeButton).length + all(block, (n) => n.tag === "a" && clean(textOf(n)).length < 40 && /btn|button|cta/.test(classOf(n))).length;
    return region("hero", block, actions ? ["Hero", "Button"] : ["Hero"], actions ? "compose" : "reuse", `First fold with the page title${actions ? " and call to action" : ""}: Hero takes title, accent, lead and actions${all(block, isTag("img", "picture", "video")).length ? "; the image goes in its children" : ""}.`);
  }
  const images = all(block, isTag("img", "picture")).length;
  const items = repeated(block);
  const textPerImage = images ? words.length / images : Infinity;
  if (images >= 4 && (textPerImage < 80 || KEYWORDS.gallery.test(heading))) {
    const carousel = /carousel|carrossel|slider|swiper|slick|splide/.test(cls) || all(block, (n) => /carousel|slider|swiper|slick|splide/.test(classOf(n)) || n.attrs["aria-roledescription"] === "carousel").length;
    if (/antes e depois|before.?after|antes y despues/.test(heading)) return region("before and after", block, ["CompareSlider"], "reuse", "Two photos of the same subject compared with a handle.");
    const linked = items.length >= 3 && items.filter((i) => i.tag === "a" && first(i, HEADING)).length >= items.length * 0.7;
    if (linked) return region("linked cards", block, carousel ? ["Carousel", "NavCard"] : ["Section", "NavCard"], "compose", `${items.length} photo cards that each open a page${carousel ? ", passing one at a time" : ""}: NavCard per item${carousel ? " inside a Carousel" : ""}.`);
    return region("gallery", block, carousel ? ["Carousel"] : ["ImageGallery"], "reuse", carousel ? "Photos that pass one at a time." : `${images} photos in a grid that open enlarged: ImageGallery.`);
  }
  if (items.length >= 3) {
    const numbers = items.filter((i) => /^\s*[+]?\d[\d.,]*\s*(%|k|mil|mi|\+|x)?\s*$/i.test(clean(textOf(first(i, isTag("strong", "b", "span", "h2", "h3", "h4", "p")) ?? {}), 20))).length;
    if (numbers >= 3) return region("numbers", block, ["Stat"], "reuse", `${items.length} highlighted numbers: one Stat each.`);
    if (KEYWORDS.team.test(heading)) return region("team", block, ["Section", "SectionHeader", "Card", "Avatar"], "compose", `${items.length} people: Card with Avatar, name and role, side by side in the Section.`);
    if (KEYWORDS.steps.test(heading) || block.tag === "ol" || first(block, isTag("ol"))) return region("steps", block, ["Section", "SectionHeader", "Card"], "compose", `${items.length} steps in order: numbered Cards in the Section. Timeline only when the steps have dates.`);
    const wholeLink = items.filter((i) => i.tag === "a" || (elements(i).length === 1 && elements(i)[0].tag === "a")).length >= items.length * 0.7;
    const priced = items.filter((i) => CURRENCY.test(textOf(i)) && first(i, isTag("img", "picture"))).length >= 2;
    // Valor curto (moeda ou %) por item, sem foto nem sinal de plano: painel de indicadores.
    const valued = items.filter((i) => /(R\$|US\$|\$|€|£)\s?\d|\d\s?%/.test(textOf(i)) && clean(textOf(i), 400).length <= 160 && !first(i, isTag("img", "picture")) && !planSignal(i)).length;
    if (valued >= Math.max(3, items.length * 0.7)) return region("indicators", block, wholeLink ? ["Section", "SectionHeader", "Stat", "NavCard"] : ["Section", "SectionHeader", "Stat"], "compose", `${items.length} indicators, each a short value in currency or percent with no plan signal (period, choose action or plan name): one Stat per indicator${wholeLink ? ", inside a NavCard when it opens its own page" : ""}. A long list of series with columns is a Table.`);
    if (priced) return region("products", block, ["Section", "EntityCard"], "compose", `${items.length} items with photo and price: EntityCard per item.`);
    if (wholeLink) return region("cards", block, ["Section", "SectionHeader", "NavCard"], "compose", `${items.length} cards that each lead to a page: NavCard.`);
    return region("cards", block, ["Section", "SectionHeader", "Card"], "compose", `${items.length} cards with the same shape (title and text${images ? ", image" : ""}): Card in the Section's columns.`);
  }
  const buttons = all(block, looksLikeButton).length;
  if (buttons && words.length < 400) return region("call to action", block, ["Section", "Button"], "compose", "A short block that leads to one action: Section with a primary Button.");
  return region("content", block, ["Section", "SectionHeader", "Prose"], "compose", "Text section: SectionHeader for the title, Prose for the body.");
}

// ---- resultado --------------------------------------------------------------------------------
const LADDER = [
  "Compare by behavior, never by name: a select with search is a Combobox, a CPF field is an Input that loses its mask unless you say so.",
  "Decide in order: a whole template, then a ready family, then a composition in the page, then extend the closest family writing down what is lost. A new family only after the same need shows up in three screens.",
  "Every difference from the original gets a reason. Data, services, permissions and business rules stay in the page, never in a component.",
];

function gapsOf(regions) {
  const map = new Map();
  const add = (gap, where, closest) => {
    const entry = map.get(gap) ?? { need: gap, occurrences: 0, where: [], closest };
    entry.occurrences += 1;
    if (!entry.where.includes(where)) entry.where.push(where);
    map.set(gap, entry);
  };
  for (const r of regions) {
    if (r.gap) add(r.gap, r.heading ?? r.region, r.refy);
    for (const f of r.fields ?? []) if (f.gap) add(f.gap, `${r.heading ?? r.region}: ${f.field}`, f.refy);
  }
  return [...map.values()].map((g) => ({
    ...g,
    decision: g.occurrences >= 3 ? "candidate" : "page",
    advice: g.occurrences >= 3
      ? "Shows up three times or more on this page: a candidate for a Refy family. Confirm the same need in other screens before proposing it."
      : "Keep it in the page for now. It becomes a Refy family only when the same need repeats in three screens.",
  }));
}

function treeOf(regions, template) {
  const lines = [template ? `Page (start from template ${template})` : "Page"];
  regions.forEach((r, i) => {
    const last = i === regions.length - 1;
    lines.push(`${last ? "└─" : "├─"} ${r.region}${r.heading ? ` "${r.heading}"` : ""}: ${r.template ? `template ${r.template}` : r.refy.join(" + ")} [${r.decision}]`);
    (r.fields ?? []).forEach((f, j) => lines.push(`${last ? "  " : "│ "} ${j === r.fields.length - 1 ? "└─" : "├─"} ${f.field}: ${f.refy.join(" + ")} [${f.decision}]`));
  });
  return lines.join("\n");
}

// Moldura (cabeçalho, menu, seção, botão) aparece em quase toda tela; não prova que um template serve.
// StickyFooter também: é a barra de ação presa embaixo (aviso de cookies, Comprar), e com ela a página
// de venda de um curso passava a "cobrir" uma landing só por dividir o Accordion (12/2026).
const FRAME = new Set(["AppShell", "Sidebar", "Topbar", "SiteHeader", "SiteFooter", "Section", "SectionHeader", "Button", "PageHeader", "Card", "Callout", "Skeleton", "Toast", "StickyFooter"]);
function withCoverage(templates, families) {
  const wanted = new Set(families.filter((f) => !FRAME.has(f)));
  return templates.map((t) => {
    const own = t.families.filter((f) => !FRAME.has(f));
    const shared = own.filter((f) => wanted.has(f));
    return { ...t, sharedFamilies: shared, coverage: Math.round((shared.length / Math.max(1, own.length)) * 100) / 100 };
  });
}

function familiesUsed(regions) {
  return [...new Set(regions.flatMap((r) => [...r.refy, ...(r.fields ?? []).flatMap((f) => f.refy)]))];
}

/** Tradução de HTML (servido ou renderizado). */
export function translateHtml(html, index, { url } = {}) {
  const root = parseHtml(html);
  const body = first(root, isTag("body")) ?? root;
  const visibleText = clean(textOf(body), 100000);
  const scripts = all(root, (n) => n.tag === "script" && n.attrs.src).length;
  const notes = [];
  if (visibleText.length < 200 && scripts) notes.push("The served HTML has almost no text and loads scripts: the page is built in the browser. Open it in a browser, wait for it to load and pass document.documentElement.outerHTML in html.");
  const sidebar = first(body, (n) => n.tag === "aside" || /\b(sidebar|side-?nav)\b/.test(classOf(n)));
  const context = sidebar && !first(body, isTag("footer")) ? "app" : "site";
  const blocks = blocksOf(body);
  let position = 0;
  const regions = blocks.map((block) => {
    const isChrome = ["header", "footer", "nav", "aside"].includes(block.tag) || ["banner", "contentinfo", "navigation"].includes(block.attrs.role);
    const r = classify(block, isChrome ? 99 : position, context, root);
    if (!isChrome) position += 1;
    return r;
  });
  // Página sem marcos: o corpo inteiro vira uma região, para nunca devolver vazio calado.
  if (!regions.length && visibleText) regions.push(classify(body, 0, context, root));
  const scriptedRegions = regions.filter((r) => r.scripted).map((r) => `"${r.heading ?? r.region}"`);
  if (scriptedRegions.length) notes.push(`${scriptedRegions.join(", ")} looks built by script (empty table body, template or an add-row button): the served HTML may be missing its rows, and this reading may have lost part of the region. Open the page in a browser, wait for it to load and pass document.documentElement.outerHTML in html.`);
  const title = clean(textOf(first(root, isTag("title")) ?? {}), 80);
  const query = [title, ...regions.map((r) => r.heading).filter(Boolean)].join(" ");
  const families = familiesUsed(regions);
  const templates = withCoverage(searchTemplates(index, query, { families: families.filter((f) => !FRAME.has(f)), limit: 5 }), families)
    .filter((t) => t.coverage >= 0.34)
    .slice(0, 3);
  // Ponto de partida pede três peças em comum além da moldura: com duas (Rating e Accordion), a página de
  // venda de um curso virava o começo da página de uma academia.
  const best = templates.find((t) => t.coverage >= 0.5 && t.sharedFamilies.length >= 3);
  if (!templates.some((t) => t.coverage >= 0.34)) notes.push("No refy template covers this page as a whole: compose it region by region as below.");
  return result({ source: { url: url ?? null, title: title || null, context, blocks: blocks.length }, regions, templates, best, notes });
}

/** Tradução de uma descrição em texto: "site de clínica com cabeçalho, serviços e agendamento". */
// Campo descrito em texto: monta um input com esse rótulo e pergunta a translateField.
const FIELD_WORDS = /\b(cpf|cnpj|documento|rg|telefone|celular|whatsapp|phone|e-?mail|correo|cep|zip|nascimento|birth|data|fecha|valor|preco|price|renda|salario|senha|password|contrasena|codigo|otp|cartao|card)\b/;
function fieldFromText(fragment) {
  const plain = normalize(fragment);
  if (!FIELD_WORDS.test(plain)) return null;
  const input = { tag: "input", attrs: { type: /senha|password|contrasena/.test(plain) ? "password" : "text", "aria-label": fragment }, children: [] };
  const row = translateField(input, { tag: "#root", attrs: {}, children: [] });
  return row && !(row.refy[0] === "Input" && row.decision === "reuse" && !/e-?mail|correo/.test(plain)) ? row : null;
}

// O tipo de página dá o esqueleto e o sentido das partes: "cabeçalho" num site é SiteHeader, num
// app é Topbar. Por isso a primeira parte ("site de uma clínica", "app de finanças") vira contexto.
const PAGE_KIND = [
  [/\b(cadastro|formulario|registro|inscricao|signup|sign up|form)\b/, "form", ["Section", "Button"]],
  [/\b(site|landing|pagina inicial|home ?page|website|sitio|institucional)\b/, "site", ["SiteHeader", "Hero", "Section", "SiteFooter"]],
  [/\b(app|aplicativo|painel|dashboard|sistema|plataforma|admin)\b/, "app", ["AppShell", "Sidebar", "Topbar"]],
];

/** Tradução de uma descrição em texto: "site de clínica com cabeçalho, serviços e agendamento". */
export function translateDescription(description, index) {
  const text = String(description ?? "").trim();
  // Vírgula, ponto e vírgula e linha separam partes. "e"/"y"/"and" só separam o último item de uma
  // lista que já tinha vírgula: "Pix copia e cola" é uma coisa só.
  const kept = text.replace(/\b(copia e cola|antes e depois|antes y despu[eé]s|perguntas e respostas|before and after)\b/gi, (m) => m.replace(/\s+/g, "~"));
  let parts = kept.split(/\n|;|,|:\s|\.\s/).map((f) => f.trim()).filter(Boolean);
  const last = parts.pop() ?? "";
  parts.push(...last.split(/\s+(?:e|y|and)\s+/i));
  parts = parts.map((p) => p.replace(/~/g, " ")).filter(Boolean);
  const notes = [];
  let context = null, skeleton = [];
  const head = normalize(parts[0] ?? "");
  const kind = PAGE_KIND.find(([re]) => re.test(head));
  if (kind) {
    [, context, skeleton] = kind;
    // "site de uma clínica com cabeçalho": o que vem depois de "com" é a primeira parte de verdade.
    const split = parts[0].split(/\s+(?:com|con|with|onde|donde|where|em que|en que|para|for)\s+/i);
    parts = split.length > 1 ? [split.slice(1).join(" com "), ...parts.slice(1)] : parts.slice(1);
    notes.push(`Read as a ${context === "site" ? "public site" : "product app"}: its frame is ${skeleton.join(", ")}.`);
  }
  const fragments = parts.filter((f) => expandQuery(f).size);
  const regions = fragments.map((fragment) => {
    const plain = normalize(fragment);
    // Cabeçalho, rodapé e menu mudam de peça conforme o tipo de página.
    if (context && /\b(cabecalho|header|encabezado|topo|menu|navegacao)\b/.test(plain) && !/\b(lateral|side)\b/.test(plain))
      return { region: fragment, basis: "page-kind", refy: [context === "app" ? "Topbar" : "SiteHeader"], decision: "reuse", reason: context === "app" ? "Top bar of an app." : "Header of a public site: logo, links and one call to action." };
    if (context && /\b(rodape|footer|pie de pagina)\b/.test(plain))
      return { region: fragment, basis: "page-kind", refy: ["SiteFooter"], decision: "reuse", reason: "Site footer with link columns and the legal line." };
    // Botão ou link de WhatsApp é a mesma ação flutuante que o leitor de HTML acha num link wa.me,
    // mesmo quando a frase fala de agendar ou de telefone.
    if (/\bwhats ?app\b/.test(plain) && /\b(botao|boton|button|link|icone|icono|icon)\b/.test(plain))
      return { region: fragment, basis: "page-kind", refy: ["Fab"], decision: "extend", reason: "A WhatsApp button that follows the page is a floating action: Fab with the WhatsApp link and an accessible label." };
    // Lista de registros num app é tabela: busca e filtro moram na barra dela.
    if (context === "app" && /\b(lista|listagem|tabela|listado|tabla|list|table) d[eoa]s? \w+/.test(plain) && !/\b(tarefas?|tareas?|tasks?)\b/.test(plain))
      return { region: fragment, basis: "page-kind", refy: /\b(busca|buscar|pesquisa|filtro|filtros|search|filter|busqueda)\b/.test(plain) ? ["FilterBar", "Table"] : ["Table"], decision: "reuse", reason: "A list of records in an app is a Table; search and filters sit in the FilterBar above it." };
    // Parte que nomeia um campo ("CPF", "data de nascimento"): mesma decisão que o campo teria no HTML.
    // Botão e link não são campo: "botão pra ligar" é ação, não telefone digitado.
    const field = /\b(botao|boton|button|link)\b/.test(plain) ? null : fieldFromText(fragment);
    // Fora de formulário, "preço" ou "documento" é dado mostrado, não campo: só vira campo quando a
    // frase fala em preencher.
    const asks = context === "form" || /\b(campo|campos|field|fields|preencher|digitar|informar|rellenar|escribir|enter)\b/.test(plain);
    if (field && (asks || (field.decision !== "extend" && !["Input"].includes(field.refy[0]))))
      return { region: fragment, basis: "field", refy: field.refy, decision: field.decision, reason: field.reason, ...(field.gap ? { gap: field.gap } : {}) };
    const found = searchCatalog(index, fragment, { limit: 3 });
    const top = found.results[0];
    const template = found.templates[0];
    const numeral = /^(\d+|um|uma|dois|duas|tres|quatro|cinco|seis|uno|dos|cuatro|one|two|three|four|five|six|tela|telas|pagina|paginas|site|page|screen|pantalla|app|aplicativo)$/;
    const headTerm = found.terms.map((t) => t.from).find((w) => !numeral.test(w));
    // Abaixo de 8 pontos o template tem de casar todas as palavras: "pedidos recentes" casava o de
    // acompanhar pedido só por "pedidos", e a diferença para a peça seguinte era de 0,1 ponto.
    // Template por região exige o título casando: "abre o detalhe de cada carro" casava o template de
    // prioridades pelas palavras da descrição dele, e "download nas lojas" o de loja.
    // Num site, uma parte do meio é seção da página: tela de app com moldura própria (Topbar, AppShell,
    // Sidebar) não cabe ali. "cursos" num site de escola é a vitrine dos cursos, não a área do aluno.
    const appScreen = context === "site" && (template?.families ?? []).some((f) => /^(Topbar|AppShell|Sidebar)$/.test(f));
    if (template?.titleHit && !appScreen && (!headTerm || [...(template.matched ?? [])].some((m) => normalize(m) === headTerm)) && (template.score >= 8 || (template.score >= 5 && (!top || top.score < template.score) && found.terms.every((term) => numeral.test(term.from) || [...(template.matched ?? [])].some((m) => normalize(m) === term.from)))))
      return { region: fragment, basis: "template", refy: template.families, decision: "template", template: template.id, reason: `Template "${template.title}" covers this as a whole screen. Read it with refy_template and adapt.`, alternatives: found.results.map((r) => r.id) };
    if (!top || top.score < 3)
      return { region: fragment, basis: "search", refy: top ? [top.id] : [], decision: "missing", reason: top ? `Nothing in Refy matches this clearly; ${top.id} is the closest. Describe the need in other words (what the person does there) before calling it missing.` : "Nothing in Refy matches this. Describe what the person does there in other words and search again; until then, compose it from Section, Card and Button.", gap: fragment };
    // A palavra principal vem primeiro ("pedidos recentes", "filtra por status"). Casar só o
    // complemento dava EmojiPicker para pedidos recentes e EmptyState para filtro: sem a palavra
    // principal, a regra não escolhe e deixa a peça para a leitura da IA.
    if (headTerm && top.score < 12 && !(top.matched ?? []).some((m) => normalize(m) === headTerm))
      return { region: fragment, basis: "search", refy: [], decision: "unsure", candidates: found.results.map((r) => r.id), reason: `The rule matched only "${(top.matched ?? []).join(", ")}", not "${headTerm}". Read this part yourself and pick the family; ${found.results.map((r) => r.id).join(", ")} are only word matches.` };
    const second = found.results[1];
    return {
      region: fragment,
      basis: top.reasons?.length ? "catalog-reason" : "search",
      refy: [top.id],
      decision: "reuse",
      reason: top.reasons?.[0] ? top.reasons[0].replace(/^[^:]+:\s*/, "") : top.description,
      ...(second && second.score >= top.score * 0.6 ? { alternatives: found.results.slice(1).map((r) => r.id) } : {}),
    };
  });
  // A moldura entra no lugar dela: topo antes, rodapé depois, mesmo quando a descrição não fala.
  if (skeleton.length && context !== "form") {
    const present = new Set(regions.flatMap((r) => r.refy));
    // A moldura de app é opcional: em painel e tela de app a IA recusou AppShell, Sidebar e Topbar em
    // quase toda rodada, porque o pedido é o corpo de um app que já tem moldura.
    const frame = (family) => ({ region: "frame", basis: "frame", refy: [family], decision: "reuse", ...(context === "app" ? { optional: true } : {}), reason: context === "app" ? "App frame: use it when this page owns the app's navigation; skip it when the screen is the body of an app that already has one." : "Part of every public site frame, even when the description does not say it." });
    const top = (context === "site" ? ["SiteHeader", "Hero"] : ["AppShell", "Sidebar", "Topbar"]).filter((f) => !present.has(f));
    const headers = regions.filter((r) => r.refy.includes("SiteHeader") || r.refy.includes("Topbar"));
    const footers = regions.filter((r) => r.refy.includes("SiteFooter"));
    // Num site, cada parte do meio é uma seção da página com o título dela.
    const middle = regions
      .filter((r) => !headers.includes(r) && !footers.includes(r))
      .map((r) => (context === "site" && ["reuse", "missing"].includes(r.decision) && !r.refy.includes("Hero") && r.refy.length ? { ...r, refy: ["Section", "SectionHeader", ...r.refy], decision: "compose" } : r));
    const bottom = context === "site" && !present.has("SiteFooter") ? [frame("SiteFooter")] : [];
    const ordered = context === "site"
      ? [...(top.includes("SiteHeader") ? [frame("SiteHeader")] : headers), ...(top.includes("Hero") ? [frame("Hero")] : []), ...middle, ...footers, ...bottom]
      : [...top.map(frame), ...headers, ...middle, ...footers];
    regions.splice(0, regions.length, ...ordered);
  }
  // O pedido inteiro pode nomear uma tela que já existe ("página de status", "checkout"). Só vale
  // quando um template é o único cujo título casa com folga; site é montado por seções.
  if (context !== "site" && !regions.some((r) => r.decision === "template")) {
    // Só o nome da tela conta: o que vem antes de "com" ou da primeira vírgula, sem a palavra do tipo
    // de página ("painel" sozinho não é o template de painel lateral).
    const head = text.split(/,|;|\n|:\s|\s(?:com|con|with|onde|donde|where|em que|en que)\s/i)[0];
    const rest = PAGE_KIND.reduce((h, [re]) => h.replace(new RegExp(re.source, "g"), " "), normalize(head));
    // Variantes da mesma tela (login-01, login-02) não disputam entre si: vale a primeira.
    const named = (expandQuery(rest).size ? searchTemplates(index, head, { limit: 6 }) : [])
      .filter((t, i, all) => all.findIndex((o) => o.id.replace(/-\d+$/, "") === t.id.replace(/-\d+$/, "")) === i);
    const [first, second] = named;
    if (first?.titleHit && first.score >= 7 && (!second || second.score < first.score * 0.8)) {
      const covered = new Set(first.families);
      const keep = regions.filter((r) => r.basis === "frame" ? !covered.has(r.refy[0]) : r.decision === "unsure" ? !r.candidates.some((f) => covered.has(f)) : !r.refy.length || r.refy.some((f) => !covered.has(f)));
      const at = keep.findIndex((r) => r.basis !== "frame");
      keep.splice(at < 0 ? keep.length : at, 0, { region: clean(text, 80), basis: "template", refy: first.families, decision: "template", template: first.id, named: true, reason: `The request names a screen Refy already has: template "${first.title}". Read it with refy_template and adapt.` });
      regions.splice(0, regions.length, ...keep);
    }
  }
  const families = familiesUsed(regions);
  const templates = withCoverage(searchTemplates(index, text, { families: families.filter((f) => !FRAME.has(f)), limit: 3 }), families);
  const chosen = regions.find((r) => r.decision === "template");
  const best = chosen ? templates.find((t) => t.id === chosen.template) ?? { id: chosen.template, sharedFamilies: chosen.refy } : templates.find((t) => t.coverage >= 0.5);
  return result({ source: { description: clean(text, 300), context }, regions, templates, best, notes });
}

// ---- segunda leitura: a da IA, em formato fechado ----------------------------------------------
// A IA lê o pedido, a imagem ou o site por conta própria e só pode responder com tipo de tela e
// regiões (nome, o que a pessoa faz ali, família ou template). As duas leituras são juntadas região
// por região: concordou, a montagem fica; divergiu, a regra observada vence o palpite, e o que não
// tem evidência vira dúvida com as duas opções. Mesmo princípio de um casador com conferência:
// a IA interpreta, a regra decide, e a mesma intenção leva à mesma montagem.
export const READING_SCHEMA = {
  type: "object",
  required: ["screen", "regions"],
  properties: {
    screen: { type: "string", enum: ["site", "app", "form", "flow", "other"], description: "Kind of screen: public site, product app screen, standalone form, multi-step flow or other." },
    regions: {
      type: "array",
      description: "Regions from top to bottom, as you read the original.",
      items: {
        type: "object",
        required: ["name", "purpose"],
        properties: {
          name: { type: "string", description: "Short name of the region, in the request's words." },
          purpose: { type: "string", description: "What the person does or sees there (data and actions), not how it looks." },
          family: { type: "string", description: "One Refy family from candidates. Leave empty when none fits." },
          template: { type: "string", description: "A template id from candidates, when the region is a whole screen." },
        },
      },
    },
  },
};

const tokensOf = (text) => new Set([...expandQuery(text).keys()]);
function similarity(a, b) {
  const x = tokensOf(a), y = tokensOf(b);
  if (!x.size || !y.size) return 0;
  let shared = 0;
  for (const t of x) if (y.has(t)) shared += 1;
  return shared / Math.min(x.size, y.size);
}

/** Candidatos por região para a IA escolher: o que ela pode responder, e nada além. */
export function readingRequest(regions, index) {
  return {
    schema: READING_SCHEMA,
    instructions: "Read the original yourself (the request, image or page) before looking at the rule's reading. Answer only in this schema. Pick family only from candidates and template only from templates; leave them empty when none fits instead of inventing a name. Then call refy_translate again with the same input plus reading.",
    // Os templates são poucos e a busca por palavra acha o certo entre os 5 primeiros em só 58% das
    // frases de teste: a IA recebe a lista inteira e escolhe pelo sentido.
    templates: (index.templates?.entries ?? []).map(({ template }) => `${template.id}: ${template.title}. ${template.description}`),
    candidates: regions.map((r) => {
      if (r.basis === "frame") return { region: r.region, families: r.refy };
      const found = searchCatalog(index, `${r.region} ${r.heading ?? ""}`, { limit: 5 });
      const families = [...new Set([...r.refy, ...found.results.map((x) => x.id)])].slice(0, 8);
      const templates = [...new Set([r.template, ...found.templates.map((t) => t.id)].filter(Boolean))];
      return { region: r.region, families, ...(templates.length ? { templates } : {}) };
    }),
  };
}

function mainFamily(refy) {
  return [...refy].reverse().find((f) => !FRAME.has(f)) ?? refy[refy.length - 1];
}

// ---- perguntas para a pessoa ---------------------------------------------------------------------
// A dúvida não vai como "Card ou NavCard?": quem pediu a tela não conhece os nomes. Cada opção é
// descrita pelo que a pessoa faz com ela, nas três línguas, a partir do próprio catálogo: primeiro a
// frase de "quando usar outro componente" que separa uma da outra, senão a descrição.
const ASK = {
  choose: { en: (r) => `In "${r}", which is closer to what you want?`, pt: (r) => `Em "${r}", o que fica mais perto do que você quer?`, es: (r) => `En "${r}", ¿qué se acerca más a lo que quieres?` },
  open: { en: (r) => `In "${r}", what does the person do there? (for example: reads, picks one, fills in, compares, pays)`, pt: (r) => `Em "${r}", o que a pessoa faz ali? (por exemplo: lê, escolhe um, preenche, compara, paga)`, es: (r) => `En "${r}", ¿qué hace la persona ahí? (por ejemplo: lee, elige uno, completa, compara, paga)` },
};
function describeOption(option, others, index) {
  const template = (index.templates?.entries ?? []).find((e) => e.template.id === option)?.template;
  // Do template basta o título e a primeira oração: o resto descreve a demonstração (valores, marcas).
  const first = (text) => String(text ?? "").split(/[:.;]/)[0].trim();
  if (template) return { en: `${template.title}: ${first(template.description)}`, pt: `${template.locales?.pt?.title ?? template.title}: ${first(template.locales?.pt?.description ?? template.description)}`, es: `${template.locales?.es?.title ?? template.title}: ${first(template.locales?.es?.description ?? template.description)}` };
  const family = (id) => index.families.find((f) => f.component.id === id)?.component;
  const own = family(option);
  // Outra opção que diz "use <option> quando ...": é a frase que separa as duas.
  for (const other of others.map(family).filter(Boolean)) {
    const at = (other.alternatives ?? []).findIndex((line) => new RegExp(`:\\s*${option}\\.?$`).test(line));
    if (at >= 0) {
      const cut = (line) => line.replace(/:\s*[A-Z]\w*\.?$/, "").trim();
      return { en: cut(other.alternatives[at]), pt: cut(other.locales?.pt?.alternatives?.[at] ?? other.alternatives[at]), es: cut(other.locales?.es?.alternatives?.[at] ?? other.alternatives[at]) };
    }
  }
  return own ? { en: own.description, pt: own.locales?.pt?.description ?? own.description, es: own.locales?.es?.description ?? own.description } : { en: option, pt: option, es: option };
}
// Ficha cujo endereço não sai da regra de maiúsculas (src/pages/RefySitePage/SiteCatalog.tsx: familySlug).
// Endereço da ficha pelo nome que ela mostra: o id interno de seis famílias é outro (EventTimeline é
// ActivityTimeline no site e mora em /componentes/activity-timeline).
const FAMILY_SLUGS = {
  QRCode: "qr-code", Matrix2x2: "matrix-2x2", EventTimeline: "activity-timeline", PropertyActionGroup: "decision-actions",
  PropertyCard: "content-card", PropertyMedia: "media-gallery", SwipeDeck: "decision-deck", VisitSchedulePicker: "schedule-picker",
};
// Prévia viva no site: a página do template ou a ficha do componente, onde a peça aparece funcionando.
function previewOf(option, index) {
  const template = (index.templates?.entries ?? []).find((e) => e.template.id === option)?.template;
  // A url do catálogo já traz o slug do template; sem ela, a lista, nunca o id (o endereço com id é 301).
  if (template) return template.url ?? "https://refy.design/templates";
  return `https://refy.design/componentes/${FAMILY_SLUGS[option] ?? option.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase()}`;
}
export function questionFor(region, options, index) {
  if (!options?.length) return { kind: "open", ask: Object.fromEntries(Object.entries(ASK.open).map(([l, f]) => [l, f(region)])), how: "Ask in the person's own language. Then call refy_translate again with their answer added to the description of this part." };
  return {
    kind: "choose",
    ask: Object.fromEntries(Object.entries(ASK.choose).map(([l, f]) => [l, f(region)])),
    choices: options.map((option) => ({ option, ...describeOption(option, options.filter((o) => o !== option), index), preview: previewOf(option, index), image: imageOf(option, index) })),
    how: "Show each choice as a preview the person can see (its image, or render both with the theme when you can, otherwise give the preview link) with one line of what it lets them do, in their language. Never show the family or template name. Map the pick back to its option.",
  };
}

/** Junta a leitura da regra com a da IA. */
export function mergeReadings(rule, reading, index, { observed = false } = {}) {
  const ids = new Set(index.families.map((f) => f.component.id));
  const templateIds = new Set((index.templates?.entries ?? []).map((e) => e.template.id));
  const aiRegions = Array.isArray(reading?.regions) ? reading.regions : [];
  const used = new Set();
  const merged = [];
  const pairs = aiRegions.map((ai) => {
    let best = -1, score = 0;
    rule.regions.forEach((r, i) => {
      if (used.has(i)) return;
      const s = Math.max(similarity(`${ai.name} ${ai.purpose}`, `${r.region} ${r.heading ?? ""}`), ai.family && r.refy.includes(ai.family) ? 1 : 0, ai.template && ai.template === r.template ? 1 : 0);
      if (s > score) { score = s; best = i; }
    });
    if (best >= 0 && score >= 0.34) used.add(best);
    return { ai, index: best >= 0 && score >= 0.34 ? best : -1 };
  });
  for (const { ai, index: at } of pairs) {
    const invented = (ai.family && !ids.has(ai.family)) || (ai.template && !templateIds.has(ai.template));
    const r = at >= 0 ? rule.regions[at] : null;
    if (invented) {
      const top = r ? null : searchCatalog(index, `${ai.name} ${ai.purpose}`, { limit: 1 }).results[0]?.id;
      merged.push({ region: ai.name, purpose: ai.purpose, agreement: "invented", refy: r?.refy ?? (top ? [top] : []), decision: r?.decision ?? "missing", why: `The AI named ${ai.family || ai.template}, which is not in Refy; ${r ? "the rule's reading stays" : top ? `the closest Refy family for the purpose is ${top}; treat it as a gap until confirmed` : "nothing in Refy matches; it is a gap"}.`, ...(r ? {} : { gap: `${ai.name}: ${ai.purpose}` }), rule: r ?? null, ai });
      continue;
    }
    if (!r) {
      // Só a IA viu esta região: a regra lê o propósito descrito e confere.
      const found = searchCatalog(index, `${ai.name} ${ai.purpose}`, { limit: 3 });
      const top = found.results[0]?.id;
      const agree = ai.template ? found.templates.some((t) => t.id === ai.template) : ai.family && (top === ai.family || found.results.slice(0, 3).some((x) => x.id === ai.family));
      merged.push(agree
        ? { region: ai.name, purpose: ai.purpose, agreement: "agree", refy: ai.template ? [] : [ai.family], template: ai.template, decision: ai.template ? "template" : "reuse", why: "Only the AI read this region, and the rule confirms its choice from the purpose.", ai }
        : { region: ai.name, purpose: ai.purpose, agreement: "doubt", refy: ai.family ? [ai.family] : top ? [top] : [], decision: "doubt", why: `Only the AI read this region. It chose ${ai.template ?? ai.family ?? "nothing"}; the rule reads the purpose as ${top ?? "nothing in Refy"}. Confirm with the person.`, options: [...new Set([ai.template, ai.family, top].filter(Boolean))], ai });
      continue;
    }
    const chosen = ai.template ?? ai.family;
    // Família da IA dentro do template da regra só concorda quando o pedido nomeou a tela. Template
    // achado por busca numa região ("fotos dos espaços" → página de produto) não ganha a concordância
    // só porque a galeria de fotos também está nele.
    const same = (ai.template && ai.template === r.template) || (ai.family && (r.refy.includes(ai.family) && (!r.template || r.named) || (r.named && (index.templates?.entries ?? []).find((e) => e.template.id === r.template)?.template.families.includes(ai.family))));
    // A IA deixou a peça vazia: fica a da regra, mesmo quando a regra também não tem (a região vira
    // pergunta aberta mais abaixo). Antes isso caía na divergência com duas opções vazias e quebrava.
    if (same || !chosen) {
      merged.push({ region: r.region, heading: r.heading, purpose: ai.purpose, agreement: chosen ? "agree" : "rule", refy: r.refy, template: r.template, decision: r.decision, why: chosen ? "Both readings chose the same piece." : "The AI left the family empty; the rule's choice stays.", rule: r, ai });
      continue;
    }
    // A regra se absteve (só casou palavra solta, ou nada): a peça é a da IA, sem virar dúvida.
    if (chosen && (r.decision === "unsure" || !r.refy.length)) {
      merged.push({ region: r.region, heading: r.heading, purpose: ai.purpose, agreement: "ai-fills", refy: ai.family ? [ai.family] : [], ...(ai.template ? { template: ai.template } : {}), decision: ai.template ? "template" : "reuse", why: `The rule found no piece it could defend here; the AI read it as ${chosen}.`, rule: r, ai });
      continue;
    }
    // Divergiram. Evidência observada (HTML) ou razão escrita no catálogo vence o palpite.
    // Busca de texto (inclusive o template achado por ela) não é evidência contra outra leitura:
    // vence só o que foi observado no HTML ou decidido por regra escrita (campo, moldura, tipo de página).
    // Campo e moldura vencem outra família; não vencem a leitura de que a tela inteira é um template
    // ("confirmar o celular" é a tela de verificação, não só o campo de telefone).
    const evidence = observed || (["field", "frame", "page-kind"].includes(r.basis) && !ai.template);
    if (evidence)
      merged.push({ region: r.region, heading: r.heading, purpose: ai.purpose, agreement: "rule-wins", refy: r.refy, template: r.template, decision: r.decision, why: `The rule read it from ${observed ? "the page's own markup and behavior" : r.basis === "field" ? "the field's contract" : "the kind of page"}; the AI's ${chosen} goes as the first alternative.`, alternatives: [chosen], rule: r, ai });
    else
      merged.push({ region: r.region, heading: r.heading, purpose: ai.purpose, agreement: "doubt", refy: [mainFamily(r.refy)], decision: "doubt", why: `Read two ways: the rule chose ${r.template ?? mainFamily(r.refy)}, the AI chose ${chosen}. Nothing written decides it: show both and let the person pick.`, options: [r.template ?? mainFamily(r.refy), chosen].filter(Boolean), rule: r, ai });
  }
  // Regiões que só a regra viu (moldura do site, rodapé) continuam.
  rule.regions.forEach((r, i) => {
    if (!used.has(i)) merged.splice(Math.min(i, merged.length), 0, { region: r.region, heading: r.heading, agreement: "rule", refy: r.refy, template: r.template, decision: r.decision, why: "Only the rule read this region." , rule: r });
  });
  const count = merged.reduce((acc, m) => ({ ...acc, [m.agreement]: (acc[m.agreement] ?? 0) + 1 }), {});
  // A montagem sai da regra, na ordem dela: a mesma intenção dá sempre a mesma montagem, por mais
  // que a IA nomeie ou corte as regiões de outro jeito em cada leitura. Fora o template (abaixo), a IA
  // muda a montagem só pelo que a pessoa confirmar: dúvida (duas opções) ou sugestão (região que só ela viu).
  // Onde a regra só achou a peça por busca de texto e a IA leu outra, a montagem leva a da IA e a
  // dúvida continua com as duas: nas rodadas do Haiku a peça da regra por busca (template de hospedagem
  // para app de receitas, de loja para fotos de coworking) ia para a montagem e a IA a descartava.
  const byText = (m) => m.agreement === "doubt" && m.rule && ["search", "catalog-reason", "template"].includes(m.rule.basis) && (m.ai?.template || m.ai?.family);
  const filled = new Map(merged.filter((m) => m.agreement === "ai-fills" || byText(m)).map((m) => [m.rule, m.agreement === "ai-fills" ? m : { ...m, refy: m.ai.family ? [m.ai.family] : [], template: m.ai.template, decision: m.ai.template ? "template" : "reuse" }]));
  let assembly = rule.regions.map((r) => {
    const m = filled.get(r);
    if (m) {
      const families = m.template ? (index.templates?.entries ?? []).find((e) => e.template.id === m.template)?.template.families ?? [] : m.refy;
      return { region: r.region, ...(m.template ? { template: m.template } : {}), refy: families, decision: m.decision, from: "ai" };
    }
    return { region: r.region, ...(r.template ? { template: r.template } : {}), refy: r.refy, decision: r.decision, ...(r.optional ? { optional: true } : {}) };
  });
  // A tela inteira é a escolha mais estável da IA: quando ela lê um template que a regra não tinha,
  // ele entra no lugar do que a regra só achou por busca de texto. Fica o que tem evidência escrita
  // (moldura, campo, tipo de página) ou observada no HTML.
  const aiTemplate = aiRegions.map((a) => a.template).find((t) => t && templateIds.has(t));
  let taken = null;
  if (aiTemplate && !observed && !rule.regions.some((r) => r.template === aiTemplate)) {
    const kept = (basis) => rule.regions.filter((r) => r.basis === basis).map((r) => ({ region: r.region, ...(r.template ? { template: r.template } : {}), refy: r.refy, decision: r.decision }));
    const entry = (index.templates?.entries ?? []).find((e) => e.template.id === aiTemplate)?.template;
    taken = aiTemplate;
    assembly = [...kept("frame"), { region: entry?.title ?? aiTemplate, template: aiTemplate, refy: entry?.families ?? [], decision: "template", from: "ai" }, ...kept("page-kind"), ...kept("field")];
  }
  const doubts = merged.filter((m) => m.agreement === "doubt" && m.rule && !(taken && m.options?.includes(taken))).map((m) => ({ region: m.region, options: m.options, why: m.why, question: questionFor(m.region, m.options, index) }));
  // Nenhuma das duas leituras achou peça para a região: perguntar o que a pessoa faz ali, em vez de chutar.
  for (const r of assembly) if (!r.template && !r.refy.length && !doubts.some((d) => d.region === r.region)) doubts.push({ region: r.region, options: [], why: "Neither reading found a Refy piece for this part.", question: questionFor(r.region, [], index) });
  const suggestions = merged.filter((m) => !m.rule && m.agreement !== "rule" && !(taken && (m.template ?? m.ai?.template) === taken)).map((m) => ({ region: m.region, purpose: m.purpose, ...((m.template ?? m.ai?.template) ? { template: m.template ?? m.ai.template } : {}), refy: m.refy, confirmed: m.agreement === "agree", why: m.why }));
  return {
    screen: reading?.screen ?? null,
    agreement: count,
    assembly,
    tree: ["Page", ...assembly.map((m, i) => `${i === assembly.length - 1 ? "└─" : "├─"} ${m.region}: ${m.template ? `template ${m.template}` : m.refy.join(" + ")}`)].join("\n"),
    doubts,
    suggestions,
    regions: merged,
  };
}

function result({ source, regions, templates, best, notes }) {
  const families = familiesUsed(regions);
  const decisions = regions.reduce((acc, r) => ({ ...acc, [r.decision]: (acc[r.decision] ?? 0) + 1 }), {});
  return {
    source,
    summary: { regions: regions.length, decisions, families },
    regions,
    templates,
    ...(best ? { startFrom: { template: best.id, why: `It already uses ${best.sharedFamilies?.length ?? 0} of the families this screen needs. Read it with refy_template and change what differs.` } } : {}),
    gaps: gapsOf(regions),
    tree: treeOf(regions, best?.id),
    method: LADDER,
    ...(notes.length ? { notes } : {}),
    next: "Show the person the regions and gaps first. Then read each family with refy_component (and the template with refy_template), write the screen, and check it with refy_validate.",
  };
}
