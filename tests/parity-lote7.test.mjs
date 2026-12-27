// Lote 7 da paridade: props que eram só de um lado. Lê o pacote construído (dist/): rode
// npm run build antes.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

const web = async () => {
  assert(existsSync("dist/index.js"), "sem dist/: rode npm run build antes deste teste");
  return import("@refy-design/web");
};

test("Toast com fromTop marca a entrada por cima; sem ele, nada muda", async () => {
  const { Toast } = await web();
  assert.match(renderToStaticMarkup(React.createElement(Toast, { id: "a", title: "Salvo", fromTop: true })), /data-from-top="true"/);
  assert.doesNotMatch(renderToStaticMarkup(React.createElement(Toast, { id: "a", title: "Salvo" })), /data-from-top/);
});

test("Toast de cima entra por cima também no centro, e sucesso e erro vencem a aparência de campo", () => {
  const css = readFileSync("dist/style.css", "utf8");
  assert.match(css, /top_center[^{]*\.[\w-]*toast[^{]*\{[^}]*toast-top-in/);
  assert.match(css, /data-from-top\][^{]*\{[^}]*toast-top-in/);
  assert.match(css, /\.[\w-]*btn[\w-]*\.[\w-]*field[\w-]*\.[\w-]*success[\w-]*[,{]/);
  assert.match(css, /\.[\w-]*btn[\w-]*\.[\w-]*field[\w-]*\.[\w-]*error[\w-]*[,{]/);
});
