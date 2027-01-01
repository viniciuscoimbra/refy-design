// Camada de tradução (24/12): a IA lia uma frase por vez, não via os templates e não sabia ler um
// site. Esta tabela fixa o que refy_translate e a busca de templates têm de responder: comparar
// pelo comportamento (select com busca = Combobox, campo de CPF sem máscara = extend), decidir em
// escada (template, família, composição, estender, faltar) e não inventar template para landing.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildIndex, searchCatalog } from "../tools/refy-agent/search.mjs";
import { mergeReadings, parseHtml, questionFor, translateDescription, translateHtml } from "../tools/refy-agent/translate.mjs";
import { handle } from "../tools/refy-agent/mcp-server.mjs";

const catalog = JSON.parse(readFileSync("ai/catalog.json", "utf8"));
const index = buildIndex(catalog, (c) => JSON.parse(readFileSync(`ai/${c.document}`, "utf8")), readFileSync("ai/control-choices.md", "utf8"));

const LANDING = `<!doctype html><html><head><title>Estúdio Bem-Estar</title><script>var x = "<section>";</script></head><body>
<div class="cookie"><p>Usamos cookies para melhorar sua experiência.</p><button>Aceitar</button></div>
<header><img src="logo.png" alt="Estúdio"><nav><a href="#s">Serviços</a><a href="#d">Depoimentos</a><a href="#c">Contato</a></nav><a class="btn" href="#agendar">Agendar</a></header>
<main>
<section class="hero"><h1>Cuidado de verdade</h1><p>Tratamentos sem cortes.</p><a class="btn btn-primary" href="#agendar">Agendar avaliação</a></section>
<section id="s"><h2>Nossos serviços</h2><div class="grid">
<div class="card"><h3>Limpeza de pele</h3><p>Pele renovada.</p></div>
<div class="card"><h3>Drenagem</h3><p>Menos inchaço.</p></div>
<div class="card"><h3>Massagem</h3><p>Relaxamento.</p></div></div></section>
<section><h2>Planos</h2><div class="plan"><h3>Mensal</h3><p>R$ 199</p></div><div class="plan"><h3>Anual</h3><p>R$ 1.990</p></div></section>
<section id="d"><h2>Depoimentos</h2><blockquote>Amei o atendimento.<cite>Ana</cite></blockquote><blockquote>Recomendo.<cite>Bia</cite></blockquote></section>
<section><h2>Perguntas frequentes</h2><details><summary>Dói?</summary><p>Não.</p></details><details><summary>Quanto tempo?</summary><p>1 hora.</p></details></section>
<section><h2>Onde estamos</h2><iframe src="https://www.google.com/maps/embed?pb=1"></iframe></section>
</main>
<footer><ul><li><a href="/sobre">Sobre</a></li></ul><p>© 2026</p></footer>
<a class="whats" href="https://wa.me/5531999999999">WhatsApp</a>
</body></html>`;

const FORM = `<html><body><aside class="sidebar"><a href="/">Início</a><a href="/a">A</a><a href="/b">B</a><a href="/c">C</a></aside><main>
<section><h2>Dados do cliente</h2><form>
<label for="doc">CPF</label><input id="doc" name="cpf" required pattern="\\d{11}">
<label for="nasc">Data de nascimento</label><input id="nasc" name="nascimento">
<label for="cel">Celular</label><input id="cel" name="celular">
<label for="renda">Renda bruta</label><input id="renda" name="renda" placeholder="R$ 0,00">
<label for="uf">Estado</label><select id="uf"><option value="">Selecione</option>${["AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MG"].map((u) => `<option>${u}</option>`).join("")}</select>
<label for="g">Gênero</label><select id="g"><option value="">-</option><option>F</option><option>M</option></select>
<label for="p">Promotora</label><input id="p" role="combobox" aria-autocomplete="list">
<label><input type="checkbox" name="termos"> Aceito os termos</label>
<button type="submit">Continuar</button>
</form></section>
<section><h2>Recentes</h2><table><thead><tr><th><input type="checkbox"></th><th aria-sort="ascending">Cliente</th><th>Valor</th></tr></thead><tbody><tr><td><input type="checkbox"></td><td>Ana</td><td>R$ 10</td></tr></tbody></table></section>
</main></body></html>`;

test("o catálogo da IA traz os templates do site, com famílias e arquivos", () => {
  assert.ok(catalog.templates.length >= 40, `${catalog.templates.length} templates`);
  const pix = catalog.templates.find((t) => t.id === "pix-01");
  assert.ok(pix.families.includes("MaskedValue"));
  assert.equal(pix.locales.pt.title, "Transferência Pix");
  const document = JSON.parse(readFileSync(`ai/${pix.document}`, "utf8"));
  assert.ok(document.files["PixBlock.tsx"].includes("@refy-design/web"));
  assert.ok(!document.files["PixBlock.tsx"].includes("../index"));
});

test("a busca devolve o template quando a necessidade é uma tela inteira", () => {
  const cases = [["comprovante pix", "pix-receipt-01"], ["checkout com cartão", "checkout-01"], ["pantalla de pago", "checkout-01"], ["agendar visita", "visit-01"], ["quadro kanban", "board-01"], ["chat com IA", "assistant-01"], ["chat da equipe", "team-chat-01"]];
  for (const [query, id] of cases) assert.equal(searchCatalog(index, query).templates[0]?.id, id, query);
  assert.deepEqual(searchCatalog(index, "perguntas frequentes").templates, [], "título que só divide uma palavra não é template");
});

test("seções de site institucional acham a família certa", () => {
  const cases = [["depoimentos de clientes", "Quote"], ["perguntas frequentes", "Accordion"], ["preguntas frecuentes", "Accordion"], ["faq", "Accordion"], ["botão de whatsapp flutuante", "Fab"], ["tabela de preços com planos", "PlanCard"], ["agendamento", "VisitSchedulePicker"]];
  for (const [query, family] of cases) assert.equal(searchCatalog(index, query).results[0]?.id, family, query);
});

test("o leitor de HTML ignora script e fecha tags implícitas", () => {
  const root = parseHtml("<ul><li>um<li>dois</ul><script>if (a < b) document.write('<li>x</li>')</script>");
  const ul = root.children[0];
  assert.equal(ul.children.filter((c) => c.tag === "li").length, 2);
});

test("landing: cada região vira a peça do refy, na ordem da página", () => {
  const result = translateHtml(LANDING, index);
  const byRegion = Object.fromEntries(result.regions.map((r) => [r.region, r]));
  assert.equal(result.source.title, "Estúdio Bem-Estar");
  assert.deepEqual(byRegion["cookie consent"].refy, ["StickyFooter", "Button"]);
  assert.deepEqual(byRegion.header.refy, ["SiteHeader"]);
  assert.ok(byRegion.hero.refy.includes("Hero"));
  assert.ok(byRegion.cards.refy.includes("Card"));
  assert.ok(byRegion.pricing.refy.includes("PlanCard"));
  assert.ok(byRegion.testimonials.refy.includes("Quote"));
  assert.ok(byRegion.faq.refy.includes("Accordion"));
  assert.equal(byRegion.map.decision, "page");
  assert.deepEqual(byRegion.footer.refy, ["SiteFooter"]);
  assert.equal(byRegion["floating contact"].decision, "extend");
  assert.deepEqual(result.templates, [], "nenhum template cobre uma landing");
  assert.ok(result.notes.some((n) => /No refy template covers/.test(n)));
  assert.match(result.tree, /hero "Cuidado de verdade": Hero/);
});

test("formulário: decide pelo comportamento e registra o que se perde", () => {
  const result = translateHtml(FORM, index);
  const form = result.regions.find((r) => r.fields);
  const field = Object.fromEntries(form.fields.map((f) => [f.field, f]));
  assert.equal(field.CPF.decision, "extend");
  assert.ok(field.CPF.contract.includes("required"));
  assert.deepEqual(field["Data de nascimento"].refy, ["DateInput"]);
  assert.deepEqual(field.Celular.refy, ["PhoneInput"], "texto rotulado celular é telefone");
  assert.equal(field["Renda bruta"].decision, "extend");
  assert.deepEqual(field.Estado.refy, ["Combobox"], "lista longa pede busca");
  assert.deepEqual(field["Gênero"].refy, ["Select"]);
  assert.deepEqual(field.Promotora.refy, ["Combobox"], "campo que sugere enquanto digita é Combobox, chame como chamar");
  assert.deepEqual(field["Aceito os termos"].refy, ["Checkbox"]);
  const table = result.regions.find((r) => r.region === "table");
  assert.ok(table.refy.includes("BulkActionBar"));
  assert.ok(table.contract.includes("sortable"));
  assert.deepEqual(result.regions[0].refy, ["Sidebar", "AppShell"]);
  assert.deepEqual(result.gaps.map((g) => g.decision), ["page", "page"], "um uso só fica na página");
});

test("descrição: moldura do site no lugar, partes como seção e template quando existe", () => {
  const site = translateDescription("site de uma clínica de estética com cabeçalho, serviços, depoimentos e agendamento", index);
  assert.deepEqual(site.regions.map((r) => r.refy.at(-1)), ["SiteHeader", "Hero", "Card", "Quote", "VisitSchedulePicker", "SiteFooter"]);
  const pix = translateDescription("tela de Pix copia e cola e comprovante", index);
  assert.deepEqual(pix.regions.map((r) => r.template), ["checkout-01", "pix-receipt-01"]);
  assert.equal(pix.startFrom.template, "checkout-01");
  const form = translateDescription("cadastro de cliente com CPF, telefone, data de nascimento e valor da renda", index);
  assert.deepEqual(form.regions.map((r) => [r.refy[0], r.decision]), [["Input", "extend"], ["PhoneInput", "reuse"], ["DateInput", "reuse"], ["Input", "extend"]]);
  assert.equal(form.gaps.length, 2);
});

test("descrição: ação do WhatsApp, lista de registros e tela que já existe", () => {
  const site = translateDescription("site de uma academia com planos e um botão pra falar pelo whatsapp", index);
  assert.ok(site.regions.some((r) => r.refy.includes("Fab") && r.decision === "extend"), "botão do WhatsApp é Fab, não campo de telefone");
  const app = translateDescription("app com menu lateral e lista de pedidos com busca", index);
  assert.ok(app.regions.some((r) => r.refy.join() === "FilterBar,Table"));
  const status = translateDescription("página de status do sistema mostrando se tá tudo funcionando", index);
  assert.equal(status.regions.find((r) => r.decision === "template")?.template, "status-page-01");
  // "preço" numa página é dado mostrado; só vira campo quando a frase pede para preencher.
  const product = translateDescription("página do produto com fotos e preço", index);
  assert.ok(!product.regions.some((r) => r.basis === "field"));
});

test("duas leituras: a montagem repete mesmo quando a IA corta as regiões de outro jeito", () => {
  const rule = translateDescription("site de clínica com serviços, depoimentos e perguntas frequentes", index);
  const a = mergeReadings(rule, { screen: "site", regions: [{ name: "serviços", purpose: "ver os tratamentos", family: "Card" }, { name: "depoimentos", purpose: "ler clientes", family: "Quote" }, { name: "faq", purpose: "tirar dúvidas", family: "Accordion" }] }, index);
  const b = mergeReadings(rule, { screen: "site", regions: [{ name: "topo", purpose: "logo e menu", family: "SiteHeader" }, { name: "o que fazemos", purpose: "lista de tratamentos", family: "Card" }, { name: "clientes falando", purpose: "depoimentos", family: "Quote" }, { name: "dúvidas", purpose: "perguntas frequentes", family: "Accordion" }, { name: "rodapé", purpose: "links", family: "SiteFooter" }] }, index);
  assert.equal(a.tree, b.tree);
  assert.deepEqual(a.assembly.map((r) => r.refy), rule.regions.map((r) => r.refy));
});

test("duas leituras: template lido pela IA entra na montagem, região só da IA vira sugestão", () => {
  const rule = translateDescription("loja com carrinho de compras", index);
  const ruleTemplate = rule.regions.find((r) => r.template)?.template;
  const other = ruleTemplate === "store-01" ? "checkout-01" : "store-01";
  const merged = mergeReadings(rule, { screen: "app", regions: [{ name: "loja", purpose: "escolher e pôr no carrinho", template: other }, { name: "ações em lote", purpose: "marcar vários itens", family: "BulkActionBar" }] }, index);
  assert.ok(merged.assembly.some((r) => r.template === other && r.from === "ai"), "busca de texto não vence o template lido pela IA");
  assert.ok(!merged.assembly.some((r) => r.template === ruleTemplate && ruleTemplate !== other));
  assert.ok(merged.suggestions.some((s) => s.refy.includes("BulkActionBar")));
  assert.ok(!merged.assembly.some((r) => r.refy.includes("BulkActionBar")), "sugestão só entra quando a pessoa confirma");
});

test("a leitura da IA recebe todos os templates, não só os que a busca achou", async () => {
  const { readingRequest } = await import("../tools/refy-agent/translate.mjs");
  const rule = translateDescription("pantalla donde paso propiedades una por una", index);
  const request = readingRequest(rule.regions, index);
  assert.equal(request.templates.length, catalog.templates.length);
  assert.ok(request.templates.some((t) => t.startsWith("swipe-01:")));
});

test("duas leituras: campo achado no texto não vence a leitura de que a tela inteira é um template", () => {
  const rule = translateDescription("preciso confirmar o celular do cliente", index);
  const merged = mergeReadings(rule, { screen: "flow", regions: [{ name: "confirmar celular", purpose: "digitar o código que chegou", template: "verify-01" }] }, index);
  assert.equal(merged.assembly.find((r) => r.decision === "template")?.template, "verify-01");
});

test("dúvida vira pergunta sem nome de componente, com prévia, nas três línguas", () => {
  const q = questionFor("serviços", ["Card", "NavCard"], index);
  assert.equal(q.kind, "choose");
  for (const choice of q.choices) {
    for (const lang of ["en", "pt", "es"]) assert.ok(!/\b(Card|NavCard)\b/.test(choice[lang]), `${choice.option} ${lang}: ${choice[lang]}`);
    assert.match(choice.preview, /^https:\/\/refy\.design\/(componentes|templates)\//);
  }
  assert.equal(q.choices.find((c) => c.option === "NavCard").pt, "Destino numa lista");
  const open = questionFor("banho e tosa", [], index);
  assert.equal(open.kind, "open");
  assert.match(open.ask.pt, /o que a pessoa faz ali/);
});

test("busca de uma página inteira manda traduzir; de um controle, não", () => {
  assert.match(searchCatalog(index, "site de petshop com serviços e depoimentos").next, /refy_translate/);
  assert.match(searchCatalog(index, "tela de login").next, /refy translate/);
  assert.equal(searchCatalog(index, "botão de salvar").next, undefined);
  assert.equal(searchCatalog(index, "date picker").next, undefined);
  assert.match(searchCatalog(index, "hotel fazenda quartos atividades avaliacoes reserva por data").next, /refy_translate/);
  assert.equal(searchCatalog(index, "campo de data com intervalo e atalhos").next, undefined);
});

test("busca de tela inteira pede a leitura da IA antes de dar a montagem", async () => {
  const { handle } = await import("../tools/refy-agent/mcp-server.mjs");
  const reply = await handle({ method: "tools/call", params: { name: "refy_search", arguments: { query: "landing de academia com planos e depoimentos" } } });
  const t = reply.structuredContent.translation;
  assert.equal(t.step, "reading-required");
  assert.match(t.firstQuestion.ask.pt, /planos.*depoimentos.*Falta alguma parte/);
  assert.equal(t.regions, undefined);
  assert.ok(t.readingRequest.candidates.length >= 3);
  assert.ok(t.readingRequest.templates.length >= 40);
  assert.match(t.next, /--reading/);
  const one = await handle({ method: "tools/call", params: { name: "refy_search", arguments: { query: "date picker" } } });
  assert.equal(one.structuredContent.translation, undefined);
});

test("check avisa página inteira montada sem o tradutor, sem reprovar", async () => {
  const { mkdtempSync, writeFileSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const { inspectFiles } = await import("../tools/refy-agent/check.mjs");
  const catalog = JSON.parse((await import("node:fs")).readFileSync(new URL("../ai/catalog.json", import.meta.url), "utf8"));
  const dir = mkdtempSync(join(tmpdir(), "refy-page-"));
  // O check carrega o TypeScript do projeto do consumidor, como faz o agent-check-hooks.
  const { mkdirSync, symlinkSync } = await import("node:fs");
  const { resolve } = await import("node:path");
  mkdirSync(join(dir, "node_modules"));
  symlinkSync(resolve("node_modules/typescript"), join(dir, "node_modules/typescript"), "junction");
  writeFileSync(join(dir, "Page.tsx"), 'import { SiteHeader, Hero, SiteFooter } from "@refy-design/web";\nexport const Page = () => <><SiteHeader /><Hero /><SiteFooter /></>;\n');
  writeFileSync(join(dir, "Save.tsx"), 'import { Button } from "@refy-design/web";\nexport const Save = () => <Button>Salvar</Button>;\n');
  const page = await inspectFiles(dir, ["Page.tsx"], catalog);
  assert.ok(page.passed);
  assert.ok(page.findings.some((f) => f.rule === "page-without-translate" && f.severity === "warning"));
  const one = await inspectFiles(dir, ["Save.tsx"], catalog);
  assert.ok(!one.findings.some((f) => f.rule === "page-without-translate"));
});

test("regra se abstém quando só casa palavra solta, e a IA preenche sem virar dúvida", () => {
  const rule = translateDescription("Painel de uma loja online: vendas do mês, pedidos recentes e gráfico de faturamento.", index);
  const recent = rule.regions.find((r) => r.region === "pedidos recentes");
  assert.equal(recent.decision, "unsure");
  assert.deepEqual(recent.refy, []);
  assert.ok(rule.regions.some((r) => r.region === "vendas do mês" && r.refy.includes("Stat")));
  const merged = mergeReadings(rule, { screen: "app", regions: [{ name: "pedidos recentes", purpose: "últimos pedidos com status", family: "Table" }] }, index);
  const row = merged.assembly.find((r) => r.region === "pedidos recentes");
  assert.deepEqual(row.refy, ["Table"]);
  assert.equal(row.from, "ai");
  assert.ok(!merged.doubts.some((d) => d.region === "pedidos recentes"));
});

test("leitura da IA sem família onde a regra também não achou peça vira pergunta, sem quebrar", () => {
  const rule = translateDescription("site de escola infantil com turmas, rotina do dia e matrícula", index);
  const merged = mergeReadings(rule, { screen: "site", regions: [{ name: "turmas", purpose: "ver as turmas" }] }, index);
  assert.ok(merged.assembly.length >= 3);
  assert.ok(merged.doubts.every((d) => d.options.every(Boolean)));
});

test("MCP: refy_translate e refy_template respondem e são só de leitura", async () => {
  const list = await handle({ method: "tools/list" });
  const names = list.tools.map((t) => t.name);
  assert.ok(names.includes("refy_translate") && names.includes("refy_template"));
  assert.equal(list.tools.find((t) => t.name === "refy_template").annotations.readOnlyHint, true);
  const translated = await handle({ method: "tools/call", params: { name: "refy_translate", arguments: { html: LANDING } } });
  assert.equal(translated.isError, false);
  assert.ok(translated.structuredContent.regions.length >= 8);
  const template = await handle({ method: "tools/call", params: { name: "refy_template", arguments: { id: "checkout-01" } } });
  assert.ok(Object.keys(template.structuredContent.files).includes("CheckoutBlock.tsx"));
  const unknown = await handle({ method: "tools/call", params: { name: "refy_template", arguments: { id: "pix-99" } } });
  assert.equal(unknown.isError, true);
  assert.match(unknown.content[0].text, /pix-01/);
  const empty = await handle({ method: "tools/call", params: { name: "refy_translate", arguments: {} } });
  assert.equal(empty.isError, true);
});

test("as partes da tela saem para a pessoa ver: lista markdown e app desenhado na conversa", async () => {
  const site = await handle({ method: "tools/call", params: { name: "refy_translate", arguments: { description: "site de escola de música com hero, cursos, professores, depoimentos, planos e contato" } } });
  const q = site.structuredContent.firstQuestion;
  assert.deepEqual(q.parts.map((p) => p.kind), ["menu", "hero", "cards", "people", "quotes", "plans", "form", "footer"]);
  assert.match(q.show.pt, /^\*\*Partes da tela, de cima para baixo\*\*\n\n1\. \*\*Cabeçalho\*\*: menu · \[ver\]\(https:\/\/refy\.design\/componentes\/site-header\)/);
  assert.match(q.show.pt, /5\. \*\*Depoimentos\*\*: cartões com a fala de cada pessoa\n/);
  // Antes da leitura da IA, a peça casada só por palavra não vira prévia (cursos não é cartão de imóvel).
  assert.equal(q.parts.find((p) => p.name.pt === "Cursos").preview, undefined);
  assert.match(q.how, /paste show/);
  const app = await handle({ method: "tools/call", params: { name: "refy_translate", arguments: { description: "app de reservas de aula: escolher dia, lista de aulas com vagas, minhas reservas", reading: { screen: "app", regions: [{ name: "escolher dia", family: "Segmented" }, { name: "lista de aulas com vagas", family: "Table" }, { name: "minhas reservas", family: "Tabs" }] } } } });
  const r = app.structuredContent;
  assert.equal(r.parts.filter((p) => p.kind === "menu").length, 1, "AppShell, Sidebar e Topbar são um menu só");
  assert.match(r.show.pt, /Minhas reservas\*\*: abas · \[ver\]\(https:\/\/refy\.design\/componentes\/tabs\)/);
  assert.match(r.next, /^Paste show/);
  assert.equal(r.parts.find((p) => p.piece === "Tabs").image, "https://refy.design/previews/tabs.webp");
  // Toda imagem que o tradutor aponta existe em site/previews, que o build do site publica.
  const { existsSync } = await import("node:fs");
  for (const { image } of r.parts.filter((p) => p.image)) assert.ok(existsSync(image.replace("https://refy.design/previews/", "site/previews/")), image);
  const { tools } = await handle({ method: "tools/list" });
  assert.equal(tools.find((t) => t.name === "refy_translate")._meta.ui.resourceUri, "ui://refy/screen-parts.html");
  const { contents } = await handle({ method: "resources/read", params: { uri: "ui://refy/screen-parts.html" } });
  assert.equal(contents[0].mimeType, "text/html;profile=mcp-app");
  assert.match(contents[0].text, /ui\/initialize/);
  assert.match(contents[0].text, /ui\/notifications\/tool-result/);
  assert.doesNotMatch(contents[0].text, /https?:\/\/(?!refy\.design)[\w.-]+\.(com|net|io)/, "o app não carrega nada de fora");
});

// Retorno da #23 (01/01/2027): valor em moeda sem sinal de plano virava PlanCard, e uma calculadora com
// tabela de campos virava ComparisonTable e perdia o formulário. HTML mínimo, escrito aqui.
const INDICATORS = `<html><head><title>Painel de indicadores</title></head><body><main>
<section><h2>Indicadores por tema</h2><p>Escolha um assunto e veja o valor de cada série.</p><ul class="temas">
<li><a class="tema" href="#inflacao"><span class="nome">Inflação</span><span class="ref">IPCA em 12 meses · <strong>4,82%</strong></span></a></li>
<li><a class="tema" href="#cambio"><span class="nome">Câmbio</span><span class="ref">Dólar de venda · <strong>R$ 5,67</strong></span></a></li>
<li><a class="tema" href="#externo"><span class="nome">Setor externo</span><span class="ref">Reservas · <strong>US$ 355 bilhões</strong></span></a></li>
<li><a class="tema" href="#salario"><span class="nome">Salário mínimo</span><span class="ref">Valor vigente · <strong>R$ 1.518</strong></span></a></li></ul></section>
<section><h2>Últimas divulgações</h2><div class="grade">
<a class="card" href="/d/1"><span>Dólar · semana 52</span><h3>Dólar na semana: R$ 5,67, −0,05%</h3><p>A cotação de venda ficou em R$ 5,67, +R$ 0,02 em relação à anterior, de R$ 5,65.</p></a>
<a class="card" href="/d/2"><span>Dólar · semana 51</span><h3>Dólar na semana: R$ 5,68, −1,05%</h3><p>A cotação de venda ficou em R$ 5,68, −R$ 0,04 em relação à anterior, de R$ 5,72.</p></a>
<a class="card" href="/d/3"><span>Dólar · semana 50</span><h3>Dólar na semana: R$ 5,74, +0,83%</h3><p>A cotação de venda ficou em R$ 5,74, +R$ 0,01 em relação à anterior, de R$ 5,73.</p></a></div>
<p><a href="/feed.xml">Assinar o RSS das divulgações</a></p></section>
<section><h2>Escolha seu plano</h2><div class="plano"><h3>Básico</h3><p>R$ 29/mês</p><a class="btn" href="/assinar/basico">Assinar</a></div>
<div class="plano"><h3>Pro</h3><p>R$ 79/mês</p><a class="btn" href="/assinar/pro">Assinar</a></div></section>
</main></body></html>`;

const CALCULATOR = `<html><head><title>Preço médio de ações</title></head><body><main>
<article><h1>Preço médio e apuração de ações</h1><p>As compras e as vendas do mês, com os custos de cada operação.</p>
<form id="apuracao"><label for="mes">Competência</label><input id="mes" type="month">
<table><thead><tr><th>Tipo</th><th>Ativo</th><th>Quantidade</th><th>Preço</th><th>Custos</th><th>Day trade</th><th>Remover</th></tr></thead>
<tbody id="linhas"><tr><td><select aria-label="Tipo"><option>Compra</option><option>Venda</option></select></td><td><input aria-label="Ativo"></td><td><input aria-label="Quantidade" inputmode="numeric"></td>
<td>R$ <input aria-label="Preço" inputmode="decimal"></td><td>R$ <input aria-label="Custos" inputmode="decimal"></td><td><input type="checkbox" aria-label="Day trade"></td><td><button type="button" aria-label="Remover">×</button></td></tr></tbody></table>
<button type="button" id="mais">Adicionar operação</button><button type="submit">Apurar o mês</button></form></article>
</main><script src="/calc.js"></script></body></html>`;

const PLAN_TABLE = `<html><body><main><section><h2>Compare os planos</h2><table><thead><tr><th>Recurso</th><th>Básico</th><th>Pro</th></tr></thead>
<tbody><tr><td>Usuários</td><td>1</td><td>10</td></tr><tr><td>Suporte</td><td>—</td><td>✓</td></tr></tbody></table></section></main></body></html>`;

test("moeda sem sinal de plano não vira plano de preço; plano com período e Assinar continua", () => {
  const result = translateHtml(INDICATORS, index);
  const by = Object.fromEntries(result.regions.map((r) => [r.heading, r]));
  for (const heading of ["Indicadores por tema", "Últimas divulgações"]) {
    assert.notEqual(by[heading].region, "pricing", `${heading} saiu como ${by[heading].region}`);
    assert.ok(!by[heading].refy.includes("PlanCard") && !by[heading].refy.includes("EntityCard"), `${heading}: ${by[heading].refy}`);
  }
  assert.ok(by["Indicadores por tema"].refy.includes("Stat"), `indicadores: ${by["Indicadores por tema"].refy}`);
  assert.equal(by["Escolha seu plano"].region, "pricing");
  assert.ok(by["Escolha seu plano"].refy.includes("PlanCard"));
});

test("tabela com campos é entrada de dados, não comparação de planos, e avisa região montada por script", () => {
  const result = translateHtml(CALCULATOR, index);
  const region = result.regions.find((r) => r.heading === "Preço médio e apuração de ações");
  assert.ok(region, result.tree);
  assert.notEqual(region.region, "plan comparison");
  assert.ok(!region.refy.includes("ComparisonTable"), region.refy.join(", "));
  assert.ok(region.refy.includes("DataGrid"), region.refy.join(", "));
  assert.ok(region.fields?.some((f) => /Compet/.test(f.field)), "o campo fora da tabela some");
  assert.ok(result.notes.some((n) => /script/i.test(n) && /outerHTML/.test(n)), result.notes.join(" | "));
  const plans = translateHtml(PLAN_TABLE, index).regions.find((r) => r.heading === "Compare os planos");
  assert.equal(plans.region, "plan comparison");
  assert.ok(!translateHtml(PLAN_TABLE, index).notes.some((n) => /script/i.test(n) && /outerHTML/.test(n)));
});
