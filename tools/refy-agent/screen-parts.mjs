// As partes da tela, para a pessoa ver antes de a tela ser montada.
// Duas saídas com o mesmo conteúdo: `show`, um bloco markdown que qualquer conversa desenha (lista
// numerada com o link da prévia de cada peça), e o app `ui://refy/screen-parts.html` (MCP Apps), que o
// Claude e o ChatGPT desenham dentro da conversa como um rascunho da tela, de cima para baixo.

// Forma de cada parte. A ordem importa: a primeira regra que casa ganha. Casa pelo nome da família
// escolhida e, quando a família não está decidida, pelas palavras da própria pessoa.
const KINDS = [
  { kind: "menu", family: /^(SiteHeader|Topbar|AppShell|Sidebar|NavBar|BottomNav|BottomNavigation)$/, words: /\b(menu|cabecalho|header|navegacao|encabezado|nav)\b/, label: { pt: "menu", en: "menu", es: "menú" } },
  { kind: "footer", family: /^SiteFooter$/, words: /\b(rodape|footer|pie)\b/, label: { pt: "rodapé", en: "footer", es: "pie de página" } },
  { kind: "hero", family: /^Hero$/, words: /\b(hero|banner|abertura|destaque principal)\b/, label: { pt: "faixa de abertura com título e botão", en: "opening band with title and button", es: "franja de apertura con título y botón" } },
  { kind: "quotes", family: /^(Quote|QuoteCard|Testimonial\w*|Reviews?|RatingSummary)$/, words: /\b(depoimento|depoimentos|testemunho|avaliacao|avaliacoes|review|reviews|testimonial|testimonials|testimonio|testimonios|opiniones|resenas)\b/, label: { pt: "cartões com a fala de cada pessoa", en: "cards with each person's words", es: "tarjetas con la frase de cada persona" } },
  { kind: "plans", family: /^(PlanCard|Pricing\w*)$/, words: /\b(plano|planos|preco|precos|pricing|plans?|planes|precios|mensalidade)\b/, label: { pt: "cartões de plano lado a lado", en: "plan cards side by side", es: "tarjetas de plan lado a lado" } },
  { kind: "faq", family: /^(Accordion|Faq\w*)$/, words: /\b(faq|duvidas|perguntas frequentes|preguntas frecuentes|questions)\b/, label: { pt: "perguntas que abrem a resposta", en: "questions that open the answer", es: "preguntas que abren la respuesta" } },
  { kind: "people", family: /^(PersonCell|Avatar|AvatarGroup|PresenceAvatars|EntityCard|ProfileCard)$/, words: /\b(professor|professores|equipe|time|team|instrutor|instrutores|treinador|equipo|profesores|autores)\b/, label: { pt: "foto e nome de cada pessoa", en: "photo and name of each person", es: "foto y nombre de cada persona" } },
  { kind: "stats", family: /^(Stat|StatGroup|UsageMeter|ProgressBar|Metric\w*|Kpi\w*)$/, words: /\b(vendas|total|saldo|receita|faturamento|resumo|metricas|kpi|sales|revenue|balance|summary|ventas|ingresos)\b/, label: { pt: "números grandes", en: "big numbers", es: "números grandes" } },
  { kind: "chart", family: /(Chart|Sparkline|Heatmap)$/, words: /\b(grafico|graficos|chart|charts|evolucao|tendencia|grafica)\b/, label: { pt: "gráfico", en: "chart", es: "gráfico" } },
  { kind: "tabs", family: /^(Tabs|Segmented|SectionTabs|ToggleGroup)$/, words: /\b(aba|abas|tab|tabs|pestana|pestanas|minhas|meus|mis)\b/, label: { pt: "abas", en: "tabs", es: "pestañas" } },
  { kind: "days", family: /^(DatePicker|Calendar|DateStrip|WeekPicker|Agenda|VisitSchedulePicker|SchedulePicker)$/, words: /\b(dia|dias|data|datas|semana|calendario|agenda|horario|horarios|day|days|date|week|fecha|semana)\b/, label: { pt: "seletor de dia", en: "day picker", es: "selector de día" } },
  { kind: "table", family: /^(Table|DataGrid|VirtualList|KeyValueList|SortableList|OverflowList|List|Feed|Timeline|Inbox\w*)$/, words: /\b(lista|tabela|pedidos|historico|extrato|registros|list|table|orders|history|tabla|pedidos)\b/, label: { pt: "lista em linhas", en: "list in rows", es: "lista en filas" } },
  { kind: "form", family: /(Input|Field|Select|Combobox|Picker|Checkbox|Radio|Switch|Form|Stepper|Wizard|Checkout|PaymentCardInput)$/, words: /\b(formulario|inscricao|cadastro|contato|matricula|pagamento|login|entrar|form|signup|contact|payment|registro|contacto|pago)\b/, label: { pt: "formulário com campos e botão", en: "form with fields and button", es: "formulario con campos y botón" } },
  { kind: "alert", family: /^(Alert|Banner|Callout|Toast|Snackbar|InlineAlert)$/, words: /\b(aviso|alerta|estoque baixo|alert|warning|low stock|advertencia)\b/, label: { pt: "aviso em destaque", en: "highlighted notice", es: "aviso destacado" } },
  { kind: "media", family: /^(Image|Gallery|Carousel|Coverflow|Masonry|Video\w*|Map\w*|GeoMap)$/, words: /\b(galeria|fotos|imagens|video|mapa|gallery|photos|images|map|galeria|imagenes)\b/, label: { pt: "imagens", en: "images", es: "imágenes" } },
  { kind: "cards", family: /(Card|Grid)$/, words: /\b(cursos|produtos|servicos|aulas|cards|cartoes|courses|products|services|cursos|productos|servicios)\b/, label: { pt: "cartões lado a lado", en: "cards side by side", es: "tarjetas lado a lado" } },
];
const BLOCK = { kind: "block", label: { pt: "bloco de texto", en: "text block", es: "bloque de texto" } };
const FRAME_NAMES = {
  SiteHeader: { pt: "Cabeçalho", en: "Header", es: "Encabezado" },
  Topbar: { pt: "Barra do topo", en: "Top bar", es: "Barra superior" },
  AppShell: { pt: "Menu do app", en: "App menu", es: "Menú de la app" },
  Sidebar: { pt: "Menu lateral", en: "Side menu", es: "Menú lateral" },
  Hero: { pt: "Abertura", en: "Opening", es: "Apertura" },
  SiteFooter: { pt: "Rodapé", en: "Footer", es: "Pie de página" },
};
const plain = (text) => String(text).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const capital = (text) => text.charAt(0).toLocaleUpperCase("pt-BR") + text.slice(1);
const SURE = new Set(["reuse", "extend", "template", "compose"]);
// Peças de arrumação: não dizem o que a parte é, então nem a forma nem a prévia saem delas.
const GENERIC = /^(Section|SectionHeader|Prose|Stack|Box|Container|Columns|Inline|Divider)$/;

export function kindOf(family, words) {
  if (family) for (const k of KINDS) if (k.family.test(family)) return k;
  const text = plain(words ?? "");
  for (const k of KINDS) if (k.words.test(text)) return k;
  return BLOCK;
}

/** Imagem da vitrine da peça, publicada pelo site em /previews/ (scripts/site-previews.mjs). */
export function imageOf(piece, index) {
  if (!piece) return undefined;
  const template = (index?.templates?.entries ?? []).some((e) => e.template.id === piece);
  return template ? `https://refy.design/previews/templates/${piece}.webp` : `https://refy.design/previews/${piece.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase()}.webp`;
}

// Ficha cujo endereço não sai da regra de maiúsculas (src/pages/RefySitePage/SiteCatalog.tsx: familySlug).
// Endereço da ficha pelo nome que ela mostra: o id interno de seis famílias é outro (EventTimeline é
// ActivityTimeline no site e mora em /componentes/activity-timeline).
const FAMILY_SLUGS = {
  QRCode: "qr-code", Matrix2x2: "matrix-2x2", EventTimeline: "activity-timeline", PropertyActionGroup: "decision-actions",
  PropertyCard: "content-card", PropertyMedia: "media-gallery", SwipeDeck: "decision-deck", VisitSchedulePicker: "schedule-picker",
};
function previewOf(piece, index) {
  if (!piece) return undefined;
  const template = (index?.templates?.entries ?? []).find((e) => e.template.id === piece)?.template;
  // A url do catálogo já traz o slug do template; sem ela, a lista, nunca o id (o endereço com id é 301).
  if (template) return template.url ?? "https://refy.design/templates";
  return `https://refy.design/componentes/${FAMILY_SLUGS[piece] ?? piece.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase()}`;
}

/** Regiões (da regra ou da montagem) → partes em palavras da pessoa, na ordem da tela. */
// Antes da leitura da IA, a peça da regra só vale para moldura, campo e template: nas outras partes ela
// casou palavras (cursos virava cartão de imóvel) e a prévia mostraria a peça errada.
export function partsOf(regions, index, { ruleOnly = false } = {}) {
  const parts = [];
  for (const region of regions ?? []) {
    const family = (region.refy ?? []).find((f) => !GENERIC.test(f));
    const sure = SURE.has(region.decision) && family && (!ruleOnly || ["frame", "page-kind", "field", "template"].includes(region.basis) || region.region === "frame");
    const frame = region.region === "frame" || region.basis === "frame";
    // A moldura de app vem em três peças (AppShell, Sidebar, Topbar); para a pessoa é um menu só.
    if (frame && /^(Sidebar|Topbar)$/.test(family) && parts.some((p) => p.kind === "menu")) continue;
    const kind = kindOf(sure ? family : undefined, frame ? family : region.region);
    const name = frame ? (FRAME_NAMES[family] ?? { pt: family, en: family, es: family }) : Object.fromEntries(["pt", "en", "es"].map((l) => [l, capital(String(region.region).replace(/[.\s]+$/, ""))]));
    const piece = region.template ?? (sure ? family : undefined);
    parts.push({ name, kind: kind.kind, shape: kind.label, ...(piece ? { piece, preview: previewOf(piece, index), image: imageOf(piece, index) } : {}), ...(region.optional ? { optional: true } : {}) });
  }
  // Abertura e rodapé de site vêm da moldura e ficam nas pontas, como na tela.
  const order = (p) => (p.kind === "menu" ? 0 : p.kind === "hero" ? 1 : p.kind === "footer" ? 3 : 2);
  return parts.map((p, i) => [p, i]).sort((a, b) => order(a[0]) - order(b[0]) || a[1] - b[1]).map(([p]) => p);
}

const SEE = { pt: "ver", en: "see", es: "ver" };
const IF_NO_MENU = { pt: "se a tela não estiver num app que já tem menu", en: "unless the screen sits in an app that already has one", es: "si la pantalla no está en una app que ya tiene menú" };
const TITLE = { pt: "Partes da tela, de cima para baixo", en: "Parts of the screen, top to bottom", es: "Partes de la pantalla, de arriba abajo" };

/** Bloco markdown: título, lista numerada (parte, forma, link da prévia) e a pergunta. */
export function partsMarkdown(parts, locale, question) {
  const lines = parts.map((p, i) => {
    const extra = p.optional ? ` (${IF_NO_MENU[locale]})` : "";
    const see = p.preview ? ` · [${SEE[locale]}](${p.preview})` : "";
    return `${i + 1}. **${p.name[locale]}**: ${p.shape[locale]}${extra}${see}`;
  });
  return [`**${TITLE[locale]}**`, "", ...lines, ...(question ? ["", question] : [])].join("\n");
}

export const PARTS_APP_URI = "ui://refy/screen-parts.html";
export const PARTS_APP_MIME = "text/html;profile=mcp-app";

// O app: um rascunho da tela com uma faixa por parte, desenhada pela forma (menu, cartões, lista,
// formulário...). Sem rede, sem fonte externa: tudo vem do resultado da ferramenta.
export const PARTS_APP_HTML = `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Refy</title>
<style>
:root{color-scheme:light dark;--bg:var(--color-background-primary,light-dark(#fff,#171717));--fg:var(--color-text-primary,light-dark(#1d1d1f,#f2f2f2));--muted:var(--color-text-secondary,light-dark(#6b6b70,#a1a1a6));--line:var(--color-border-primary,light-dark(#e2e2e6,#333));--ink:light-dark(#d9d9df,#3a3a3e);--soft:light-dark(#f3f3f6,#222224);--accent:light-dark(#3355ff,#8aa0ff)}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:14px/1.4 var(--font-sans,system-ui,-apple-system,"Segoe UI",sans-serif)}
main{padding:12px;display:flex;flex-direction:column;gap:8px}
h1{font-size:13px;font-weight:600;color:var(--muted);margin:0 0 2px}
.part{display:grid;grid-template-columns:28px 1fr minmax(120px,42%);gap:10px;align-items:center;border:1px solid var(--line);border-radius:10px;padding:10px}
.n{width:24px;height:24px;border-radius:50%;background:var(--soft);display:grid;place-items:center;font-size:12px;font-weight:600;color:var(--muted)}
.name{font-weight:600}.shape{color:var(--muted);font-size:12px}.opt{font-size:11px;color:var(--muted)}
a{color:var(--accent);font-size:12px;text-decoration:none}a:hover{text-decoration:underline}
.sk{height:54px;border-radius:6px;background:var(--soft);padding:6px;display:flex;gap:4px}
.sk i{display:block;background:var(--ink);border-radius:3px}
.col{flex-direction:column}.row{flex-direction:row}
.empty{color:var(--muted);padding:12px}
.shot{border-radius:6px;overflow:hidden;border:1px solid var(--line);background:#fff;max-height:120px}.shot img{display:block;width:100%;height:auto}
@media (max-width:420px){.part{grid-template-columns:24px 1fr}.sk,.shot{grid-column:2}}
</style></head>
<body><main id="root"><p class="empty">…</p></main>
<script>
const LOC = (navigator.language||"pt").slice(0,2);
let locale = ["pt","en","es"].includes(LOC) ? LOC : "en";
const T = { pt:["Partes da tela, de cima para baixo","ver prévia","se a tela não estiver num app que já tem menu"], en:["Parts of the screen, top to bottom","see preview","unless the screen sits in an app that already has one"], es:["Partes de la pantalla, de arriba abajo","ver vista previa","si la pantalla no está en una app que ya tiene menú"] };
const bars = (spec) => spec.map(([w,h,extra]) => '<i style="width:'+w+';height:'+h+(extra||"")+'"></i>').join("");
const SK = {
  menu: ['row', bars([["18%","10px"],["8%","6px;margin-left:auto"],["8%","6px"],["8%","6px"],["14%","12px"]])],
  footer: ['row', bars([["22%","70%"],["22%","70%"],["22%","70%"],["22%","70%"]])],
  hero: ['col', bars([["70%","12px"],["50%","7px"],["24%","12px;margin-top:4px"]])],
  quotes: ['row', bars([["32%","100%"],["32%","100%"],["32%","100%"]])],
  plans: ['row', bars([["31%","100%"],["31%","100%;outline:2px solid var(--accent)"],["31%","100%"]])],
  faq: ['col', bars([["100%","9px"],["100%","9px"],["100%","9px"],["100%","9px"]])],
  people: ['row', bars([["16%","70%;border-radius:50%"],["16%","70%;border-radius:50%"],["16%","70%;border-radius:50%"],["16%","70%;border-radius:50%"]])],
  stats: ['row', bars([["31%","100%"],["31%","100%"],["31%","100%"]])],
  chart: ['row', bars([["10%","40%;margin-top:auto"],["10%","70%;margin-top:auto"],["10%","55%;margin-top:auto"],["10%","90%;margin-top:auto"],["10%","65%;margin-top:auto"],["10%","80%;margin-top:auto"]])],
  tabs: ['col', bars([["60%","10px"],["100%","24px"]])],
  days: ['row', bars([["12%","100%"],["12%","100%;outline:2px solid var(--accent)"],["12%","100%"],["12%","100%"],["12%","100%"],["12%","100%"],["12%","100%"]])],
  table: ['col', bars([["100%","8px"],["100%","8px"],["100%","8px"],["100%","8px"]])],
  form: ['col', bars([["100%","10px"],["100%","10px"],["30%","12px;margin-left:auto"]])],
  alert: ['row', bars([["100%","70%;margin:auto 0;outline:2px solid var(--accent)"]])],
  media: ['row', bars([["48%","100%"],["48%","100%"]])],
  cards: ['row', bars([["31%","100%"],["31%","100%"],["31%","100%"]])],
  block: ['col', bars([["80%","8px"],["100%","6px"],["90%","6px"]])],
};
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function partsFrom(result) {
  const s = result && (result.structuredContent || (() => { try { return JSON.parse(result.content?.[0]?.text || "{}"); } catch { return {}; } })());
  return s?.firstQuestion?.parts || s?.parts || s?.translation?.firstQuestion?.parts || [];
}
function render(parts) {
  const root = document.getElementById("root");
  if (!parts.length) { root.innerHTML = ""; size(); return; }
  const t = T[locale];
  root.innerHTML = '<h1>' + esc(t[0]) + '</h1>' + parts.map((p, i) => {
    const [dir, inner] = SK[p.kind] || SK.block;
    return '<div class="part"><span class="n">' + (i + 1) + '</span><div><div class="name">' + esc(p.name?.[locale] ?? p.name?.en) + '</div><div class="shape">' + esc(p.shape?.[locale] ?? "") + '</div>'
      + (p.optional ? '<div class="opt">' + esc(t[2]) + '</div>' : "")
      + (p.preview ? '<a href="' + esc(p.preview) + '" data-open="' + esc(p.preview) + '">' + esc(t[1]) + '</a>' : "")
      + '</div>' + (p.image ? '<div class="shot"><img src="' + esc(p.image) + '" alt="" data-kind="' + esc(p.kind) + '"></div>' : '<div class="sk ' + dir + '" aria-hidden="true">' + inner + '</div>') + '</div>';
  }).join("");
  // Peça sem imagem publicada (família nova antes do próximo site) volta para o desenho da forma.
  root.querySelectorAll("img[data-kind]").forEach((img) => {
    img.addEventListener("load", size);
    img.addEventListener("error", () => { const [d, i] = SK[img.dataset.kind] || SK.block; img.parentNode.outerHTML = '<div class="sk ' + d + '" aria-hidden="true">' + i + '</div>'; size(); });
  });
  size();
}
let id = 0; const waiting = new Map();
function send(method, params) { const msg = { jsonrpc: "2.0", id: ++id, method, params }; parent.postMessage(msg, "*"); return new Promise((ok) => waiting.set(msg.id, ok)); }
function notify(method, params) { parent.postMessage({ jsonrpc: "2.0", method, params }, "*"); }
function size() { requestAnimationFrame(() => notify("ui/notifications/size-changed", { width: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight })); }
document.addEventListener("click", (e) => { const a = e.target.closest("a[data-open]"); if (!a) return; e.preventDefault(); send("ui/open-link", { url: a.dataset.open }); });
window.addEventListener("message", (e) => {
  const m = e.data; if (!m || m.jsonrpc !== "2.0") return;
  if (m.id && waiting.has(m.id)) { waiting.get(m.id)(m.result); waiting.delete(m.id); return; }
  if (m.method === "ui/notifications/tool-result") render(partsFrom(m.params));
  if (m.method === "ui/notifications/host-context-changed" && m.params?.locale) { const l = m.params.locale.slice(0,2); if (T[l]) locale = l; }
});
send("ui/initialize", { appCapabilities: { availableDisplayModes: ["inline"] }, clientInfo: { name: "refy-screen-parts", version: "1" }, protocolVersion: "2026-01-26" }).then((r) => {
  const l = r?.hostContext?.locale?.slice(0,2); if (T[l]) locale = l;
  notify("ui/notifications/initialized", {});
});
new ResizeObserver(size).observe(document.body);
</script></body></html>`;
