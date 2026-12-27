// Medidas do celular levadas à web (lote 6 da paridade). Lê o pacote construído (dist/): rode
// npm run build antes.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

const web = async () => {
  assert(existsSync("dist/index.js"), "sem dist/: rode npm run build antes deste teste");
  return import("@refy-design/web");
};

test("StatGroup, Matrix2x2 e Coverflow levam à web as medidas do celular", async () => {
  const { StatGroup, Stat, Matrix2x2, Coverflow } = await web();
  const stat = renderToStaticMarkup(React.createElement(StatGroup, { minTileWidth: 220 }, React.createElement(Stat, { label: "A", value: 1 })));
  assert.match(stat, /--stat-tile-min:220px/);
  assert.doesNotMatch(renderToStaticMarkup(React.createElement(StatGroup, null, React.createElement(Stat, { label: "A", value: 1 }))), /--stat-tile-min/);
  assert.match(renderToStaticMarkup(React.createElement(Matrix2x2, { points: [], height: 320 })), /--matrix-height:320px/);
  const items = [{ id: "a", title: "A" }];
  assert.match(renderToStaticMarkup(React.createElement(Coverflow, { items, renderItem: (item) => item.title, itemWidth: 200 })), /--coverflow-card-width:200px/);
});
