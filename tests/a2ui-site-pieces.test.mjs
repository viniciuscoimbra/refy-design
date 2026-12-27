// A página de A2UI da Docs conta as peças por uma lista própria; ela ficou duas peças atrás do pacote
// na 0.6.0 sem ninguém ver. Este teste prende a lista do site à lista do catálogo.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const listOf = (source, name) => JSON.parse(source.match(new RegExp(`${name} = (\\[[^\\]]*\\])`))[1]);

test("a página de A2UI lista as mesmas peças do catálogo", () => {
  const site = read("src/pages/RefySitePage/SiteDocs.tsx");
  const catalog = read("packages/a2ui/src/curated.ts");
  const returned = catalog.slice(catalog.lastIndexOf("return {"));
  const curated = [...returned.matchAll(/\b(\w+)Api\b/g)].map((match) => match[1]);
  assert.deepEqual([...listOf(site, "a2uiCuratedPieces")].sort(), [...new Set(curated)].sort());
});
