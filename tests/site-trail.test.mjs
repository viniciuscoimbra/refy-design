// A trilha, o endereço e o nome contam a mesma hierarquia (scripts/site-trail-check.mjs, dentro do
// seo-check). O caso recusado é a página de 1.45.1 que o dono reprovou: /templates/escolha-de-assento
// com a trilha Templates > Categorias > Viagem > Escolher assento.
import { test } from "node:test";
import assert from "node:assert/strict";
import { checkTrail, normalizeName, readTrail } from "../scripts/site-trail-check.mjs";

const SITE = "https://refy.design";
/** HTML estático como o site-seo.mjs escreve: JSON-LD, trilha visível e <h1> dentro de <main>. */
function page(levels, h1) {
  const list = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: levels.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE + path })) };
  const nav = levels.length > 1 ? `<nav aria-label="Trilha"><ol>${levels.map(([name, path], i) => (i < levels.length - 1 ? `<li><a href="${path}">${name}</a></li>` : `<li aria-current="page">${name}</li>`)).join("")}</ol></nav>` : "";
  return `<script type="application/ld+json">${JSON.stringify(list)}</script><div id="root"><div data-static><nav>site</nav><main>${nav}<h1>${h1}</h1><p>texto</p></main></div></div>`;
}

test("recusa a escolha de assento de 1.45.1: trilha fora do endereço e nome diferente do slug", () => {
  const html = page([["Templates", "/templates"], ["Categorias", "/templates/categorias"], ["Viagem", "/templates/categorias/viagem"], ["Escolher assento", "/templates/escolha-de-assento"]], "Escolher assento");
  const problems = checkTrail("/templates/escolha-de-assento", readTrail(html));
  assert.ok(problems.some((p) => p.startsWith("a trilha tem 4 nível(is) e o endereço 2")));
  assert.ok(problems.some((p) => p.includes("o nível 2 (Categorias) aponta para /templates/categorias, e o endereço até ali é /templates/escolha-de-assento")));
  assert.ok(problems.includes('o último nível "Escolher assento" não casa com o slug "escolha-de-assento"'));
});

test("aceita a vizinha: /templates/viagem/escolha-de-assento com Templates > Viagem > Escolha de assento", () => {
  const html = page([["Templates", "/templates"], ["Viagem", "/templates/viagem"], ["Escolha de assento", "/templates/viagem/escolha-de-assento"]], "Escolha de assento");
  assert.deepEqual(checkTrail("/templates/viagem/escolha-de-assento", readTrail(html)), []);
  const es = page([["Plantillas", "/es/plantillas"], ["Viajes", "/es/plantillas/viajes"], ["Selección de asiento", "/es/plantillas/viajes/seleccion-de-asiento"]], "Selección de asiento");
  assert.deepEqual(checkTrail("/es/plantillas/viajes/seleccion-de-asiento", readTrail(es)), []);
});

test("recusa <h1> diferente do último nível e trilha visível que diverge da BreadcrumbList", () => {
  const levels = [["Templates", "/templates"], ["Viagem", "/templates/viagem"], ["Escolha de assento", "/templates/viagem/escolha-de-assento"]];
  assert.ok(checkTrail("/templates/viagem/escolha-de-assento", readTrail(page(levels, "Escolher assento"))).includes('o <h1> "Escolher assento" é diferente do último nível "Escolha de assento"'));
  const html = page(levels, "Escolha de assento").replace(">Viagem</a>", ">Viagens</a>");
  assert.ok(checkTrail("/templates/viagem/escolha-de-assento", readTrail(html)).some((p) => p.startsWith("a trilha visível (Templates > Viagens > Escolha de assento) diverge")));
  const noNav = page(levels, "Escolha de assento").replace(/<nav aria-label="Trilha">[\s\S]*?<\/nav>/, "");
  assert.ok(checkTrail("/templates/viagem/escolha-de-assento", readTrail(noNav)).includes("sem trilha visível no HTML estático"));
});

test("exceção só pela lista: a home não tem trilha e o artigo do blog guarda só as palavras de busca no slug", () => {
  assert.deepEqual(checkTrail("/", readTrail("<div data-static><main><h1>refy</h1></main></div>")), []);
  const post = page([["Blog", "/blog"], ["Por que a IA erra a interface, e como um design system agêntico trava isso", "/blog/por-que-a-ia-erra-a-interface"]], "Por que a IA erra a interface, e como um design system agêntico trava isso");
  assert.deepEqual(checkTrail("/blog/por-que-a-ia-erra-a-interface", readTrail(post)), []);
  // Fora do blog a mesma diferença reprova.
  const doc = page([["Docs", "/docs"], ["Direção de escrita", "/docs/direcao"]], "Direção de escrita");
  assert.ok(checkTrail("/docs/direcao", readTrail(doc)).includes('o último nível "Direção de escrita" não casa com o slug "direcao"'));
});

test("o nome casa com o slug sem acento, caixa nem pontuação", () => {
  assert.equal(normalizeName("Seleção de assento"), normalizeName("selecao-de-assento"));
  assert.equal(normalizeName("Next.js"), normalizeName("nextjs"));
  assert.notEqual(normalizeName("Escolher assento"), normalizeName("escolha-de-assento"));
});
