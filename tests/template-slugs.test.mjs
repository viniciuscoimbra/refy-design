// Mapa de endereços dos templates (src/pages/RefySitePage/templateSlugs.json). Até 12/2026 o
// endereço era o id (/templates/feed-01): o sitemap tinha 234 endereços terminados em código interno,
// e em português o caminho saía em inglês. O seo-check roda as mesmas regras no build do site.
import { test } from "node:test";
import assert from "node:assert/strict";
import { SAME_AS_ENGLISH, checkCollectionSlugs, checkTemplateSlugs, collectionRouteWithId, readCollectionIds, readCollectionSlugs, readTemplateIds, readTemplateSeo, readTemplateSlugs } from "../scripts/template-slugs-check.mjs";

const slugs = readTemplateSlugs();
const ids = readTemplateIds();
const seo = readTemplateSeo();

test("todo template tem slug, termo e descrição de busca nos três idiomas, sem colisão", () => {
  assert.ok(ids.length >= 78, `templates em ai/templates: ${ids.length}`);
  assert.deepEqual(checkTemplateSlugs(slugs, ids, seo), []);
});

test("o slug é o termo de busca, não o id", () => {
  assert.deepEqual(slugs["feed-01"], { pt: "feed-de-fotos", en: "photo-feed", es: "feed-de-fotos" });
  assert.deepEqual(slugs["doctor-search-01"], { pt: "busca-de-medico", en: "doctor-search", es: "busqueda-de-medico" });
  assert.deepEqual(slugs["checkout-01"], { pt: "checkout", en: "checkout", es: "checkout" });
  // Variante ganha qualificador descritivo, nunca número.
  assert.notEqual(slugs["login-01"].pt, slugs["login-02"].pt);
  for (const entry of Object.values(slugs)) for (const slug of Object.values(entry)) assert.doesNotMatch(slug, /-\d\d$/);
});

test("aceita entrada de template que ainda não chegou ao registro", () => {
  const ahead = { ...slugs, "future-01": { pt: "tela-futura", en: "future-screen", es: "pantalla-futura" } };
  assert.deepEqual(checkTemplateSlugs(ahead, ids, seo), []);
});

test("reprova o que o mapa não pode ter", () => {
  const cases = [
    [{ "a-01": { pt: "tela", en: "screen" } }, ["a-01"], /sem slug em es/],
    [{ "a-01": { pt: "Tela-Á", en: "screen", es: "pantalla" } }, ["a-01"], /fora do formato/],
    [{ "a-01": { pt: "tela-02", en: "screen", es: "pantalla" } }, ["a-01"], /termina em número/],
    [{ "a-01": { pt: "tela", en: "screen", es: "pantalla" }, "b-01": { pt: "tela", en: "other", es: "otra" } }, ["a-01", "b-01"], /já é de a-01/],
    [{ "a-01": { pt: "screen", en: "screen", es: "pantalla" } }, ["a-01"], /igual ao inglês/],
    [{}, ["a-01"], /template sem slug/],
  ];
  for (const [map, list, expected] of cases) assert.match(checkTemplateSlugs(map, list).join("\n"), expected);
  assert.match(checkTemplateSlugs({ "a-01": { pt: "tela", en: "screen", es: "pantalla" } }, ["a-01"], { "a-01": { term: { pt: "x", en: "x", es: "x" }, description: { pt: "curta", en: "x".repeat(100), es: "x".repeat(100) } } }).join("\n"), /descrição pt com 5 caracteres/);
});

test("termo igual ao inglês só nas exceções escritas", () => {
  for (const [id, entry] of Object.entries(slugs))
    for (const locale of ["pt", "es"]) if (entry[locale] === entry.en) assert.ok(SAME_AS_ENGLISH.has(entry.en), `${id} ${locale}: ${entry.en}`);
});

// Coleções: até 12/2026 o endereço era o id em inglês nos três idiomas (/componentes/colecoes/finance).
test("toda coleção tem slug nos três idiomas, e o seo-check recusa o endereço pelo id", () => {
  const collectionIds = readCollectionIds();
  const collectionSlugs = readCollectionSlugs();
  assert.deepEqual(checkCollectionSlugs(collectionSlugs, collectionIds), []);
  // Recusado: o slug igual ao id e o endereço antigo.
  assert.match(checkCollectionSlugs({ ...collectionSlugs, finance: { pt: "finance", en: "finance", es: "finance" } }, collectionIds).join("\n"), /é o id de uma coleção/);
  assert.ok(collectionRouteWithId("/componentes/colecoes/finance", collectionIds));
  assert.ok(collectionRouteWithId("/en/components/collections/geolocation", collectionIds));
  // Vizinho que passa: o endereço com o slug do idioma.
  assert.ok(!collectionRouteWithId("/componentes/colecoes/financeiro-e-pagamentos", collectionIds));
  assert.ok(!collectionRouteWithId("/es/componentes/colecciones/finanzas-y-pagos", collectionIds));
});

test("tela nova sem slug ou sem indústria reprova com o motivo; slug solto igual ao de uma indústria também", async () => {
  const { checkTemplateHierarchy, readLegacyTemplateSlugs, readTemplateIndustries } = await import("../scripts/template-slugs-check.mjs");
  const industries = readTemplateIndustries();
  const legacy = readLegacyTemplateSlugs();
  assert.deepEqual(checkTemplateHierarchy({ slugs, ids, industries, legacy }), []);
  const problems = checkTemplateHierarchy({ slugs, ids: [...ids, "future-01"], industries, legacy });
  assert.ok(problems.includes("future-01: sem slug em templateSlugs.json, e sem slug a tela não tem endereço /templates/<indústria>/<tela>"));
  assert.ok(problems.some((p) => p.startsWith("future-01: sem indústria em templateIndustries.json")));
  const clash = checkTemplateHierarchy({ slugs: { ...slugs, "feed-01": { ...slugs["feed-01"], pt: "viagem" } }, ids, industries, legacy });
  assert.ok(clash.some((p) => p.startsWith('feed-01: slug pt "viagem" é o slug de uma indústria')));
});
