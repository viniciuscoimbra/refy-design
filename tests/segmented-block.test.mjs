import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const { Segmented } = require("../dist/node/index.js");

const options = [{ value: "a", label: "Lista" }, { value: "b", label: "Quadro" }];
const render = (props) => renderToStaticMarkup(React.createElement(Segmented, { label: "Ver", options, ...props }));

test("Segmented block ocupa a largura e centraliza; sem block nada muda", () => {
  const block = render({ block: true }), compact = render({});
  const cls = block.match(/class="([^"]+)"/)[1].split(" ").find((c) => c.startsWith("_block_"));
  assert(cls, "block aplica a classe de largura total");
  assert(!compact.includes("_block_"));
  assert.equal((block.match(/role="radio"/g) || []).length, 2);
  const css = readFileSync(new URL("../dist/style.css", import.meta.url), "utf8");
  assert.match(css, new RegExp(`\\.${cls}\\{[^}]*width:100%`));
  assert.match(css, new RegExp(`\\.${cls} \\.[\\w-]+\\{[^}]*flex:1 1 0[^}]*justify-content:center`));
});
