import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { chromium } from "playwright";
import { bundleHarness } from "./bundle.mjs";

const v = (component) => component;
let browser;
let page;
const pageErrors = [];

before(async () => {
  const { js, css } = await bundleHarness();
  browser = await chromium.launch();
  page = await browser.newPage();
  page.on("pageerror", (error) => pageErrors.push(String(error)));
  await page.setContent(`<!doctype html><html><head><style>${css}</style></head><body></body></html>`);
  await page.addScriptTag({ content: js, type: "module" });
  await page.waitForFunction(() => typeof window.a2uiRender === "function");
});
after(async () => browser?.close());

const render = (components, dataModel = {}) =>
  page.evaluate(([c, d]) => window.a2uiRender(c, d), [components, dataModel]);

const BASIC = ["Button", "Card", "CheckBox", "ChoicePicker", "Column", "Divider", "Image", "List", "Row", "Slider", "Text", "TextField"];
const CURATED = [
  "NumberInput", "TreeView", "BulkActionBar", "Masonry",
  "Truncate", "PasswordInput", "TimePicker", "TagsInput", "QRCode", "Reactions", "Mentions", "Calendar", "FilterBar",
  "CompareSlider", "VariantPicker", "Countdown", "UptimeBar", "Gantt", "DiffView", "SeatMap",
  "InlineEdit", "SortableList", "EmojiPicker", "OverflowList",
  "WeekCalendar", "GuestPicker", "DataGrid", "PropertyPicker", "LogViewer", "KeyValueEditor", "PresenceAvatars",
  "Stat", "LineChart", "AreaChart", "BarChart", "DonutChart", "Sparkline", "Avatar", "GeoAreaPicker",
  "Rating", "KeyValueList", "EntityCard", "ProgressBar", "Table", "DeliveryTracker", "ImageGallery", "InstallmentPicker", "ReferenceRange",
  "Ticket", "Drawer",
  "Badge", "Callout", "EmptyState", "PageHeader", "Segmented", "Tabs", "Accordion", "ActivityItem",
  "Video", "ScoreGauge", "AvatarGroup", "Switch", "Item", "Carousel", "Questionnaire",
];

test("catálogo tem id próprio, protocolo 1.0 e as 77 peças", async () => {
  const catalog = await page.evaluate(() => window.a2uiCatalog);
  assert.equal(catalog.id, "https://refy.design/a2ui/v1");
  assert.equal(catalog.protocolVersion, "1.0");
  assert.deepEqual(catalog.components.sort(), [...BASIC, ...CURATED].sort());
});

const cases = [
  ["Text (título)", [v({ id: "root", component: "Text", text: "## Olá" })], /<h3 class="ra-heading"[^>]*>Olá<\/h3>/],
  ["Text (legenda)", [v({ id: "root", component: "Text", text: "nota", variant: "caption" })], /<p class="ra-caption"[^>]*>nota<\/p>/],
  ["Image", [v({ id: "root", component: "Image", url: "/f.webp", description: "Foto", variant: "header" })], /<img class="ra-image ra-image-header" alt="Foto" src="\/f.webp" style="object-fit: cover;">/],
  ["Row", [v({ id: "root", component: "Row", justify: "end", children: ["a"] }), v({ id: "a", component: "Text", text: "x" })], /class="ra-row" style="justify-content: flex-end; align-items: center;"><div class="ra-slot">/],
  ["Column", [v({ id: "root", component: "Column", children: ["a"] }), v({ id: "a", component: "Text", text: "x" })], /class="ra-column" style="justify-content: flex-start; align-items: stretch;"/],
  ["List", [v({ id: "root", component: "List", direction: "horizontal", children: ["a"] }), v({ id: "a", component: "Text", text: "x" })], /role="list" class="ra-row"/],
  ["Card", [v({ id: "root", component: "Card", child: "a" }), v({ id: "a", component: "Text", text: "dentro" })], /class="[^"]*card[^"]*"[^>]*>.*dentro/is],
  ["Divider", [v({ id: "root", component: "Divider", axis: "vertical" })], /vertical/],
  ["Button", [v({ id: "root", component: "Button", variant: "primary", child: "t", action: { event: { name: "ok" } } }), v({ id: "t", component: "Text", text: "Agendar" })], /<button[^>]*>.*Agendar.*<\/button>/s],
  ["TextField", [v({ id: "root", component: "TextField", label: "Seu nome", value: { "@path": "/nome" } })], /Seu nome.*<input[^>]*type="text"/s],
  ["CheckBox", [v({ id: "root", component: "CheckBox", label: "Me avise", value: true })], /type="checkbox".*Me avise/s],
  ["ChoicePicker", [v({ id: "root", component: "ChoicePicker", label: "Dia", displayStyle: "chips", variant: "mutuallyExclusive", options: [{ label: "Qui 13", value: "q" }], value: [] })], /Dia.*Qui 13/s],
  ["Slider", [v({ id: "root", component: "Slider", label: "Quartos", min: 1, max: 5, value: 2 })], /Quartos.*role="slider"[^>]*aria-valuemin="1" aria-valuemax="5" aria-valuenow="2"/s],
  // Famílias da curadoria (lotes 1 a 4).
  ["NumberInput", [v({ id: "root", component: "NumberInput", label: "Hóspedes", value: 2, min: 1, max: 6 })], /Hóspedes.*<input[^>]*value="2"/s],
  ["TreeView", [v({ id: "root", component: "TreeView", label: "Arquivos", items: [{ id: "src", label: "src", children: [{ id: "app", label: "app.tsx" }] }] })], /role="tree"[^>]*aria-label="Arquivos".*src/s],
  ["BulkActionBar", [v({ id: "root", component: "BulkActionBar", count: 3, actions: [{ id: "arquivar", label: "Arquivar", action: { event: { name: "arquivar" } } }], clear: { event: { name: "limpar" } } })], /3.*Arquivar/s],
  ["Masonry", [v({ id: "root", component: "Masonry", label: "Fotos", children: ["a", "b"] }), v({ id: "a", component: "Text", text: "um" }), v({ id: "b", component: "Text", text: "dois" })], /aria-label="Fotos".*um.*dois/s],
  ["Truncate", [v({ id: "root", component: "Truncate", text: "Texto longo do anúncio", lines: 2 })], /Texto longo do anúncio/],
  ["PasswordInput", [v({ id: "root", component: "PasswordInput", label: "Senha", value: "x", showStrength: true })], /Senha.*type="password"/s],
  ["TimePicker", [v({ id: "root", component: "TimePicker", label: "Horário", value: "14:30" })], /Horário/],
  ["TagsInput", [v({ id: "root", component: "TagsInput", label: "Etiquetas", value: ["praia", "pet"] })], /Etiquetas.*praia.*pet/s],
  ["QRCode", [v({ id: "root", component: "QRCode", value: "https://refy.design", label: "Link do site", caption: "Aponte a câmera" })], /<svg[^>]*>.*Aponte a câmera/s],
  ["Reactions", [v({ id: "root", component: "Reactions", value: [{ emoji: "🎉", count: 2 }] })], /🎉.*2/s],
  ["Mentions", [v({ id: "root", component: "Mentions", label: "Comentário", value: "oi @", options: [{ id: "ana", label: "Ana" }] })], /Comentário.*<textarea/s],
  ["Calendar", [v({ id: "root", component: "Calendar", value: "2026-12-24", days: { "2026-12-24": { text: "R$ 320", tone: "positive" } } })], /R\$ 320/],
  ["FilterBar", [v({ id: "root", component: "FilterBar", label: "Filtros", filters: [{ id: "pet", label: "Aceita pet" }], value: ["pet"] })], /Aceita pet/],
  ["CompareSlider", [v({ id: "root", component: "CompareSlider", beforeUrl: "/a.webp", afterUrl: "/b.webp", beforeDescription: "Sala antes", afterDescription: "Sala depois" })], /alt="Sala antes".*alt="Sala depois".*role="slider"|role="slider".*alt="Sala antes"/s],
  ["VariantPicker", [v({ id: "root", component: "VariantPicker", label: "Tamanho", options: [{ value: "p", label: "P" }, { value: "m", label: "M", unavailable: true }], value: "p" })], /Tamanho.*P.*M/s],
  ["Countdown", [v({ id: "root", component: "Countdown", to: "2099-01-01T00:00:00Z", label: "Oferta termina em" })], /Oferta termina em/],
  ["UptimeBar", [v({ id: "root", component: "UptimeBar", label: "API", days: [{ date: "2026-12-19", status: "operational" }, { date: "2026-12-20", status: "degraded" }], range: 2 })], /API/],
  ["Gantt", [v({ id: "root", component: "Gantt", label: "Obra", items: [{ id: "f", label: "Fundação", start: "2026-01-05", end: "2026-02-10" }] })], /Fundação/],
  ["DiffView", [v({ id: "root", component: "DiffView", oldText: "preço 100", newText: "preço 120", filename: "tabela.txt" })], /tabela\.txt.*120/s],
  ["SeatMap", [v({ id: "root", component: "SeatMap", label: "Assentos", rows: [{ label: "1", seats: [{ id: "1A", label: "1A" }, null, { id: "1B", label: "1B", status: "occupied" }] }], value: [] })], /1A.*1B/s],
  ["InlineEdit", [v({ id: "root", component: "InlineEdit", label: "Título", value: "Casa na praia" })], /Casa na praia/],
  ["SortableList", [v({ id: "root", component: "SortableList", label: "Prioridades", items: [{ id: "a", label: "Pintura" }, { id: "b", label: "Telhado" }] })], /Pintura.*Telhado/s],
  ["EmojiPicker", [v({ id: "root", component: "EmojiPicker", label: "Emoji" })], /Emoji/],
  ["OverflowList", [v({ id: "root", component: "OverflowList", label: "Ações", items: [{ id: "a", label: "Editar" }, { id: "b", label: "Duplicar" }] })], /Editar.*Duplicar/s],
  // Lote 6.
  ["WeekCalendar", [v({ id: "root", component: "WeekCalendar", label: "Agenda", weekStart: "2027-01-11", dayCount: 5, showNow: false, events: [{ id: "v", title: "Visita ao apartamento", start: "2027-01-12T09:00", end: "2027-01-12T10:00" }] })], /aria-label="Agenda".*Visita ao apartamento/s],
  ["GuestPicker", [v({ id: "root", component: "GuestPicker", label: "Quem vai", value: { adults: 2, children: 1 } })], /Quem vai.*<button/s],
  ["DataGrid", [v({ id: "root", component: "DataGrid", label: "Estoque", columns: [{ key: "nome", header: "Produto" }, { key: "qtd", header: "Qtd", type: "number" }], rows: [{ id: "1", nome: "Cadeira", qtd: 4 }] })], /role="grid"[^>]*aria-label="Estoque".*Produto.*Cadeira/s],
  ["PropertyPicker", [v({ id: "root", component: "PropertyPicker", label: "Tarefa", properties: [{ id: "status", type: "status", label: "Status", options: [{ value: "doing", label: "Em andamento", tone: "info" }] }], value: { status: "doing" } })], /Em andamento/],
  ["LogViewer", [v({ id: "root", component: "LogViewer", label: "Log do build", lines: ["npm ci", "ERROR falhou o teste"] })], /Log do build.*falhou o teste/s],
  ["KeyValueEditor", [v({ id: "root", component: "KeyValueEditor", label: "Variáveis", value: [{ key: "API_URL", value: "https://api.exemplo.com", secret: false }] })], /Variáveis.*API_URL/s],
  ["PresenceAvatars", [v({ id: "root", component: "PresenceAvatars", people: [{ id: "ana", name: "Ana Souza" }, { id: "bia", name: "Bia Lima", status: "away" }] })], /Ana Souza|AS/],
  // Peças que já existiam no Refy.
  ["Stat", [v({ id: "root", component: "Stat", label: "Saldo", value: "R$ 3.700", delta: { value: "+12%", trend: "up" }, chart: "s" }), v({ id: "s", component: "Sparkline", data: [1, 3, 2, 5], label: "Saldo subindo" })], /Saldo.*R\$ 3\.700.*\+12%.*<svg/s],
  ["LineChart", [v({ id: "root", component: "LineChart", title: "Vendas", data: [120, 180, 150], xLabels: ["jan", "fev", "mar"], format: { style: "currency", currency: "BRL" }, label: "Vendas sobem em fevereiro" })], /Vendas.*<svg/s],
  ["AreaChart", [v({ id: "root", component: "AreaChart", title: "Acessos", series: [{ name: "Web", data: [3, 5, 4] }, { name: "App", data: [2, 2, 6] }], stacked: true, label: "Acessos por canal" })], /Acessos.*<svg/s],
  ["BarChart", [v({ id: "root", component: "BarChart", title: "Gastos", items: [{ label: "Mercado", value: 820 }, { label: "Transporte", value: 240 }], format: { style: "currency", currency: "BRL" }, label: "Mercado é o maior gasto" })], /Mercado.*R\$\s?820/s],
  ["DonutChart", [v({ id: "root", component: "DonutChart", value: 72, centerLabel: "72%", label: "72% da meta" })], /72%/],
  ["Sparkline", [v({ id: "root", component: "Sparkline", data: [1, 4, 2, 6], label: "Alta na semana" })], /<svg[^>]*>|Alta na semana/],
  ["Avatar", [v({ id: "root", component: "Avatar", initials: "AS", alt: "Ana Souza" })], /AS/],
  ["GeoAreaPicker", [v({ id: "root", component: "GeoAreaPicker", baseId: "centro", radius: 2, neighborhoods: [{ id: "centro", label: "Centro", distance: 0 }, { id: "lago", label: "Lago Azul", distance: 1.4 }] })], /Centro.*Lago Azul/s],
  ["Rating", [v({ id: "root", component: "Rating", label: "Nota do restaurante", value: 4.5, readOnly: true, count: 128 })], /Nota do restaurante.*128|128.*Nota do restaurante/s],
  ["KeyValueList", [v({ id: "root", component: "KeyValueList", title: "Pedido 4821", items: [{ label: "Frete", value: "R$ 12,90", hint: "chega amanhã" }] })], /Pedido 4821.*Frete.*R\$ 12,90.*chega amanhã/s],
  ["EntityCard", [v({ id: "root", component: "EntityCard", title: "Mochila Trilha 30L", price: "R$ 289", rating: { value: 4.6, count: 52 }, actions: [{ label: "Comprar", action: { event: { name: "comprar" } } }] })], /Mochila Trilha 30L.*R\$ 289.*Comprar/s],
  ["ProgressBar", [v({ id: "root", component: "ProgressBar", value: 40, label: "Envio do arquivo" })], /role="progressbar"[^>]*|aria-label="Envio do arquivo"/],
  ["ReferenceRange", [v({ id: "root", component: "ReferenceRange", label: "Glicose", value: 126, unit: "mg/dL", low: 70, high: 99, criticalHigh: 400 })], /role="meter"[^>]*aria-valuetext="126 mg\/dL, High\. Normal: 70 to 99 mg\/dL"|aria-valuetext="126 mg\/dL, High\. Normal: 70 to 99 mg\/dL"[^>]*role="meter"/],
  ["Table", [v({ id: "root", component: "Table", caption: "Pedidos", columns: [{ key: "cliente", header: "Cliente" }, { key: "total", header: "Total", align: "num", format: { style: "currency", currency: "BRL" } }], rows: [{ id: "1", cliente: "Bruno Alves", total: 129.9 }] })], /Pedidos.*Cliente.*Bruno Alves.*R\$\s?129,90|Pedidos.*Bruno Alves.*129/s],
  ["DeliveryTracker", [v({ id: "root", component: "DeliveryTracker", stages: [{ id: "placed", time: "2026-12-23T19:02:00-03:00" }, { id: "preparing" }, { id: "delivered" }], current: "preparing", eta: { from: "2026-12-23T19:40:00-03:00", to: "2026-12-23T19:50:00-03:00" }, timeZone: "America/Sao_Paulo", locale: "pt-BR" })], /19:40/],
  ["ImageGallery", [v({ id: "root", component: "ImageGallery", label: "Fotos do apartamento", images: [{ src: "/sala.webp", alt: "Sala com sofá" }, { src: "/quarto.webp", alt: "Quarto" }] })], /Fotos do apartamento.*Sala com sofá/s],
  ["Ticket", [v({ id: "root", component: "Ticket", header: { name: "Vela Airways" }, title: "Voo VL 482", from: { code: "PCL", city: "Porto Claro", timeZone: "America/Sao_Paulo" }, to: { code: "VNT", city: "Vale Norte", timeZone: "America/Manaus" }, times: [{ label: "Partida", scheduled: "2027-03-14T08:00:00-03:00", current: "2027-03-14T08:45:00-03:00" }, { label: "Chegada", scheduled: "2027-03-14T11:30:00-03:00", place: "to" }], fields: [{ label: "Portão", value: "12" }, { label: "Terminal", value: "" }], badges: [{ label: "Cadeira de rodas", assistance: true }, { label: "Econômica" }], status: "delayed", locale: "pt-BR", code: { type: "qr", value: "QX7P2M", alternateText: "QX7P2M" }, actions: [{ label: "Adicionar à carteira", action: { event: { name: "carteira" } } }] })], /Vela Airways(?!.*Terminal).*Delayed.*From Porto Claro \(PCL\) to Vale Norte \(VNT\).*was 08:00, now 08:45.*10:30.*Portão.*12.*Econômica.*Cadeira de rodas.*<svg.*QX7P2M.*Adicionar à carteira/s],
  ["Drawer", [v({ id: "root", component: "Drawer", open: true, title: "Escolha a corrida", modal: false, detents: ["peek", "medium", "large"], detent: "medium", children: ["opcao"] }), v({ id: "opcao", component: "Text", text: "Econômico · 4 min" })], /Escolha a corrida.*Econômico · 4 min/s],
  ["InstallmentPicker", [v({ id: "root", component: "InstallmentPicker", amount: 499, maxInstallments: 6, interestFreeUpTo: 6, value: 3 })], /6x/],
  // A2UI 2ª leva: as famílias que os templates mais usam.
  ["Badge", [v({ id: "root", component: "Badge", text: "Pago", tone: "success", dot: true })], /Pago/],
  ["Callout", [v({ id: "root", component: "Callout", tone: "warn", title: "Sinal pendente", text: "Pague até sexta.", action: "b", dismissible: true }), v({ id: "b", component: "Button", child: "t", action: { event: { name: "pagar" } } }), v({ id: "t", component: "Text", text: "Pagar sinal" })], /Sinal pendente.*Pague até sexta\..*<button[^>]*>.*Pagar sinal/s],
  ["EmptyState", [v({ id: "root", component: "EmptyState", title: "Nenhuma visita ainda", message: "Agende a primeira.", titleAs: "h3", action: "b" }), v({ id: "b", component: "Button", child: "t", action: { event: { name: "agendar" } } }), v({ id: "t", component: "Text", text: "Agendar" })], /<h3[^>]*>Nenhuma visita ainda<\/h3>.*Agende a primeira\..*Agendar/s],
  ["PageHeader", [v({ id: "root", component: "PageHeader", eyebrow: "Imóveis", title: "Suas visitas", lead: "Três esta semana.", actions: ["b"] }), v({ id: "b", component: "Button", child: "t", action: { event: { name: "nova" } } }), v({ id: "t", component: "Text", text: "Nova visita" })], /Imóveis.*<h1[^>]*>Suas visitas<\/h1>.*Três esta semana\..*Nova visita/s],
  ["Segmented", [v({ id: "root", component: "Segmented", label: "Período", options: [{ value: "d", label: "Dia" }, { value: "s", label: "Semana" }], value: "s" })], /role="radiogroup"[^>]*aria-label="Período".*Dia.*aria-checked="true"[^>]*>.*Semana/s],
  ["Tabs", [v({ id: "root", component: "Tabs", children: ["a", "b"], items: [{ id: "f", label: "Fotos" }, { id: "m", label: "Mapa", badge: 2 }] }), v({ id: "a", component: "Text", text: "galeria" }), v({ id: "b", component: "Text", text: "mapa aqui" })], /role="tablist".*Fotos.*Mapa.*galeria/s],
  ["Accordion", [v({ id: "root", component: "Accordion", children: ["a"], items: [{ id: "q1", title: "Aceita pet?" }], value: ["q1"] }), v({ id: "a", component: "Text", text: "Sim, até 10 kg." })], /Aceita pet\?.*Sim, até 10 kg\./s],
  ["ActivityItem", [v({ id: "root", component: "ActivityItem", title: "Proposta enviada", actor: { name: "Ana Souza" }, timestamp: "há 2 h", description: "R$ 480 mil", details: "Ref. 2231", badge: { label: "Aprovada", tone: "success" } })], /Ana Souza.*Proposta enviada.*há 2 h.*R\$ 480 mil.*Aprovada|Proposta enviada.*Ana Souza/s],
  ["Video", [v({ id: "root", component: "Video", url: "https://example.com/tour.mp4", title: "Tour pelo apartamento", description: "2 min" })], /Tour pelo apartamento.*2 min/s],
  ["ScoreGauge", [v({ id: "root", component: "ScoreGauge", value: 82, label: "Saúde da conta" })], /82.*Saúde da conta|Saúde da conta.*82/s],
  ["AvatarGroup", [v({ id: "root", component: "AvatarGroup", max: 2, items: [{ name: "Ana Souza" }, { name: "Bruno Alves" }, { name: "Carla Dias" }] })], /Ana Souza.*Bruno Alves.*\+1/s],
  ["Switch", [v({ id: "root", component: "Switch", label: "Avisos por e-mail", value: true })], /role="switch"[^>]*checked|checked[^>]*role="switch"|Avisos por e-mail/s],
  ["Item", [v({ id: "root", component: "Item", title: "Apartamento 302", description: "2 quartos", actions: ["b"] }), v({ id: "b", component: "Button", child: "t", action: { event: { name: "ver" } } }), v({ id: "t", component: "Text", text: "Ver" })], /Apartamento 302.*2 quartos.*<button[^>]*>.*Ver/s],
  ["Carousel", [v({ id: "root", component: "Carousel", label: "Destaques", children: ["a", "b"], items: [{ id: "s1", label: "Sala" }, { id: "s2", label: "Cozinha" }] }), v({ id: "a", component: "Text", text: "foto da sala" }), v({ id: "b", component: "Text", text: "foto da cozinha" })], /Destaques.*foto da sala/s],
  ["Questionnaire", [v({ id: "root", component: "Questionnaire", value: { "@path": "/r" }, questions: [{ id: "q1", title: "Quantos quartos?", options: [{ value: "1", label: "Um" }, { value: "2", label: "Dois" }] }], submit: { event: { name: "enviar" } } })], /Quantos quartos\?.*Um.*Dois/s],
];

for (const [name, components, pattern] of cases) {
  test(`desenha ${name} com o componente do Refy`, async () => {
    const { html, errors } = await render(components, { nome: "Ana" });
    assert.deepEqual(errors, []);
    assert.match(html, pattern);
  });
}

test("ReferenceRange sem valor no modelo não desenha um status falso", async () => {
  const { html, errors } = await render([v({ id: "root", component: "ReferenceRange", label: "Glicose", value: { "@path": "/glicose" }, low: 70, high: 99, criticalLow: 40 })], {});
  assert.deepEqual(errors, []);
  assert.doesNotMatch(html, /role="meter"|Critical low/);
  const { html: filled } = await render([v({ id: "root", component: "ReferenceRange", label: "Glicose", value: { "@path": "/glicose" }, low: 70, high: 99, criticalLow: 40 })], { glicose: 35 });
  assert.match(filled, /aria-valuetext="35, below the start of the scale, Critical low\. Normal: 70 to 99"/);
});

test("TextField ligado a /nome mostra o valor do modelo", async () => {
  await render([v({ id: "root", component: "TextField", label: "Seu nome", value: { "@path": "/nome" } })], { nome: "Ana" });
  assert.equal(await page.inputValue("input"), "Ana");
});

test("ChoicePicker em chips volta a nenhum escolhido quando o agente manda []", async () => {
  await render(
    [v({ id: "root", component: "ChoicePicker", label: "Dia", displayStyle: "chips", variant: "mutuallyExclusive", options: [{ label: "Qui 13", value: "q" }, { label: "Sex 14", value: "s" }], value: { "@path": "/dia" } })],
    { dia: ["q"] },
  );
  assert.equal(await page.getAttribute('[role="radio"]:has-text("Qui 13")', "aria-checked"), "true");
  await page.evaluate(() => window.a2uiUpdate("/dia", []));
  assert.equal(await page.getAttribute('[role="radio"]:has-text("Qui 13")', "aria-checked"), "false");
});

test("dois ChoicePicker em rádio com o mesmo rótulo não dividem o grupo", async () => {
  const picker = (id, path) =>
    v({ id, component: "ChoicePicker", label: "Dia", variant: "mutuallyExclusive", options: [{ label: "Qui 13", value: "q" }], value: { "@path": path } });
  await render(
    [v({ id: "root", component: "Column", children: ["a", "b"] }), picker("a", "/a"), picker("b", "/b")],
    { a: [], b: [] },
  );
  const names = await page.$$eval('input[type="radio"]', (inputs) => inputs.map((input) => input.name));
  assert.equal(names.length, 2);
  assert.notEqual(names[0], names[1]);
});

test("Slider com steps anda em divisões da faixa", async () => {
  await render([v({ id: "root", component: "Slider", label: "Nota", min: 0, max: 1, steps: 10, value: { "@path": "/nota" } })], { nota: 0 });
  await page.focus('[role="slider"]');
  await page.keyboard.press("ArrowRight");
  await new Promise((resolve) => setTimeout(resolve, 50));
  assert.equal(await page.getAttribute('[role="slider"]', "aria-valuenow"), "0.1");
});

// O que a pessoa faz nas famílias da curadoria volta ao modelo de dados e, quando pedido, ao agente.
const wait = (ms = 60) => new Promise((resolve) => setTimeout(resolve, ms));
const data = (path) => page.evaluate((p) => window.a2uiData(p), path);
const actions = () => page.evaluate(() => window.a2uiSent);

test("NumberInput grava o número no caminho ligado", async () => {
  await render([v({ id: "root", component: "NumberInput", label: "Hóspedes", value: { "@path": "/n" }, min: 1, max: 6 })], { n: 2 });
  await page.focus("input");
  await page.keyboard.press("ArrowUp");
  await wait();
  assert.equal(await data("/n"), 3);
});

test("TreeView grava o nó escolhido e manda a ação com ele", async () => {
  await render(
    [v({ id: "root", component: "TreeView", label: "Arquivos", selected: { "@path": "/pasta" }, items: [{ id: "docs", label: "docs" }, { id: "src", label: "src" }], action: { event: { name: "abrir", context: { id: { "@path": "/pasta" } } } } })],
    { pasta: "" },
  );
  await page.click('[role="treeitem"]:has-text("src")');
  await wait();
  assert.equal(await data("/pasta"), "src");
  assert.deepEqual(await actions(), [{ name: "abrir", context: { id: "src" } }]);
});

test("BulkActionBar manda o evento da ação clicada", async () => {
  await render([v({ id: "root", component: "BulkActionBar", count: 2, actions: [{ id: "arquivar", label: "Arquivar", action: { event: { name: "arquivar" } } }], clear: { event: { name: "limpar" } } })]);
  await page.click('button:has-text("Arquivar")');
  await wait();
  assert.deepEqual((await actions()).map((action) => action.name), ["arquivar"]);
});

test("FilterBar liga o filtro no caminho e manda apply com os ativos", async () => {
  await render(
    [v({ id: "root", component: "FilterBar", label: "Filtros", filters: [{ id: "pet", label: "Aceita pet" }, { id: "wifi", label: "Wi-Fi" }], value: { "@path": "/ativos" }, apply: { event: { name: "filtrar", context: { ativos: { "@path": "/ativos" } } } } })],
    { ativos: [] },
  );
  await page.click('button:has-text("Wi-Fi")');
  await wait();
  assert.deepEqual(await data("/ativos"), ["wifi"]);
  assert.deepEqual(await actions(), [{ name: "filtrar", context: { ativos: ["wifi"] } }]);
});

test("Reactions soma a reação da pessoa na lista ligada", async () => {
  await render([v({ id: "root", component: "Reactions", value: { "@path": "/r" }, action: { event: { name: "reagiu" } } })], { r: [{ emoji: "🎉", count: 2 }] });
  await page.click('button:has-text("🎉")');
  await wait();
  assert.deepEqual(await data("/r"), [{ emoji: "🎉", count: 3, reacted: true }]);
  assert.equal((await actions())[0].name, "reagiu");
});

test("Calendar grava o dia como YYYY-MM-DD", async () => {
  await render([v({ id: "root", component: "Calendar", value: { "@path": "/dia" }, month: "2026-12-01" })], { dia: "" });
  await page.click('button:has-text("25")');
  await wait();
  assert.equal(await data("/dia"), "2026-12-25");
});

test("SortableList grava a ordem nova pelo teclado", async () => {
  await render(
    [v({ id: "root", component: "SortableList", label: "Prioridades", items: { "@path": "/itens" } })],
    { itens: [{ id: "a", label: "Pintura" }, { id: "b", label: "Telhado" }] },
  );
  await page.locator('[aria-roledescription], [role="listitem"] button, li button').first().focus();
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Space");
  await wait();
  assert.deepEqual((await data("/itens")).map((item) => item.id), ["b", "a"]);
});

test("cena reserva desenha calendário, hóspedes e quarto sem erro", async () => {
  const { reserva } = await import("../scenarios/reserva.ts");
  const { createSurface } = reserva("pt", (file) => file).steps[1].messages[0];
  const { html, errors } = await render(createSurface.components, createSurface.dataModel);
  assert.deepEqual(errors, []);
  assert.match(html, /R\$ 320/);
  assert.match(html, /Hóspedes/);
  assert.match(html, /Vista mar/);
});

test("WeekCalendar grava o evento clicado e manda select", async () => {
  await render(
    [v({ id: "root", component: "WeekCalendar", label: "Agenda", weekStart: "2027-01-11", showNow: false, events: { "@path": "/agenda" }, selected: { "@path": "/sel" }, select: { event: { name: "abrir", context: { id: { "@path": "/sel" } } } } })],
    { agenda: [{ id: "v", title: "Visita", start: "2027-01-12T09:00", end: "2027-01-12T10:00" }], sel: "" },
  );
  await page.click('button:has-text("Visita")');
  await wait();
  assert.equal(await data("/sel"), "v");
  assert.deepEqual(await actions(), [{ name: "abrir", context: { id: "v" } }]);
});

test("WeekCalendar move pelo teclado e grava a hora local no JSON", async () => {
  await render(
    [v({ id: "root", component: "WeekCalendar", label: "Agenda", weekStart: "2027-01-11", showNow: false, step: 30, events: { "@path": "/agenda" }, action: { event: { name: "moveu" } } })],
    { agenda: [{ id: "v", title: "Visita", start: "2027-01-12T09:00", end: "2027-01-12T10:00" }] },
  );
  await page.focus('button:has-text("Visita")');
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await wait();
  assert.deepEqual(await data("/agenda"), [{ id: "v", title: "Visita", start: "2027-01-12T09:30", end: "2027-01-12T10:30" }]);
  assert.equal((await actions())[0]?.name, "moveu");
});

test("GuestPicker grava as contagens como objeto", async () => {
  await render([v({ id: "root", component: "GuestPicker", label: "Quem vai", value: { "@path": "/h" }, action: { event: { name: "mudou" } } })], { h: { adults: 2 } });
  await page.click("button[aria-labelledby]");
  await page.focus('[data-category="children"] input');
  await page.keyboard.press("ArrowUp");
  await wait();
  assert.equal((await data("/h")).children, 1);
  assert.equal((await data("/h")).adults, 2);
  assert.equal((await actions())[0]?.name, "mudou");
});

test("DataGrid grava a célula editada nas linhas ligadas", async () => {
  await render(
    [v({ id: "root", component: "DataGrid", label: "Estoque", columns: [{ key: "nome", header: "Produto" }], rows: { "@path": "/linhas" }, action: { event: { name: "editou" } } })],
    { linhas: [{ id: "1", nome: "Cadeira" }] },
  );
  await page.dblclick('[role="gridcell"]:has-text("Cadeira")');
  await page.locator('[role="grid"] input').fill("Mesa");
  await page.keyboard.press("Enter");
  await wait();
  assert.deepEqual(await data("/linhas"), [{ id: "1", nome: "Mesa" }]);
  assert.equal((await actions())[0]?.name, "editou");
});

test("KeyValueEditor e PresenceAvatars seguem o modelo de dados", async () => {
  const { html, errors } = await render(
    [v({ id: "root", component: "Column", children: ["env", "quem"] }), v({ id: "env", component: "KeyValueEditor", label: "Variáveis", value: { "@path": "/env" }, keyPattern: "([" }), v({ id: "quem", component: "PresenceAvatars", people: { "@path": "/quem" } })],
    { env: [{ key: "PORT", value: "3000", secret: false }], quem: [{ id: "ana", name: "Ana Souza" }] },
  );
  assert.deepEqual(errors, [], "keyPattern inválido não pode quebrar a tela");
  assert.match(html, /value="PORT"/);
  assert.match(html, /Ana Souza|aria-label="[^"]*1[^"]*"/);
});

test("Rating grava a nota escolhida e manda a ação", async () => {
  await render([v({ id: "root", component: "Rating", label: "Sua nota", value: { "@path": "/nota" }, action: { event: { name: "avaliou" } } })], { nota: 0 });
  await page.locator('[role="radio"]').nth(3).click();
  await wait();
  assert.equal(await data("/nota"), 4);
  assert.equal((await actions()).at(-1)?.name, "avaliou");
});

test("InstallmentPicker grava o número de parcelas", async () => {
  await render([v({ id: "root", component: "InstallmentPicker", amount: 300, maxInstallments: 3, interestFreeUpTo: 3, value: { "@path": "/parcelas" } })], { parcelas: 1 });
  await page.getByRole("radio").nth(2).check();
  await wait();
  assert.equal(await data("/parcelas"), 3);
});

test("Table grava a linha clicada e manda a ação", async () => {
  await render(
    [v({ id: "root", component: "Table", caption: "Pedidos", columns: [{ key: "cliente", header: "Cliente" }], rows: [{ id: "a1", cliente: "Bruno Alves" }, { id: "b2", cliente: "Carla Dias" }], selected: { "@path": "/pedido" }, action: { event: { name: "abrir" } } })],
    { pedido: "" },
  );
  await page.locator('tr:has-text("Carla Dias")').click();
  await wait();
  assert.equal(await data("/pedido"), "b2");
  assert.equal((await actions()).at(-1)?.name, "abrir");
});

test("EntityCard manda o evento de cada ação", async () => {
  await render([v({ id: "root", component: "EntityCard", title: "Mochila", actions: [{ label: "Comprar", action: { event: { name: "comprar" } } }, { label: "Salvar", action: { event: { name: "salvar" } } }] })]);
  await page.getByRole("button", { name: "Salvar" }).click();
  await wait();
  assert.equal((await actions()).at(-1)?.name, "salvar");
});

test("Segmented grava a opção escolhida e manda a ação", async () => {
  await render([v({ id: "root", component: "Segmented", label: "Período", options: [{ value: "d", label: "Dia" }, { value: "s", label: "Semana" }], value: { "@path": "/periodo" }, action: { event: { name: "periodo", context: { p: { "@path": "/periodo" } } } } })], { periodo: "d" });
  await page.getByRole("radio", { name: "Semana" }).click();
  await wait();
  assert.equal(await data("/periodo"), "s");
  assert.deepEqual((await actions()).at(-1), { name: "periodo", context: { p: "s" } });
});

test("Tabs mostra só a peça da aba aberta e grava a troca", async () => {
  const { html } = await render(
    [v({ id: "root", component: "Tabs", value: { "@path": "/aba" }, children: ["a", "b"], items: [{ id: "f", label: "Fotos" }, { id: "m", label: "Mapa" }], action: { event: { name: "aba" } } }), v({ id: "a", component: "Text", text: "galeria" }), v({ id: "b", component: "Text", text: "mapa aqui" })],
    { aba: "f" },
  );
  assert.match(html, /galeria/);
  assert.doesNotMatch(html, /mapa aqui/);
  await page.getByRole("tab", { name: "Mapa" }).click();
  await wait();
  assert.equal(await data("/aba"), "m");
  assert.equal((await actions()).at(-1)?.name, "aba");
  assert.match(await page.content(), /mapa aqui/);
});

test("Accordion grava as seções abertas", async () => {
  await render(
    [v({ id: "root", component: "Accordion", type: "multiple", value: { "@path": "/abertas" }, children: ["a", "b"], items: [{ id: "q1", title: "Aceita pet?" }, { id: "q2", title: "Tem vaga?" }] }), v({ id: "a", component: "Text", text: "Sim" }), v({ id: "b", component: "Text", text: "Uma vaga" })],
    { abertas: [] },
  );
  await page.getByRole("button", { name: "Tem vaga?" }).click();
  await wait();
  assert.deepEqual(await data("/abertas"), ["q2"]);
});

test("Callout fechado some e manda dismiss", async () => {
  await render([v({ id: "root", component: "Callout", title: "Aviso", text: "Texto", dismissible: true, dismissLabel: "Fechar aviso", dismiss: { event: { name: "fechou" } } })]);
  await page.getByRole("button", { name: "Fechar aviso" }).click();
  // onDismiss chega depois da saída animada; espera a ação em vez de um tempo fixo.
  await page.waitForFunction(() => window.a2uiSent.some((sent) => sent?.name === "fechou" || JSON.stringify(sent).includes("fechou")), null, { timeout: 5000 });
  assert.equal((await actions()).at(-1)?.name, "fechou");
  assert.doesNotMatch(await page.content(), /Fechar aviso/);
});

test("Switch grava o novo estado e manda a ação", async () => {
  await render([v({ id: "root", component: "Switch", label: "Avisos", value: { "@path": "/avisos" }, action: { event: { name: "avisos" } } })], { avisos: false });
  await page.getByRole("switch", { name: "Avisos" }).click();
  await wait();
  assert.equal(await data("/avisos"), true);
  assert.equal((await actions()).at(-1)?.name, "avisos");
});

test("Item com ação vira botão e manda o evento", async () => {
  await render([v({ id: "root", component: "Item", title: "Apartamento 302", action: { event: { name: "abrir" } } })]);
  await page.getByRole("button", { name: /Apartamento 302/ }).click();
  await wait();
  assert.equal((await actions()).at(-1)?.name, "abrir");
});

test("Carousel grava o slide mostrado", async () => {
  await render(
    [v({ id: "root", component: "Carousel", label: "Destaques", index: { "@path": "/slide" }, children: ["a", "b"], items: [{ id: "s1", label: "Sala" }, { id: "s2", label: "Cozinha" }] }), v({ id: "a", component: "Text", text: "foto da sala" }), v({ id: "b", component: "Text", text: "foto da cozinha" })],
    { slide: 0 },
  );
  await page.getByRole("button", { name: /next|próximo|Next/i }).first().click();
  await wait();
  assert.equal(await data("/slide"), 1);
});

test("Questionnaire grava as respostas e manda submit", async () => {
  await render(
    [v({ id: "root", component: "Questionnaire", value: { "@path": "/respostas" }, questions: [{ id: "q1", title: "Quantos quartos?", options: [{ value: "1", label: "Um" }, { value: "2", label: "Dois" }] }], submit: { event: { name: "enviar", context: { r: { "@path": "/respostas" } } } } })],
    { respostas: {} },
  );
  await page.getByText("Dois").click();
  await page.locator('button[type="submit"]').click();
  await wait();
  assert.deepEqual(await data("/respostas"), { q1: "2" });
  assert.deepEqual((await actions()).at(-1), { name: "enviar", context: { r: { q1: "2" } } });
});

test("Item que o agente manda de novo sem action deixa de mandar o evento antigo", async () => {
  await render([v({ id: "root", component: "Item", title: "Reservar", action: { event: { name: "reservar" } } })]);
  // Mesmo título: só a ação some, o caso que o React não redesenhava.
  await page.evaluate(() => window.a2uiComponents([{ id: "root", component: "Item", title: "Reservar" }]));
  assert.equal(await page.getByRole("button", { name: /Reservar/ }).count(), 0);
  await page.getByText("Reservar").click();
  await wait();
  assert.deepEqual(await actions(), []);
});

test("Switch e Segmented com valor literal ainda trocam na tela", async () => {
  await render([
    v({ id: "root", component: "Column", children: ["sw", "sg"] }),
    v({ id: "sw", component: "Switch", label: "Avisos" }),
    v({ id: "sg", component: "Segmented", label: "Período", options: [{ value: "d", label: "Dia" }, { value: "s", label: "Semana" }], value: "d" }),
  ]);
  await page.getByRole("switch", { name: "Avisos" }).click();
  await page.getByRole("radio", { name: "Semana" }).click();
  await wait();
  assert.equal(await page.getByRole("switch", { name: "Avisos" }).isChecked(), true);
  assert.equal(await page.getByRole("radio", { name: "Semana" }).getAttribute("aria-checked"), "true");
});

test("Questionnaire sem caminho em value é recusado; ActivityItem com metadata também", async () => {
  const { errors } = await render([v({ id: "root", component: "Questionnaire", questions: [{ id: "q", title: "Nome?" }], submit: { event: { name: "enviar" } } })]);
  assert.ok(errors.length > 0);
  const { errors: reserved } = await render([v({ id: "root", component: "ActivityItem", title: "x", metadata: "y" })]);
  assert.ok(reserved.length > 0);
});

test("Video só desenha endereço http(s) absoluto; ScoreGauge espera o número", async () => {
  const { html } = await render([
    v({ id: "root", component: "Column", children: ["a", "b", "g"] }),
    v({ id: "a", component: "Video", url: "/tour.mp4", title: "Relativo" }),
    v({ id: "b", component: "Video", url: "javascript:alert(1)", title: "Esquema" }),
    v({ id: "g", component: "ScoreGauge", value: { "@path": "/nota" }, label: "Saúde" }),
  ], {});
  assert.doesNotMatch(html, /Relativo|Esquema|role="meter"|Saúde/);
});

test("Video recusa endereço sem host ou com espaço; Questionnaire recusa path sem @", async () => {
  const { html } = await render([
    v({ id: "root", component: "Column", children: ["a", "b"] }),
    v({ id: "a", component: "Video", url: "https://", title: "SemHost" }),
    v({ id: "b", component: "Video", url: "https://a b/x.mp4", title: "ComEspaco" }),
  ]);
  assert.doesNotMatch(html, /SemHost|ComEspaco/);
  const { errors } = await render([v({ id: "root", component: "Questionnaire", value: { path: "/r" }, questions: [{ id: "q", title: "Nome?" }], submit: { event: { name: "enviar" } } })]);
  assert.ok(errors.length > 0);
});

test("AudioPlayer fica fora do catálogo: erro de resolução e nada desenhado", async () => {
  const { html, errors } = await render([v({ id: "root", component: "AudioPlayer", url: "/a.mp3" })]);
  assert.ok(errors.length > 0, "o processador devia recusar AudioPlayer");
  assert.match(errors[0], /A2uiValidationError: Unknown component type 'AudioPlayer' not found in catalog 'https:\/\/refy\.design\/a2ui\/v1'/);
  assert.doesNotMatch(html, /<audio/);
  assert.doesNotMatch(html, /a\.mp3/);
});

test("nenhum erro de página", () => {
  assert.deepEqual(pageErrors, []);
});
