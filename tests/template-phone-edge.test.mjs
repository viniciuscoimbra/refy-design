import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

// Every template page keeps a 16 px edge on a phone. Each template copies its own CSS, so the rule
// lives in each file; this test is what keeps them equal. Before it, eight pages kept 24 px on a
// phone and, with a card inside, the text started at 40 px while the checkout started at 16.
// The edge is the theme variable --page-margin-phone with today's 16 px as fallback, so a theme
// moves every template at once; a bare 16 px in one file would stop following the theme.
const PHONE = "var(--page-margin-phone, var(--space-4))";

// Splits a CSS value by spaces outside parentheses: var(--a, var(--b)) is one part.
const partsOf = (value) => value.trim().match(/(?:[^\s(]+|\([^()]*(?:\([^()]*\)[^()]*)*\))+/g) ?? [];
const dir = new URL("../src/blocks/", import.meta.url);
const files = readdirSync(dir).filter((name) => name.endsWith(".module.css"));

const inlineOf = (body) => {
  const inline = body.match(/(?:^|[\s;{])padding-inline:\s*([^;]+);/);
  if (inline) return inline[1].trim();
  const pad = body.match(/(?:^|[\s;{])padding:\s*([^;]+);/);
  if (!pad) return null;
  const parts = partsOf(pad[1]);
  return parts.length === 1 ? parts[0] : parts[1];
};

// Devolve o motivo quando a página não termina a 16 px no celular, ou null. A página de ponta a
// ponta (mapa ou painel que encosta na borda, como no app de corrida) zera a própria margem e dá os
// 16 px aos filhos na mesma regra de celular: sem esse filho, zero é recusado como qualquer outro.
const edgeOf = (css) => {
  const root = css.match(/^(\.[\w-]+)\s*\{([^}]*)\}/m);
  if (!root) return null;
  const [, selector, body] = root;
  const desktop = inlineOf(body);
  if (!desktop || desktop === "0" || desktop === "var(--space-4)") return null;
  const blocks = [...css.matchAll(/@media\s*\(max-width:\s*(\d+)px\)\s*\{([\s\S]*?)\n\}/g)]
    .filter(([, width]) => Number(width) >= 400)
    .map(([, , inner]) => inner);
  const phone = blocks
    .map((inner) => [inner, inner.match(new RegExp(`\\${selector}\\s*\\{([^}]*)\\}`))])
    .filter(([, rule]) => rule)
    .map(([inner, rule]) => [inner, inlineOf(`\n${rule[1]}`)])
    .filter(([, edge]) => edge);
  const [inner, edge] = phone.at(-1) ?? [];
  if (edge === PHONE) return null;
  const childEdge = /(?:padding|margin)-inline:\s*var\(--page-margin-phone, var\(--space-4\)\);|[\s;{]padding:\s*\S+\s+var\(--page-margin-phone, var\(--space-4\)\)/;
  if (edge === "0" && childEdge.test(inner.replace(new RegExp(`\\${selector}\\s*\\{[^}]*\\}`), ""))) return null;
  return `${selector}: ${desktop} -> ${edge ?? "sem regra de celular"}`;
};

test("a página de cada template termina a 16 px da borda no celular", () => {
  const wide = [];
  for (const name of files) {
    const reason = edgeOf(readFileSync(new URL(name, dir), "utf8"));
    if (reason) wide.push(`${name} (${reason})`);
  }
  assert.deepEqual(wide, []);
});

test("o caso que o teste recusa e o vizinho que passa", () => {
  const sample = (phoneRule) => `.page {\n  padding: var(--space-8) var(--space-6);\n}\n${phoneRule}`;
  assert.notEqual(edgeOf(sample("")), null);
  assert.equal(edgeOf(sample(`@media (max-width: 720px) {\n  .page {\n    padding-inline: ${PHONE};\n  }\n}`)), null);
  assert.equal(edgeOf(sample(`@media (max-width: 720px) {\n  .page {\n    padding: var(--space-5) ${PHONE};\n  }\n}`)), null);
  // 28/12: 16 px escrito sem a variável do tema deixa o template fora do tema.
  assert.notEqual(edgeOf(sample("@media (max-width: 720px) {\n  .page {\n    padding-inline: var(--space-4);\n  }\n}")), null);
  // 28/12: o treino e a atividade encostam na borda e davam falso alarme; zero sem filho a 16 px continua recusado.
  assert.notEqual(edgeOf(sample("@media (max-width: 900px) {\n  .page {\n    padding: 0 0 var(--space-8);\n  }\n}")), null);
  assert.equal(edgeOf(sample(`@media (max-width: 900px) {\n  .page {\n    padding: 0 0 var(--space-8);\n  }\n  .page > :not(.map) {\n    margin-inline: ${PHONE};\n  }\n}`)), null);
});

// 28/12: a moldura dos templates punha 24 px em volta de quem não estava numa lista, e a página
// somava a própria margem (40 px na busca de produtos e nas telas de Educação).
test("a moldura dos templates não soma margem à da página", () => {
  const registry = readFileSync(new URL("../src/pages/PlaygroundPage/blockRegistry.tsx", import.meta.url), "utf8");
  const recipe = registry.slice(registry.indexOf("function recipe<"), registry.indexOf("// The app templates are one product"));
  assert.ok(recipe.length > 0);
  assert.doesNotMatch(recipe, /padding/);
});
