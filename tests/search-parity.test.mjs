// Paridade da busca (retorno da #23, 01/01/2027): a família que a consulta em inglês acha no top 3
// tem de aparecer no top 3 da mesma consulta em português (e em espanhol, quando há par). No ar,
// "citação" não achava nada e "citação com fonte" trazia AccessibilityPanel, porque "fonte" virava
// "font". Lista fixa: cada par entra porque já errou ou porque é o nome de uma família do catálogo.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildIndex, searchCatalog } from "../tools/refy-agent/search.mjs";

const catalog = JSON.parse(readFileSync("ai/catalog.json", "utf8"));
const index = buildIndex(catalog, (c) => JSON.parse(readFileSync(`ai/${c.document}`, "utf8")), readFileSync("ai/control-choices.md", "utf8"));
const top = (query, n = 3) => searchCatalog(index, query, { limit: n }).results.map((r) => r.id);

// [família, inglês, português, espanhol?]
const PAIRS = [
  ["Citation", "citation", "citação", "cita bibliográfica"],
  ["Citation", "citation with source", "citação com fonte", "cita con fuente"],
  ["Citation", "cite source", "citar fonte", "citar la fuente"],
  ["Citation", "bibliographic reference", "referência bibliográfica", "referencia bibliográfica"],
  ["Citation", "data source", "fonte dos dados", "fuente de los datos"],
  ["Stat", "stock quote", "cotação", "cotización"],
  ["Stat", "percent change", "variação percentual", "variación porcentual"],
  ["Stat", "highlighted number", "número em destaque", "número destacado"],
  ["Select", "dropdown", "menu suspenso", "menú desplegable"],
  ["ComparisonTable", "comparison table", "tabela comparativa", "tabla comparativa"],
  ["AccessibilityPanel", "dyslexia font", "fonte para dislexia", "fuente para dislexia"],
  ["Button", "button", "botão", "botón"],
  ["Checkbox", "checkbox", "caixa de seleção"],
  ["Switch", "switch", "interruptor"],
  ["DatePicker", "date picker", "seletor de data"],
  ["ProgressBar", "progress bar", "barra de progresso", "barra de progreso"],
  ["Tabs", "tabs", "abas", "pestañas"],
  ["Modal", "modal dialog", "janela modal"],
  ["Rating", "star rating", "avaliação com estrelas"],
  ["FileUpload", "file upload", "upload de arquivo"],
  ["Breadcrumb", "breadcrumb", "migalhas de pão", "migas de pan"],
  ["Pagination", "pagination", "paginação", "paginación"],
  ["Timeline", "timeline", "linha do tempo", "línea de tiempo"],
  ["PasswordInput", "password field", "campo de senha", "campo de contraseña"],
  ["Money", "money amount", "valor em reais", "valor en pesos"],
];

test("a família do inglês aparece no top 3 em português e em espanhol", () => {
  const misses = [];
  for (const [family, en, pt, es] of PAIRS) {
    assert.ok(top(en).includes(family), `par mal escolhido: "${en}" não traz ${family} (${top(en)})`);
    for (const query of [pt, es].filter(Boolean)) if (!top(query).includes(family)) misses.push(`"${query}" → ${top(query).join(", ") || "nada"} (esperado ${family})`);
  }
  assert.deepEqual(misses, []);
});

test("tabela comparativa põe ComparisonTable antes de Table", () => {
  for (const query of ["tabela comparativa", "tabla comparativa", "comparison table"]) {
    const list = top(query, 8);
    assert.ok(list.indexOf("ComparisonTable") >= 0 && (list.indexOf("Table") < 0 || list.indexOf("ComparisonTable") < list.indexOf("Table")), `${query}: ${list}`);
  }
});

test("fonte tipográfica continua achando o painel de acessibilidade, e fonte de citação não", () => {
  assert.ok(top("tamanho da fonte").includes("AccessibilityPanel"), top("tamanho da fonte").join(", "));
  assert.ok(!top("citação com fonte").includes("AccessibilityPanel"), top("citação com fonte").join(", "));
});
