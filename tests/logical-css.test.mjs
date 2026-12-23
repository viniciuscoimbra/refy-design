// Gate de direção de escrita (scripts/check-logical-css.mjs): recusa esquerda e
// direita físicas no CSS dos componentes e deixa passar a propriedade lógica vizinha.
import { test } from "node:test";
import assert from "node:assert/strict";
import { checkLogical, findPhysical } from "../scripts/check-logical-css.mjs";

test("recusa margem, borda, posição, canto e alinhamento físicos", () => {
  const css = `.a { margin-left: 4px; border-right: 1px solid; }\n.b {\n  left: 0;\n  text-align: right;\n  border-top-left-radius: 2px;\n}`;
  assert.deepEqual(findPhysical(css).map((h) => `${h.selector} ${h.property}`), [
    ".a margin-left", ".a border-right", ".b left", ".b text-align: right", ".b border-top-left-radius",
  ]);
});

test("deixa passar as propriedades lógicas, tokens com left no nome e comentários", () => {
  const css = `/* left: 0 era o antigo */\n.a { margin-inline-start: 4px; inset-inline-end: 0; text-align: start; --menu-left: 2px; border-start-start-radius: 2px; }`;
  assert.deepEqual(findPhysical(css), []);
});

test("o CSS dos componentes passa, e cada exceção tem motivo e seletor em uso", async () => {
  const { readFileSync } = await import("node:fs");
  const { components } = JSON.parse(readFileSync("scripts/logical-css-exceptions.json", "utf8"));
  for (const [name, entry] of Object.entries(components)) {
    assert.ok(entry.reason?.length > 20, `${name} sem motivo`);
    assert.ok(entry.selectors?.length, `${name} sem seletor`);
  }
  assert.deepEqual(checkLogical(components), { problems: [], stale: [] });
});
