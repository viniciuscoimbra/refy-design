// AvatarGroup diz o nome de cada pessoa ao leitor de tela, com foto ou com iniciais.
// Issue viniciuscoimbra/refy-design#10: as fotos da equipe na home tinham alt vazio.
// Lê o pacote construído (dist/), como scripts/check-refy-site.mjs: rode npm run build antes.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

// Sem dist/ o teste falha, nunca pula: pular deixaria o gate verde sem ter medido nada.
const render = async (props) => {
  assert(existsSync("dist/index.js"), "sem dist/: rode npm run build antes deste teste");
  const { AvatarGroup } = await import("@refy-design/web");
  return renderToStaticMarkup(React.createElement(AvatarGroup, props));
};
const ana = { name: "Ana Lima", src: "/ana.jpg" };
const bia = { name: "Bia Rocha" };

test("item com foto vira imagem com o nome, e a foto fica alt vazio", async () => {
  const html = await render({ items: [ana, bia] });
  assert.match(html, /role="img"[^>]*aria-label="Ana Lima"/);
  assert.match(html, /<img[^>]*alt=""/);
  assert.doesNotMatch(html, /alt="Ana Lima"/);
});

test("item sem foto, só com iniciais, também diz o nome", async () => {
  const html = await render({ items: [ana, bia] });
  assert.match(html, /role="img"[^>]*aria-label="Bia Rocha"/);
});

test("item clicável é botão com o nome, sem imagem nomeada dentro", async () => {
  const html = await render({ items: [ana, bia], onItemClick: () => {} });
  // O nome vem do texto dentro do botão (WCAG 2.5.3); as iniciais e a foto ficam fora do nome.
  for (const name of ["Ana Lima", "Bia Rocha"]) {
    const button = html.match(new RegExp(`<button[^>]*>(?:(?!</button>).)*${name}(?:(?!</button>).)*</button>`, "s"))?.[0];
    assert.ok(button, `sem botão com ${name}`);
    assert.doesNotMatch(button, /aria-label=/, "o nome não vem de aria-label");
    assert.match(button, new RegExp(`<span class="[^"]*srOnly[^"]*">${name}</span>`));
    assert.match(button, /<span aria-hidden="true">/);
  }
  assert.doesNotMatch(html, /role="img"/);
});

test("com uma pessoa só, o grupo não repete o nome", async () => {
  const html = await render({ items: [ana] });
  assert.doesNotMatch(html, /role="group"[^>]*aria-label="Ana Lima"/);
  // A dica abre em portal, fora deste HTML: aqui o nome só pode estar no item.
  assert.equal(html.match(/Ana Lima/g)?.length, 1, "o nome aparece uma vez, no item");
});

// Issue viniciuscoimbra/refy-design#15: o rótulo do grupo saía fixo em português ("2 pessoas")
// e o "+N" sem botão era um span com aria-label, que leitor de tela ignora.
test("o rótulo do grupo vem das mensagens do idioma, não fixo em português", async () => {
  const html = await render({ items: [ana, bia] });
  assert.match(html, /role="group"[^>]*aria-label="2 people"/);
  assert.doesNotMatch(html, /pessoas/);
});

test('o "+N" sem botão é imagem com o rótulo, para o leitor de tela anunciar', async () => {
  const html = await render({ items: [ana, bia, { name: "Caio" }], max: 2 });
  assert.match(html, /role="img"[^>]*aria-label="1 more person"/);
});
