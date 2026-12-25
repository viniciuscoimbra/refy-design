// Switch e Checkbox com texto como filho: o filho caía no <input> nativo e o React parava a página
// (erro 137). Rodada 7 do benchmark, 25/12: o cardápio de uma padaria abriu em branco por isso.
// Lê o pacote construído (dist/), como avatar-group-names: rode npm run build antes.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

const render = async (name, props, child) => {
  assert(existsSync("dist/index.js"), "sem dist/: rode npm run build antes deste teste");
  const web = await import("@refy-design/web");
  return renderToStaticMarkup(React.createElement(web[name], props, child));
};

for (const name of ["Switch", "Checkbox"]) {
  test(`${name} com texto como filho mostra o texto como rótulo`, async () => {
    const html = await render(name, { checked: false, onChange() {} }, "Só sem glúten");
    assert.match(html, /<label[^>]*>[\s\S]*Só sem glúten[\s\S]*<\/label>/);
    assert.doesNotMatch(html, /<input[^>]*>[^<]*Só sem glúten/);
  });
  test(`${name}: label explícito vence o filho`, async () => {
    const html = await render(name, { checked: false, onChange() {}, label: "Rótulo" }, "Filho");
    assert.match(html, /Rótulo/);
    assert.doesNotMatch(html, /Filho/);
  });
}
