// A definição do catálogo roda em Node puro, sem DOM: é o que o servidor do app importa.
import assert from "node:assert/strict";
import { test } from "node:test";

test("definição carrega sem DOM", async () => {
  assert.equal(typeof globalThis.HTMLElement, "undefined");
  const definicao = await import("../src/definition.ts");
  assert.equal(definicao.REFY_CATALOG_ID, "https://refy.design/a2ui/v1");
  assert.equal(definicao.REFY_VALIDATION.allowOrphanComponents, true);
  assert.deepEqual([...definicao.refyCatalogDefinition.components.keys()].sort(), [
    "Button", "Card", "CheckBox", "ChoicePicker", "Column", "Divider",
    "Image", "List", "Row", "Slider", "Text", "TextField",
    "NumberInput", "TreeView", "BulkActionBar", "Masonry",
    "Truncate", "PasswordInput", "TimePicker", "TagsInput", "QRCode", "Reactions", "Mentions", "Calendar", "FilterBar",
    "CompareSlider", "VariantPicker", "Countdown", "UptimeBar", "Gantt", "DiffView", "SeatMap",
    "InlineEdit", "SortableList", "EmojiPicker", "OverflowList",
  ].sort());
  // As famílias que dependem de código do app ficam de fora, com o motivo escrito.
  assert.deepEqual(Object.keys(definicao.REFY_CURATED_LEFT_OUT).sort(), ["BottomNav", "CommentThread", "PaymentCardInput", "StoryViewer", "VirtualList"]);
  for (const name of Object.keys(definicao.REFY_CURATED_LEFT_OUT)) assert.ok(!definicao.refyCatalogDefinition.components.has(name), name);
});

const superficie = (components, extra = {}) => ({
  version: "1.0",
  createSurface: { surfaceId: "s", catalogId: "https://refy.design/a2ui/v1", components, ...extra },
});

test("validador aceita peça do catálogo e recusa Video e tema do agente", async () => {
  const { createRefyValidator } = await import("../src/definition.ts");
  const texto = [{ id: "root", component: "Text", text: "oi" }];
  assert.doesNotThrow(() => createRefyValidator().processMessages([superficie(texto)]));
  assert.throws(() => createRefyValidator().processMessages([superficie([{ id: "root", component: "Video", url: "/v.mp4" }])]));
  assert.throws(() => createRefyValidator().processMessages([superficie(texto, { theme: { primaryColor: "#00ff00" } })]));
});

test("peça que sai da árvore fica guardada, como no renderizador", async () => {
  const { createRefyValidator } = await import("../src/definition.ts");
  const validador = createRefyValidator();
  validador.processMessages([
    superficie([
      { id: "root", component: "Column", children: ["a"] },
      { id: "a", component: "Text", text: "antes" },
    ]),
  ]);
  assert.doesNotThrow(() =>
    validador.processMessages([
      {
        version: "1.0",
        updateComponents: {
          surfaceId: "s",
          components: [
            { id: "root", component: "Column", children: ["b"] },
            { id: "b", component: "Text", text: "depois" },
          ],
        },
      },
    ]),
  );
});

test("famílias da curadoria: JSON certo passa, prop errada ou faltando é recusada", async () => {
  const { createRefyValidator } = await import("../src/definition.ts");
  const aceita = (component) => assert.doesNotThrow(() => createRefyValidator().processMessages([superficie([{ id: "root", ...component }])]), component.component);
  const recusa = (component, motivo) => assert.throws(() => createRefyValidator().processMessages([superficie([{ id: "root", ...component }])]), undefined, motivo);

  aceita({ component: "NumberInput", label: "Hóspedes", value: { "@path": "/n" }, min: 1 });
  aceita({ component: "TreeView", label: "Arquivos", items: [{ id: "a", label: "a", children: [{ id: "b", label: "b" }] }], selected: { "@path": "/s" } });
  aceita({ component: "Calendar", value: { "@path": "/dia" }, days: { "2026-12-24": { text: "R$ 320" } }, disabledDates: ["2026-12-25"] });
  aceita({ component: "SortableList", label: "Fila", items: { "@path": "/itens" } });
  aceita({ component: "SortableList", label: "Fila", items: [{ id: "a", label: "A" }] });
  aceita({ component: "BulkActionBar", count: { "@path": "/n" }, actions: [{ id: "x", label: "X", action: { event: { name: "x" } } }], clear: { event: { name: "limpar" } } });
  aceita({ component: "Gantt", items: [{ id: "f", label: "F", start: "2026-01-05", end: "2026-02-10", status: "on-track" }] });

  recusa({ component: "TreeView", label: "Arquivos" }, "TreeView sem items");
  recusa({ component: "Calendar", days: { "24/12/2026": { text: "x" } } }, "data fora de YYYY-MM-DD");
  recusa({ component: "NumberInput", label: "x", onChange: "alert(1)" }, "prop que não existe");
  recusa({ component: "BulkActionBar", count: 1, actions: [{ id: "x", label: "X" }], clear: { event: { name: "limpar" } } }, "ação sem evento");
  recusa({ component: "Gantt", items: [{ id: "f", label: "F", start: "2026-01-05", end: "2026-02-10", status: "atrasado" }] }, "status fora da lista");
  recusa({ component: "UptimeBar", days: [{ date: "2026-12-20", status: "ok" }] }, "status de uptime fora da lista");
});

test("a instrução para a IA leva as peças da curadoria", async () => {
  const { refyCatalogDefinition } = await import("../src/definition.ts");
  const json = refyCatalogDefinition.toJson();
  const texto = JSON.stringify(json);
  for (const name of ["NumberInput", "TreeView", "Calendar", "SortableList", "OverflowList"]) assert.ok(texto.includes(`"${name}"`), name);
  assert.ok(!texto.includes("The maximum value of the slider.|"), "descrição herdada do Slider vazou");
});
