// Citação de componente em docs, blog e Para IAs vira link para a ficha, na tela e no HTML estático
// (src/pages/RefySitePage/familyCitations.mjs). Até 12/2026 só o HTML estático tinha o link: o robô via
// um link que a pessoa não via.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement as h, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { linkFamilyCitations } from "../src/pages/RefySitePage/familyCitations.mjs";

const families = new Set(["Drawer", "Button", "Card"]);
const link = (node) => renderToStaticMarkup(linkFamilyCitations(node, (name) => families.has(name), (name) => `/componentes/${name.toLowerCase()}`));

test("a primeira citação em código de uma família vira link para a ficha", () => {
  const html = link(h("p", null, "Abra o ", h("code", null, "Drawer"), " pelo lado."));
  assert.equal(html, '<p>Abra o <a href="/componentes/drawer"><code>Drawer</code></a> pelo lado.</p>');
});

test("palavra comum, nome dentro de bloco de código e segunda menção não viram link", () => {
  const html = link(h(Fragment, null,
    h("p", null, "Use ", h("code", null, "onClose"), " e ", h("code", null, "Tabela"), "."),
    h("pre", null, h("code", null, "Card")),
    h("p", null, h("code", null, "Button"), " e de novo ", h("code", null, "Button"), "."),
    h("p", null, h("code", null, "Card"), " fora do bloco."),
  ));
  assert.ok(!html.includes('href="/componentes/onclose"'));
  assert.ok(html.includes("<pre><code>Card</code></pre>"));
  assert.equal((html.match(/href="\/componentes\/button"/g) ?? []).length, 1);
  assert.ok(html.includes('<p><a href="/componentes/card"><code>Card</code></a> fora do bloco.</p>'));
});

test("citação já dentro de link ou de elemento com href fica como está", () => {
  const html = link(h("div", null, h("a", { href: "/docs/x" }, h("code", null, "Drawer")), h("p", null, h("code", null, "Drawer"))));
  assert.equal(html, '<div><a href="/docs/x"><code>Drawer</code></a><p><a href="/componentes/drawer"><code>Drawer</code></a></p></div>');
});

test("filhos em lista com chave continuam com chave, sem aviso do React", () => {
  const warnings = [];
  const original = console.error;
  console.error = (...args) => warnings.push(args.join(" "));
  try {
    link(h("ul", null, ["Drawer", "Card"].map((name) => h("li", { key: name }, h("code", null, name)))));
  } finally {
    console.error = original;
  }
  assert.deepEqual(warnings, []);
});
