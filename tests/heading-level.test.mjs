// Título de Card e de EmptyState pulava nível depois do h1 da página (h3 e h4 fixos), e o
// Lighthouse acusava heading-order. Rodada que decide 2 do benchmark, 25/12: a oficina
// perdeu por nota de acessibilidade 92 por isso. Lê o pacote construído: rode npm run build antes.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

const render = async (name, props) => {
  assert(existsSync("dist/index.js"), "sem dist/: rode npm run build antes deste teste");
  const web = await import("@refy-design/web");
  return renderToStaticMarkup(React.createElement(web[name], props));
};

test("EmptyState usa h2 por padrão e aceita outro nível", async () => {
  assert.match(await render("EmptyState", { title: "Nada aqui" }), /<h2[^>]*>Nada aqui<\/h2>/);
  assert.match(await render("EmptyState", { title: "Nada aqui", titleAs: "h3" }), /<h3[^>]*>Nada aqui<\/h3>/);
});

test("CardHeader usa h2 por padrão, com ou sem descrição, e aceita outro nível", async () => {
  assert.match(await render("CardHeader", { title: "Pacotes" }), /<h2[^>]*>Pacotes<\/h2>/);
  assert.match(await render("CardHeader", { title: "Pacotes", description: "Três" }), /<h2[^>]*>Pacotes<\/h2>/);
  assert.match(await render("CardHeader", { title: "Pacotes", titleAs: "h3" }), /<h3[^>]*>Pacotes<\/h3>/);
});
